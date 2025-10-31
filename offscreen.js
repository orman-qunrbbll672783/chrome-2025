// Offscreen document for audio processing and Chrome AI access
let mediaRecorder = null;
let audioChunks = [];
let audioContext = null;
let analyser = null;

// Chrome AI instances (available in offscreen document)
let chromeAI = {
  promptAPI: null,
  summarizer: null,
  writer: null
};

// Initialize Chrome AI when offscreen loads
console.log('🚀 Offscreen document loaded, initializing Chrome AI...');
initializeChromeAI();

async function initializeChromeAI() {
  try {
    console.log('Checking window.ai availability...');
    console.log('window.ai exists:', 'ai' in window);
    
    if ('ai' in window) {
      console.log('✅ window.ai found in offscreen document!');
      console.log('Available APIs:', Object.keys(window.ai));
      
      // Prompt API
      if (window.ai.languageModel) {
        try {
          const capabilities = await window.ai.languageModel.capabilities();
          console.log('Language model capabilities:', capabilities);
          
          if (capabilities.available === 'readily') {
            chromeAI.promptAPI = await window.ai.languageModel.create({
              temperature: 0.8,
              topK: 3
            });
            console.log('✅ Prompt API ready in offscreen!');
          } else if (capabilities.available === 'after-download') {
            console.log('⏳ Model needs download. Go to chrome://components/');
          } else {
            console.log('❌ Model not available:', capabilities.available);
          }
        } catch (error) {
          console.error('❌ Prompt API error:', error);
        }
      }
      
      // Summarizer
      if (window.ai.summarizer) {
        try {
          const capabilities = await window.ai.summarizer.capabilities();
          if (capabilities.available === 'readily') {
            chromeAI.summarizer = await window.ai.summarizer.create({
              type: 'key-points',
              format: 'plain-text',
              length: 'medium'
            });
            console.log('✅ Summarizer ready!');
          }
        } catch (error) {
          console.log('Summarizer not available:', error.message);
        }
      }
      
      // Writer
      if (window.ai.writer) {
        try {
          const capabilities = await window.ai.writer.capabilities();
          if (capabilities.available === 'readily') {
            chromeAI.writer = await window.ai.writer.create({
              tone: 'casual',
              format: 'plain-text',
              length: 'short'
            });
            console.log('✅ Writer ready!');
          }
        } catch (error) {
          console.log('Writer not available:', error.message);
        }
      }
      
      if (chromeAI.promptAPI) {
        console.log('🎉 Chrome AI fully initialized in offscreen!');
        // Notify background that AI is ready
        chrome.runtime.sendMessage({ type: 'aiReady' }).catch(() => {});
      }
    } else {
      console.error('❌ window.ai not available in offscreen document');
      console.log('Make sure chrome://flags/#optimization-guide-on-device-model is enabled');
    }
  } catch (error) {
    console.error('Error initializing Chrome AI:', error);
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch(message.type) {
    case 'startAudioCapture':
      startAudioCapture(message.streamId).then(sendResponse);
      return true;
    case 'stopAudioCapture':
      stopAudioCapture().then(sendResponse);
      return true;
    case 'getAudioData':
      sendResponse({ audioChunks: audioChunks });
      return true;
    case 'generateAIComment':
      generateAIComment(message.prompt, message.previousTopics).then(sendResponse);
      return true;
    case 'summarizeText':
      summarizeText(message.text).then(sendResponse);
      return true;
    case 'writeText':
      writeText(message.prompt).then(sendResponse);
      return true;
    case 'checkAIStatus':
      sendResponse({ 
        available: !!chromeAI.promptAPI,
        apis: {
          prompt: !!chromeAI.promptAPI,
          summarizer: !!chromeAI.summarizer,
          writer: !!chromeAI.writer
        }
      });
      return true;
  }
});

async function startAudioCapture(streamId) {
  try {
    // Get media stream
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        mandatory: {
          chromeMediaSource: 'tab',
          chromeMediaSourceId: streamId
        }
      }
    });

    // Setup audio context for analysis
    audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);

    // Setup media recorder
    mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm'
    });

    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.start(1000); // Collect data every second

    return { success: true };
  } catch (error) {
    console.error('Error starting audio capture:', error);
    return { success: false, error: error.message };
  }
}

async function stopAudioCapture() {
  try {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }

    if (audioContext) {
      audioContext.close();
    }

    return { success: true, audioChunks: audioChunks };
  } catch (error) {
    console.error('Error stopping audio capture:', error);
    return { success: false, error: error.message };
  }
}

// Analyze audio levels
function getAudioLevel() {
  if (!analyser) return 0;

  const dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(dataArray);

  const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
  return average;
}

// AI Functions
async function generateAIComment(prompt, previousTopics = []) {
  try {
    if (!chromeAI.promptAPI) {
      return { 
        success: false, 
        error: 'Chrome AI not initialized',
        details: 'Check offscreen console for initialization errors'
      };
    }

    const previousContext = previousTopics.length > 0 
      ? `\n\nAlready discussed (don't repeat): ${previousTopics.slice(-3).join(', ')}`
      : '';
    
    const fullPrompt = `You are a helpful study buddy. Provide ONE brief comment about the lecture.${previousContext}

PRIORITY:
1. If professor explained poorly → "The professor didn't explain this well, let me clarify: [explanation]"
2. If there's a mistake → "Actually, that's wrong. Correct answer: [correction]"
3. If something NEW and complex → "This seems complicated, simpler way: [explanation]"
4. If NEW important info → "This is important: [key point]"
5. If nothing NEW → "Moving on to [next topic]..."

RULES:
- Focus on NEW content only
- NO questions
- Under 30 words
- Natural tone
- If same content: "We covered this"`;

    const response = await chromeAI.promptAPI.prompt(fullPrompt);
    
    return { 
      success: true, 
      commentary: response.trim()
    };
  } catch (error) {
    console.error('Error generating AI comment:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
}

async function summarizeText(text) {
  try {
    if (!chromeAI.summarizer) {
      // Fallback to prompt API
      if (chromeAI.promptAPI) {
        const response = await chromeAI.promptAPI.prompt(`Summarize these key points in 3-5 bullet points:\n\n${text}`);
        return { success: true, summary: response };
      }
      return { success: false, error: 'Summarizer not available' };
    }

    const summary = await chromeAI.summarizer.summarize(text);
    return { success: true, summary: summary };
  } catch (error) {
    console.error('Error summarizing:', error);
    return { success: false, error: error.message };
  }
}

async function writeText(prompt) {
  try {
    if (!chromeAI.writer) {
      // Fallback to prompt API
      if (chromeAI.promptAPI) {
        const response = await chromeAI.promptAPI.prompt(prompt);
        return { success: true, text: response };
      }
      return { success: false, error: 'Writer not available' };
    }

    const text = await chromeAI.writer.write(prompt);
    return { success: true, text: text };
  } catch (error) {
    console.error('Error writing:', error);
    return { success: false, error: error.message };
  }
}

// Send audio level updates
setInterval(() => {
  if (analyser) {
    const level = getAudioLevel();
    chrome.runtime.sendMessage({
      type: 'audioLevel',
      level: level
    }).catch(() => {});
  }
}, 100);
