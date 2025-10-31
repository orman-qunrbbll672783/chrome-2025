// Content script - manages floating comment box
let commentBox = null;
let isDragging = false;
let currentX = 0;
let currentY = 0;
let initialX = 0;
let initialY = 0;

// Initialize comment box
function initCommentBox() {
  if (commentBox) return;

  commentBox = document.createElement('div');
  commentBox.id = 'lectureai-comment-box';
  commentBox.innerHTML = `
    <div class="lectureai-header">
      <div class="lectureai-title">AI Commentary</div>
      <div class="lectureai-controls">
        <button class="lectureai-btn" id="lectureai-minimize" title="Minimize">−</button>
        <button class="lectureai-btn" id="lectureai-close" title="Hide">×</button>
      </div>
    </div>
    <div class="lectureai-content" id="lectureai-content">
      <div class="lectureai-empty">Waiting for lecture to start...</div>
    </div>
  `;

  document.body.appendChild(commentBox);

  // Make draggable
  const header = commentBox.querySelector('.lectureai-header');
  header.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);

  // Controls
  document.getElementById('lectureai-minimize').addEventListener('click', toggleMinimize);
  document.getElementById('lectureai-close').addEventListener('click', hideCommentBox);
}

function dragStart(e) {
  if (e.target.classList.contains('lectureai-btn')) return;
  
  isDragging = true;
  commentBox.classList.add('dragging');
  
  const rect = commentBox.getBoundingClientRect();
  initialX = e.clientX - rect.left;
  initialY = e.clientY - rect.top;
}

function drag(e) {
  if (!isDragging) return;
  
  e.preventDefault();
  
  currentX = e.clientX - initialX;
  currentY = e.clientY - initialY;
  
  commentBox.style.left = currentX + 'px';
  commentBox.style.top = currentY + 'px';
  commentBox.style.transform = 'none';
}

function dragEnd() {
  isDragging = false;
  if (commentBox) {
    commentBox.classList.remove('dragging');
  }
}

function toggleMinimize() {
  const content = document.getElementById('lectureai-content');
  if (content.style.display === 'none') {
    content.style.display = 'block';
    document.getElementById('lectureai-minimize').textContent = '−';
  } else {
    content.style.display = 'none';
    document.getElementById('lectureai-minimize').textContent = '+';
  }
}

function hideCommentBox() {
  if (commentBox) {
    commentBox.classList.add('hidden');
  }
}

function showCommentBox() {
  if (!commentBox) {
    initCommentBox();
  }
  commentBox.classList.remove('hidden');
}

// Add comment to the box
function addComment(comment, type = 'general') {
  if (!commentBox) {
    initCommentBox();
  }

  const content = document.getElementById('lectureai-content');
  
  // Remove empty state
  const empty = content.querySelector('.lectureai-empty');
  if (empty) {
    empty.remove();
  }

  // Create comment element
  const commentEl = document.createElement('div');
  commentEl.className = `lectureai-comment ${type}`;
  
  let typeLabel = '';
  switch(type) {
    case 'explanation':
      typeLabel = '💡 Explanation';
      break;
    case 'correction':
      typeLabel = '⚠️ Correction';
      break;
    case 'question':
      typeLabel = '❓ Suggested Question';
      break;
    default:
      typeLabel = '🤖 Commentary';
  }
  
  commentEl.innerHTML = `
    <div class="lectureai-comment-type">${typeLabel}</div>
    <div class="lectureai-comment-text">${comment}</div>
  `;

  content.appendChild(commentEl);
  
  // Auto-scroll to bottom
  content.scrollTop = content.scrollHeight;

  // Speak if voice is enabled
  speakComment(comment);
}

// Text-to-speech using Gemini
async function speakComment(text) {
  try {
    const settings = await chrome.storage.local.get(['enableVoice', 'voiceLanguage']);
    if (!settings.enableVoice) {
      console.log('Voice is disabled');
      return;
    }

    console.log('Speaking comment:', text);
    
    // Use Web Speech API with best voice selection
    useFallbackVoice(text, settings.voiceLanguage || 'en-US');
  } catch (error) {
    console.error('Error speaking comment:', error);
  }
}

