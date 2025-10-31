// Background service worker - 100% Offline with Chrome Built-in AI
let recordingInterval = null;
let sessionData = {
  comments: [],
  screenshots: [],
  previousTopics: []
};

// Chrome AI API instances
let chromeAI = {
  promptAPI: null,
  summarizer: null,
  writer: null,
  rewriter: null
};

// Initialize Chrome AI APIs - All Offline!
async function initializeChromeAI() {
  try {
    console.log('🚀 Initializing Chrome Built-in AI APIs...');
    console.log('Checking AI availability...');
    console.log('self.ai exists:', 'ai' in self);
    
    if ('ai' in self) {
      console.log('AI object found!');
      console.log('Available APIs:', Object.keys(self.ai));
      
      // Prompt API (Main AI for commentary)
      if (self.ai.languageModel) {
        try {
          console.log('Checking languageModel availability...');
          const capabilities = await self.ai.languageModel.capabilities();
          console.log('Language model capabilities:', capabilities);
          
          if (capabilities.available === 'readily') {
            chromeAI.promptAPI = await self.ai.languageModel.create({
              temperature: 0.8,
              topK: 3
            });
            console.log('✅ Prompt API initialized successfully');
          } else if (capabilities.available === 'after-download') {
            console.log('⏳ Model needs to be downloaded first');
            console.log('Go to chrome://components/ and update "Optimization Guide On Device Model"');
          } else {
            console.log('❌ Language model not available:', capabilities.available);
          }
        } catch (error) {
          console.error('❌ Prompt API error:', error.message);
          console.error('Full error:', error);
        }
      } else {
        console.log('❌ languageModel API not found in self.ai');
      }

      // Summarizer (For video summaries)
      if (self.ai.summarizer) {
        try {
          const capabilities = await self.ai.summarizer.capabilities();
          if (capabilities.available === 'readily') {
            chromeAI.summarizer = await self.ai.summarizer.create({
              type: 'key-points',
              format: 'plain-text',
              length: 'medium'
            });
            console.log('✅ Summarizer API ready');
          }
        } catch (error) {
          console.log('❌ Summarizer:', error.message);
        }
      }

      // Writer (For generating explanations)
      if (self.ai.writer) {
        try {
          const capabilities = await self.ai.writer.capabilities();
          if (capabilities.available === 'readily') {
            chromeAI.writer = await self.ai.writer.create({
              tone: 'casual',
              format: 'plain-text',
              length: 'short'
            });
            console.log('✅ Writer API ready');
          }
        } catch (error) {
          console.log('❌ Writer:', error.message);
        }
      }

      // Rewriter (For improving text)
      if (self.ai.rewriter) {
        try {
          const capabilities = await self.ai.rewriter.capabilities();
          if (capabilities.available === 'readily') {
            chromeAI.rewriter = await self.ai.rewriter.create({
              tone: 'as-is',
              format: 'as-is',
              length: 'as-is'
            });
            console.log('✅ Rewriter API ready');
          }
        } catch (error) {
          console.log('❌ Rewriter:', error.message);
        }
      }

      if (chromeAI.promptAPI) {
        console.log('🎉 Chrome AI ready - 100% Offline!');
      } else {
        console.warn('⚠️ Chrome AI APIs found but not initialized');
        console.log('This usually means:');
        console.log('1. Model is still downloading (check chrome://components/)');
        console.log('2. Flag is enabled but Chrome needs restart');
        console.log('3. Your Chrome version doesn\'t support AI yet (need 128+)');
      }
    } else {
      console.error('❌ Chrome AI (self.ai) not available at all');
      console.log('This means:');
      console.log('1. Flag not enabled: chrome://flags/#optimization-guide-on-device-model');
      console.log('2. Chrome version too old (need Chrome 128+ or Canary)');
      console.log('3. Chrome needs restart after enabling flag');
    }
  } catch (error) {
    console.error('Error initializing Chrome AI:', error);
  }
}

// Message handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch(message.type) {
    case 'startRecording':
      startRecording(message.tabId).then(sendResponse);
      return true;
    case 'stopRecording':
      stopRecording().then(sendResponse);
      return true;
  }
});

