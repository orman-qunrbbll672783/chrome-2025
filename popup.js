// Popup controller
let sessionStartTime = null;
let timerInterval = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Load saved settings
  const settings = await chrome.storage.local.get([
    'enableVoice',
    'voiceLanguage',
    'autoQuiz',
    'autoVideo'
  ]);

  document.getElementById('enableVoice').checked = settings.enableVoice || false;
  document.getElementById('voiceLanguage').value = settings.voiceLanguage || 'en-US';
  document.getElementById('autoQuiz').checked = settings.autoQuiz !== false;
  document.getElementById('autoVideo').checked = settings.autoVideo !== false;

  // Show voice settings if enabled
  if (settings.enableVoice) {
    document.getElementById('voiceSettings').classList.add('visible');
  }

  // Check current recording state
  const state = await chrome.storage.local.get(['isRecording', 'sessionStartTime']);
  if (state.isRecording) {
    updateUIForRecording(true);
    sessionStartTime = state.sessionStartTime;
    startTimer();
  }

  // Event listeners
  document.getElementById('enableVoice').addEventListener('change', (e) => {
    saveSettings();
    document.getElementById('voiceSettings').classList.toggle('visible', e.target.checked);
  });
  document.getElementById('voiceLanguage').addEventListener('change', saveSettings);
  document.getElementById('autoQuiz').addEventListener('change', saveSettings);
  document.getElementById('autoVideo').addEventListener('change', saveSettings);

  document.getElementById('startBtn').addEventListener('click', startRecording);
  document.getElementById('stopBtn').addEventListener('click', stopRecording);

  // Listen for updates from background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'commentAdded') {
      updateCommentCount();
    }
  });

  updateCommentCount();
});

async function saveSettings() {
  const settings = {
    enableVoice: document.getElementById('enableVoice').checked,
    voiceLanguage: document.getElementById('voiceLanguage').value,
    autoQuiz: document.getElementById('autoQuiz').checked,
    autoVideo: document.getElementById('autoVideo').checked
  };
  await chrome.storage.local.set(settings);
}

async function startRecording() {
  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Send message to background to start recording
    const response = await chrome.runtime.sendMessage({
      type: 'startRecording',
      tabId: tab.id
    });

    if (response && response.success) {
      sessionStartTime = Date.now();
      await chrome.storage.local.set({ 
        isRecording: true, 
        sessionStartTime: sessionStartTime,
        currentSessionData: {
          comments: [],
          transcript: '',
          screenshots: []
        }
      });
      updateUIForRecording(true);
      startTimer();
    } else {
      // Show detailed error message
      const errorTitle = response?.error || 'Failed to start recording';
      const errorDetails = response?.details || '';
      
      if (errorDetails) {
        alert('❌ ' + errorTitle + '\n\n' + errorDetails);
      } else {
        alert('❌ ' + errorTitle);
      }
    }
  } catch (error) {
    console.error('Error starting recording:', error);
    if (error.message.includes('Receiving end does not exist')) {
      alert('⚠️ Cannot connect to the page.\n\nPlease:\n1. Make sure you\'re on a regular website (not chrome:// pages)\n2. Refresh the page (F5)\n3. Try again\n\n✅ Works on: YouTube, educational sites, most websites\n❌ Doesn\'t work on: chrome://, chrome-extension://, Web Store');
    } else {
      alert('❌ Error: ' + error.message);
    }
  }
}

async function stopRecording() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'stopRecording' });
    
    if (response.success) {
      await chrome.storage.local.set({ isRecording: false });
      updateUIForRecording(false);
      stopTimer();
      
      // Show processing message
      alert('Session ended! Processing quiz and video summary...');
    }
  } catch (error) {
    console.error('Error stopping recording:', error);
  }
}

function updateUIForRecording(isRecording) {
  const statusBadge = document.getElementById('statusBadge');
  const startBtn = document.getElementById('startBtn');
  const stopBtn = document.getElementById('stopBtn');

  if (isRecording) {
    statusBadge.classList.add('recording');
    statusBadge.querySelector('.status-text').textContent = 'Recording';
    startBtn.disabled = true;
    stopBtn.disabled = false;
  } else {
    statusBadge.classList.remove('recording');
    statusBadge.querySelector('.status-text').textContent = 'Ready';
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
}

function startTimer() {
  timerInterval = setInterval(() => {
    if (sessionStartTime) {
      const elapsed = Date.now() - sessionStartTime;
      const minutes = Math.floor(elapsed / 60000);
      const seconds = Math.floor((elapsed % 60000) / 1000);
      document.getElementById('sessionTime').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  document.getElementById('sessionTime').textContent = '00:00';
  sessionStartTime = null;
}

async function updateCommentCount() {
  const data = await chrome.storage.local.get(['currentSessionData']);
  const count = data.currentSessionData?.comments?.length || 0;
  document.getElementById('commentCount').textContent = count;
}