// Fallback voice using Web Speech API with improved voice selection
function useFallbackVoice(text, language) {
  if ('speechSynthesis' in window) {
    // Wait for voices to load
    const speak = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language || 'en-US';
      utterance.rate = 1.0; // Natural speed
      utterance.pitch = 0.85; // Slightly lower for more natural male voice
      utterance.volume = 1.0;
      
      const voices = speechSynthesis.getVoices();
      
      // Priority list for most natural-sounding voices
      const preferredVoices = [
        'Google US English',  // Google voices are usually best
        'Google UK English Male',
        'Microsoft David Desktop',
        'Microsoft Mark',
        'Alex',  // Mac voice
        'Samantha',  // Mac female (but natural)
        'Daniel',  // Mac voice
        'Google español',
        'Google français'
      ];
      
      let selectedVoice = null;
      
      // First try: Find exact match from preferred list
      for (const prefName of preferredVoices) {
        selectedVoice = voices.find(voice => voice.name === prefName);
        if (selectedVoice) break;
      }
      
      // Second try: Find partial match from preferred list
      if (!selectedVoice) {
        for (const prefName of preferredVoices) {
          selectedVoice = voices.find(voice => voice.name.includes(prefName));
          if (selectedVoice) break;
        }
      }
      
      // Third try: Find any Google voice for the language
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.name.includes('Google') &&
          voice.lang.startsWith(language?.split('-')[0] || 'en')
        );
      }
      
      // Fourth try: Find any natural-sounding voice
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.lang.startsWith(language?.split('-')[0] || 'en') &&
          !voice.name.toLowerCase().includes('novelty') &&
          !voice.name.toLowerCase().includes('bad')
        );
      }
      
      // Last resort: Use first available voice for language
      if (!selectedVoice) {
        selectedVoice = voices.find(voice => 
          voice.lang.startsWith(language?.split('-')[0] || 'en')
        );
      }
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log('Using voice:', selectedVoice.name);
      } else {
        console.log('Using default voice');
      }
      
      // Cancel any ongoing speech
      speechSynthesis.cancel();
      
      // Speak with slight delay to ensure cancellation
      setTimeout(() => {
        speechSynthesis.speak(utterance);
      }, 100);
    };
    
    // Ensure voices are loaded
    if (speechSynthesis.getVoices().length > 0) {
      speak();
    } else {
      speechSynthesis.onvoiceschanged = () => {
        speak();
        speechSynthesis.onvoiceschanged = null;
      };
    }
  }
}

// Show loading state
function showLoading() {
  if (!commentBox) {
    initCommentBox();
  }

  const content = document.getElementById('lectureai-content');
  const loading = document.createElement('div');
  loading.className = 'lectureai-loading';
  loading.id = 'lectureai-loading';
  loading.innerHTML = `
    <span>AI is thinking</span>
    <div class="lectureai-loading-dots">
      <div class="lectureai-loading-dot"></div>
      <div class="lectureai-loading-dot"></div>
      <div class="lectureai-loading-dot"></div>
    </div>
  `;
  
  content.appendChild(loading);
  content.scrollTop = content.scrollHeight;
}

function hideLoading() {
  const loading = document.getElementById('lectureai-loading');
  if (loading) {
    loading.remove();
  }
}