// Create offscreen document for Chrome AI
async function setupOffscreenDocument() {
  const existingContexts = await chrome.runtime.getContexts({});
  const offscreenDocument = existingContexts.find(
    (c) => c.contextType === 'OFFSCREEN_DOCUMENT'
  );

  if (!offscreenDocument) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['USER_MEDIA'],
      justification: 'Chrome AI access and audio processing'
    });
    console.log('✅ Offscreen document created for Chrome AI');
    // Wait for AI to initialize
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// Start recording session
async function startRecording(tabId) {
  try {
    // Setup offscreen document for Chrome AI
    await setupOffscreenDocument();
    
    // Check if AI is available in offscreen
    const aiStatus = await chrome.runtime.sendMessage({ type: 'checkAIStatus' });
    console.log('AI Status from offscreen:', aiStatus);
    
    if (!aiStatus.available) {
      return {
        success: false,
        error: 'Chrome AI not available',
        details: 'Open check-ai.html to diagnose the issue'
      };
    }

    // Check tab
    let tab;
    try {
      tab = await chrome.tabs.get(tabId);
    } catch (e) {
      return { success: false, error: 'Tab not found' };
    }

    // Check restricted URLs
    const restrictedProtocols = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'view-source:'];
    if (restrictedProtocols.some(protocol => tab.url.startsWith(protocol))) {
      return { 
        success: false, 
        error: 'Cannot record on this page',
        details: 'Please try on YouTube or regular websites'
      };
    }

    // Inject content script if needed
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'ping' });
    } catch (e) {
      console.log('Injecting content script...');
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content.js']
        });
        await chrome.scripting.insertCSS({
          target: { tabId: tabId },
          files: ['content.css']
        });
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (injectError) {
        return { 
          success: false, 
          error: 'Failed to initialize',
          details: 'Please refresh the page and try again'
        };
      }
    }

    // Reset session
    sessionData = {
      comments: [],
      screenshots: [],
      previousTopics: [],
      startTime: Date.now()
    };

    // Show comment box
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'showCommentBox' });
    } catch (e) {
      return { success: false, error: 'Failed to initialize UI' };
    }

    // Start commentary
    startContinuousCommentary(tabId);

    return { success: true };
  } catch (error) {
    console.error('Error starting recording:', error);
    return { success: false, error: error.message };
  }
}

// Continuous commentary
function startContinuousCommentary(tabId) {
  recordingInterval = setInterval(async () => {
    try {
      const screenshot = await captureScreenshot(tabId);
      if (screenshot) {
        await generateCommentary(tabId, screenshot);
      }
    } catch (error) {
      console.error('Error in commentary:', error);
    }
  }, 10000); // Every 10 seconds
}

// Capture screenshot
async function captureScreenshot(tabId) {
  try {
    const dataUrl = await chrome.tabs.captureVisibleTab(null, {
      format: 'png',
      quality: 80
    });
    return dataUrl;
  } catch (error) {
    console.error('Error capturing screenshot:', error);
    return null;
  }
}

// Generate commentary using Chrome AI
async function generateCommentary(tabId, screenshot) {
  try {
    // Check tab exists
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      if (recordingInterval) {
        clearInterval(recordingInterval);
        recordingInterval = null;
      }
      return;
    }
    
    // Show loading
    let loadingShown = false;
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'showLoading' });
      loadingShown = true;
    } catch (e) {
      return;
    }

    // Timeout
    const loadingTimeout = setTimeout(async () => {
      try {
        await chrome.tabs.sendMessage(tabId, { type: 'hideLoading' });
      } catch (e) {}
    }, 10000);

    let commentary = '';
    let commentType = 'general';

    // Use Chrome AI via offscreen document
    try {
      const result = await chrome.runtime.sendMessage({
        type: 'generateAIComment',
        prompt: 'Generate commentary',
        previousTopics: sessionData.previousTopics
      });
      
      if (result.success) {
        commentary = result.commentary;
        
        // Determine type
        const lower = commentary.toLowerCase();
        if (lower.includes('actually') || lower.includes('wrong') || lower.includes('mistake')) {
          commentType = 'correction';
        } else if (lower.includes('clarify') || lower.includes('simpler') || lower.includes('complicated')) {
          commentType = 'explanation';
        } else if (lower.includes('important') || lower.includes('key')) {
          commentType = 'general';
        }
      } else {
        commentary = '⚠️ ' + (result.error || 'Chrome AI not available');
        commentType = 'correction';
      }
    } catch (error) {
      console.error('Error calling offscreen AI:', error);
      commentary = '⚠️ Failed to generate commentary. Check if Chrome AI is enabled.';
      commentType = 'correction';
    }

    // Clear timeout and hide loading
    clearTimeout(loadingTimeout);
    if (loadingShown) {
      try {
        await chrome.tabs.sendMessage(tabId, { type: 'hideLoading' });
      } catch (e) {}
    }

    if (commentary) {
      // Track topic
      const topicMatch = commentary.match(/(?:about|discussing|explaining|covering)\s+([^.,!?]+)/i);
      if (topicMatch) {
        sessionData.previousTopics.push(topicMatch[1].trim());
        if (sessionData.previousTopics.length > 5) {
          sessionData.previousTopics.shift();
        }
      }
      
      // Add to session
      sessionData.comments.push({
        timestamp: Date.now(),
        text: commentary,
        type: commentType
      });

      // Display
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'addComment',
          comment: commentary,
          commentType: commentType
        });
      } catch (e) {}

      // Save
      await chrome.storage.local.set({ currentSessionData: sessionData });
      chrome.runtime.sendMessage({ type: 'commentAdded' }).catch(() => {});
    }
  } catch (error) {
    console.error('Error generating commentary:', error);
  }
}

// Stop recording
async function stopRecording() {
  try {
    if (recordingInterval) {
      clearInterval(recordingInterval);
      recordingInterval = null;
    }

    const settings = await chrome.storage.local.get(['autoQuiz', 'autoVideo']);
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Generate quiz
    if (settings.autoQuiz !== false && sessionData.comments.length >= 3) {
      await generateQuiz(tab.id);
    }

    // Generate video
    if (settings.autoVideo !== false && sessionData.comments.length >= 3) {
      await generateVideoSummary(tab.id);
    }

    return { success: true };
  } catch (error) {
    console.error('Error stopping recording:', error);
    return { success: false, error: error.message };
  }
}

// Generate quiz using Chrome AI
async function generateQuiz(tabId) {
  try {
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      return;
    }

    if (sessionData.comments.length < 3) {
      console.log('Not enough comments for quiz');
      return;
    }

    let quizData = null;

    // Use Chrome AI via offscreen
    try {
      const commentsText = sessionData.comments.map(c => c.text).join('\n\n');
      const prompt = `Create 5 multiple-choice questions about this lecture:\n\n${commentsText}\n\nReturn ONLY valid JSON: {"questions":[{"question":"...","options":["A","B","C","D"],"correctAnswer":0}]}`;
      
      const result = await chrome.runtime.sendMessage({
        type: 'writeText',
        prompt: prompt
      });
      
      if (result.success) {
        const jsonMatch = result.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          quizData = JSON.parse(jsonMatch[0]);
        }
      }
    } catch (error) {
      console.error('Quiz generation error:', error);
    }

    if (quizData && quizData.questions && quizData.questions.length > 0) {
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'showQuiz',
          quizData: quizData
        });
      } catch (e) {}
    }
  } catch (error) {
    console.error('Error generating quiz:', error);
  }
}

// Generate video summary using Chrome AI
async function generateVideoSummary(tabId) {
  try {
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      return;
    }

    if (sessionData.comments.length < 3) {
      return;
    }

    // Extract topics using Summarizer via offscreen
    let topics = [];
    try {
      const commentsText = sessionData.comments.map(c => c.text).join('\n\n');
      const result = await chrome.runtime.sendMessage({
        type: 'summarizeText',
        text: commentsText
      });
      
      if (result.success) {
        // Extract topics from summary
        topics = result.summary
          .split('\n')
          .map(line => line.replace(/^[-*•\d.]+\s*/, '').trim())
          .filter(line => line.length > 5 && line.length < 100)
          .slice(0, 5);
      }
    } catch (error) {
      console.error('Summarizer error:', error);
    }

    // Fallback: Use previous topics
    if (topics.length === 0) {
      topics = sessionData.previousTopics.slice(0, 5);
    }

    if (topics.length === 0) {
      topics = ['Key Concept 1', 'Key Concept 2', 'Key Concept 3'];
    }

    // Generate video frames
    const frames = [];

    // Intro
    frames.push({
      narration: "Let me recap the key concepts from this lecture.",
      duration: 3000,
      image: await generateSimpleSlide("Lecture Summary", "Key Concepts")
    });

    // Topic frames
    for (let i = 0; i < topics.length; i++) {
      const topic = topics[i];
      let explanation = topic;

      // Generate explanation using Writer via offscreen
      try {
        const result = await chrome.runtime.sendMessage({
          type: 'writeText',
          prompt: `Explain this concept in 2 sentences for a student: ${topic}`
        });
        
        if (result.success) {
          explanation = result.text;
        }
      } catch (error) {
        console.error('Writer error:', error);
      }

      frames.push({
        narration: explanation,
        duration: 6000,
        image: await generateSimpleSlide(`Concept ${i + 1}`, topic)
      });
    }

    // Outro
    frames.push({
      narration: "That covers the main points. Keep learning!",
      duration: 3000,
      image: await generateSimpleSlide("Summary Complete", "Great Job!")
    });

    const videoData = {
      frames: frames,
      topics: topics,
      duration: `${Math.ceil(frames.reduce((sum, f) => sum + f.duration, 0) / 1000)} seconds`
    };

    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'showVideo',
        videoData: videoData
      });
    } catch (e) {}
  } catch (error) {
    console.error('Error generating video:', error);
  }
}

// Generate simple slide (no Gemini, just canvas)
async function generateSimpleSlide(title, subtitle) {
  try {
    const canvas = new OffscreenCanvas(1280, 720);
    const ctx = canvas.getContext('2d');

    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    // Decorative circles
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(100, 100, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1180, 620, 200, 0, Math.PI * 2);
    ctx.fill();

    // Title
    ctx.fillStyle = 'white';
    ctx.font = 'bold 72px Arial';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.fillText(title, 640, 250);

    // Subtitle
    ctx.font = '48px Arial';
    ctx.shadowBlur = 5;
    
    // Word wrap
    const words = subtitle.split(' ');
    let line = '';
    let y = 400;
    for (const word of words) {
      const testLine = line + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > 1000 && line !== '') {
        ctx.fillText(line, 640, y);
        line = word + ' ';
        y += 60;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 640, y);

    // Convert to data URL
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error generating slide:', error);
    // Return simple colored rectangle as fallback
    const canvas = new OffscreenCanvas(1280, 720);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#667eea';
    ctx.fillRect(0, 0, 1280, 720);
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }
}

// Initialize on startup
initializeChromeAI();