// Show quiz modal
function showQuizModal(quizData) {
  const modal = document.createElement('div');
  modal.id = 'lectureai-quiz-modal';
  
  let questionsHTML = '';
  quizData.questions.forEach((q, index) => {
    questionsHTML += `
      <div class="lectureai-question" data-question="${index}">
        <div class="lectureai-question-number">Question ${index + 1} of ${quizData.questions.length}</div>
        <div class="lectureai-question-text">${q.question}</div>
        <div class="lectureai-options">
          ${q.options.map((opt, i) => `
            <div class="lectureai-option" data-option="${i}">
              <div class="lectureai-option-letter">${String.fromCharCode(65 + i)}</div>
              <div>${opt}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  });

  modal.innerHTML = `
    <div class="lectureai-quiz-container">
      <div class="lectureai-quiz-header">
        <h2>📝 Lecture Quiz</h2>
        <p>Test your understanding of the key concepts</p>
      </div>
      <div class="lectureai-quiz-content">
        ${questionsHTML}
      </div>
      <div class="lectureai-quiz-footer">
        <div class="lectureai-score" id="lectureai-quiz-score"></div>
        <div>
          <button class="lectureai-quiz-btn lectureai-quiz-btn-secondary" id="lectureai-quiz-close">Close</button>
          <button class="lectureai-quiz-btn lectureai-quiz-btn-primary" id="lectureai-quiz-submit">Submit Answers</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Handle option selection
  modal.querySelectorAll('.lectureai-option').forEach(option => {
    option.addEventListener('click', function() {
      const question = this.closest('.lectureai-question');
      question.querySelectorAll('.lectureai-option').forEach(opt => {
        opt.classList.remove('selected');
      });
      this.classList.add('selected');
    });
  });

  // Handle submit
  document.getElementById('lectureai-quiz-submit').addEventListener('click', () => {
    let correct = 0;
    quizData.questions.forEach((q, index) => {
      const questionEl = modal.querySelector(`[data-question="${index}"]`);
      const selected = questionEl.querySelector('.lectureai-option.selected');
      
      if (selected) {
        const selectedIndex = parseInt(selected.dataset.option);
        const correctIndex = q.correctAnswer;
        
        if (selectedIndex === correctIndex) {
          selected.classList.add('correct');
          correct++;
        } else {
          selected.classList.add('incorrect');
          questionEl.querySelector(`[data-option="${correctIndex}"]`).classList.add('correct');
        }
      } else {
        const correctIndex = q.correctAnswer;
        questionEl.querySelector(`[data-option="${correctIndex}"]`).classList.add('correct');
      }
    });

    document.getElementById('lectureai-quiz-score').textContent = 
      `Score: ${correct}/${quizData.questions.length}`;
    document.getElementById('lectureai-quiz-submit').disabled = true;
  });

  // Handle close
  document.getElementById('lectureai-quiz-close').addEventListener('click', () => {
    modal.remove();
  });
}

// Show video summary modal
function showVideoModal(videoData) {
  const modal = document.createElement('div');
  modal.id = 'lectureai-video-modal';
  
  modal.innerHTML = `
    <div class="lectureai-video-container">
      <div class="lectureai-video-header">
        <h2>🎥 Lecture Summary Video</h2>
        <button class="lectureai-btn" id="lectureai-video-close">×</button>
      </div>
      <div class="lectureai-video-content">
        <div class="lectureai-video-player" id="lectureai-video-player">
          <canvas id="lectureai-video-canvas" width="1280" height="720"></canvas>
        </div>
        <div class="lectureai-video-info">
          <div class="lectureai-video-section">
            <h3>📊 Key Topics Covered</h3>
            <p>${videoData.topics?.join(', ') || 'Processing...'}</p>
          </div>
          <div class="lectureai-video-section">
            <h3>⏱️ Duration</h3>
            <p>${videoData.duration || '2-3 minutes'}</p>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  // Handle close
  document.getElementById('lectureai-video-close').addEventListener('click', () => {
    modal.remove();
  });

  // Start video playback
  if (videoData.frames) {
    playVideoSummary(videoData);
  }
}

// Play generated video
async function playVideoSummary(videoData) {
  const canvas = document.getElementById('lectureai-video-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let currentFrame = 0;

  // Play frames with narration
  for (const frame of videoData.frames) {
    // Draw frame
    if (frame.image) {
      const img = new Image();
      img.src = frame.image;
      await new Promise(resolve => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve();
        };
      });
    }

    // Speak narration
    if (frame.narration) {
      await speakNarration(frame.narration);
    }

    // Wait for frame duration
    await new Promise(resolve => setTimeout(resolve, frame.duration || 3000));
  }
}

async function speakNarration(text) {
  return new Promise((resolve) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      utterance.onend = resolve;
      speechSynthesis.speak(utterance);
    } else {
      resolve();
    }
  });
}

// Listen for messages from background
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch(message.type) {
    case 'ping':
      // Respond to ping to confirm content script is loaded
      sendResponse({ success: true, loaded: true });
      break;
    case 'showCommentBox':
      showCommentBox();
      sendResponse({ success: true });
      break;
    case 'hideCommentBox':
      hideCommentBox();
      sendResponse({ success: true });
      break;
    case 'addComment':
      addComment(message.comment, message.commentType);
      sendResponse({ success: true });
      break;
    case 'showLoading':
      showLoading();
      sendResponse({ success: true });
      break;
    case 'hideLoading':
      hideLoading();
      sendResponse({ success: true });
      break;
    case 'showQuiz':
      showQuizModal(message.quizData);
      sendResponse({ success: true });
      break;
    case 'showVideo':
      showVideoModal(message.videoData);
      sendResponse({ success: true });
      break;
    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
  
  return true;
});

// Initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCommentBox);
} else {
  initCommentBox();
}
