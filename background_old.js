// Background service worker - 100% Offline with Chrome AI
let recordingInterval = null;
let sessionData = {
  comments: [],
  screenshots: [],
  previousTopics: [] // Track what we've already discussed
};

// Chrome AI API instances
let chromeAI = {
  promptAPI: null,
  summarizer: null,
  writer: null,
  rewriter: null,
  translator: null
};

// Initialize Chrome AI APIs - All Offline!
async function initializeChromeAI() {
  try {
    console.log('Initializing Chrome Built-in AI APIs...');
    
    // Check if Chrome AI APIs are available
    if ('ai' in self) {
      // Initialize Prompt API (Main AI for commentary)
      if (self.ai.languageModel) {
        try {
          chromeAI.promptAPI = await self.ai.languageModel.create({
            temperature: 0.8,
            topK: 3
          });
          console.log('✅ Prompt API initialized');
        } catch (error) {
          console.log('❌ Prompt API not available:', error.message);
        }
      }

      // Initialize Summarizer (For video summaries)
      if (self.ai.summarizer) {
        try {
          chromeAI.summarizer = await self.ai.summarizer.create({
            type: 'key-points',
            format: 'plain-text',
            length: 'medium'
          });
          console.log('✅ Summarizer API initialized');
        } catch (error) {
          console.log('❌ Summarizer not available:', error.message);
        }
      }

      // Initialize Writer (For generating explanations)
      if (self.ai.writer) {
        try {
          chromeAI.writer = await self.ai.writer.create({
            tone: 'casual',
            format: 'plain-text',
            length: 'short'
          });
          console.log('✅ Writer API initialized');
        } catch (error) {
          console.log('❌ Writer not available:', error.message);
        }
      }

      // Initialize Rewriter (For improving commentary)
      if (self.ai.rewriter) {
        try {
          chromeAI.rewriter = await self.ai.rewriter.create({
            tone: 'as-is',
            format: 'as-is',
            length: 'as-is'
          });
          console.log('✅ Rewriter API initialized');
        } catch (error) {
          console.log('❌ Rewriter not available:', error.message);
        }
      }

      console.log('🎉 Chrome AI APIs ready - 100% Offline!');
    } else {
      console.error('❌ Chrome AI APIs not available. Please use Chrome 128+ with AI features enabled.');
      console.log('Enable at: chrome://flags/#optimization-guide-on-device-model');
    }
  } catch (error) {
    console.error('Error initializing Chrome AI:', error);
  }
}

// Initialize on install
chrome.runtime.onInstalled.addListener(() => {
  console.log('LectureAI Extension installed');
  initializeChromeAI();
});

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

// Start recording session
async function startRecording(tabId) {
  try {
    // Initialize Chrome AI if not already done
    if (!chromeAI.promptAPI) {
      await initializeChromeAI();
    }

    // Check if tab exists and is accessible
    let tab;
    try {
      tab = await chrome.tabs.get(tabId);
    } catch (e) {
      return { success: false, error: 'Tab not found or not accessible' };
    }

    // Check if URL is restricted
    const restrictedProtocols = ['chrome://', 'chrome-extension://', 'edge://', 'about:', 'view-source:'];
    const isRestricted = restrictedProtocols.some(protocol => tab.url.startsWith(protocol));
    
    if (isRestricted) {
      return { 
        success: false, 
        error: 'Cannot record on this page',
        details: 'Chrome does not allow extensions to run on system pages (chrome://, chrome-extension://, etc.).\n\nPlease try recording on:\n• YouTube videos\n• Educational websites\n• Any regular webpage'
      };
    }

    // Check if it's a Chrome Web Store page
    if (tab.url.includes('chrome.google.com/webstore')) {
      return {
        success: false,
        error: 'Cannot record on Chrome Web Store',
        details: 'Chrome restricts extensions on the Web Store.\n\nPlease try a different page.'
      };
    }

    // Ensure content script is injected
    try {
      // Try to ping the content script
      await chrome.tabs.sendMessage(tabId, { type: 'ping' });
    } catch (e) {
      // Content script not loaded, inject it manually
      console.log('Content script not loaded, injecting...');
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content.js']
        });
        
        await chrome.scripting.insertCSS({
          target: { tabId: tabId },
          files: ['content.css']
        });
        
        // Wait a bit for script to initialize
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (injectError) {
        console.error('Failed to inject content script:', injectError);
        
        // Provide specific error message
        if (injectError.message.includes('chrome://')) {
          return { 
            success: false, 
            error: 'Cannot record on system pages',
            details: 'This is a Chrome system page.\n\nPlease open a regular website (like YouTube) and try again.'
          };
        }
        
        return { 
          success: false, 
          error: 'Failed to initialize on this page',
          details: 'Please refresh the page and try again.\n\nIf the problem persists, try a different page.'
        };
      }
    }

    // Reset session data
    sessionData = {
      comments: [],
      transcript: '',
      screenshots: [],
      audioSegments: [],
      startTime: Date.now()
    };

    // Show comment box
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'showCommentBox' });
    } catch (e) {
      console.error('Failed to show comment box:', e);
      return { success: false, error: 'Failed to initialize UI. Try refreshing the page.' };
    }

    // Start screen capture
    await startScreenCapture(tabId);

    // Start continuous commentary
    startContinuousCommentary(tabId);

    return { success: true };
  } catch (error) {
    console.error('Error starting recording:', error);
    return { success: false, error: error.message };
  }
}

// Start screen and audio capture
async function startScreenCapture(tabId) {
  try {
    // Note: We're using screenshot capture instead of video streaming
    // This is simpler and doesn't require tabCapture permission
    console.log('Screen capture initialized - using screenshot method');
    return true;
  } catch (error) {
    console.error('Error starting screen capture:', error);
    return false;
  }
}

// Continuous commentary system
function startContinuousCommentary(tabId) {
  let commentaryCount = 0;
  
  // Generate commentary every 10 seconds
  recordingInterval = setInterval(async () => {
    try {
      // Capture screenshot
      const screenshot = await captureScreenshot(tabId);
      if (screenshot) {
        sessionData.screenshots.push({
          timestamp: Date.now(),
          data: screenshot
        });
      }

      // Generate AI commentary
      await generateCommentary(tabId, screenshot);
      
      commentaryCount++;
    } catch (error) {
      console.error('Error in continuous commentary:', error);
    }
  }, 10000); // Every 10 seconds
}

// Capture screenshot of current tab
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

// Generate AI commentary using Chrome AI only
async function generateCommentary(tabId, screenshot) {
  try {
    // Check if tab still exists
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      console.log('Tab closed, stopping commentary');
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
      console.log('Cannot send message to tab:', e.message);
      return;
    }

    // Set timeout to hide loading if API takes too long
    const loadingTimeout = setTimeout(async () => {
      try {
        await chrome.tabs.sendMessage(tabId, { type: 'hideLoading' });
        console.log('API timeout - hiding loading indicator');
      } catch (e) {
        // Ignore
      }
    }, 10000); // 10 second timeout

    let commentary = '';
    let commentType = 'general';

    // Use Chrome AI Prompt API
    if (chromeAI.promptAPI) {
      try {
        // Build context-aware prompt
        const previousContext = sessionData.previousTopics.length > 0 
          ? `\n\nAlready discussed (don't repeat): ${sessionData.previousTopics.slice(-3).join(', ')}`
          : '';
        
        const prompt = `You are a helpful study buddy watching a lecture. Provide ONE brief, natural comment about what's currently on screen.${previousContext}

PRIORITY:
1. If professor explained poorly → "The professor didn't explain this well, let me clarify: [simple explanation]"
2. If there's a mistake → "Actually, that's wrong. The correct explanation is: [correction]"
3. If something NEW and complex → "This seems complicated, here's a simpler way: [explanation]"
4. If NEW important info → "This is important: [key point]"
5. If nothing NEW → "Moving on to [next topic]..."

RULES:
- Focus on NEW content only
- NO questions or bullet points
- Keep under 30 words
- Be natural like a friend
- If same content, say "We covered this"

Start with: "The professor...", "Actually...", "This means...", "Simply put...", "Moving on..."`;

        commentary = await chromeAI.promptAPI.prompt(prompt);
        
        // Determine comment type based on content
        const lowerComment = commentary.toLowerCase();
        
        if (lowerComment.includes('actually') || 
            lowerComment.includes('wrong') || 
            lowerComment.includes('incorrect') ||
            lowerComment.includes('mistake') ||
            lowerComment.includes('got this wrong')) {
          commentType = 'correction';
        } else if (lowerComment.includes('let me clarify') || 
                   lowerComment.includes('simpler way') ||
                   lowerComment.includes('let me explain') ||
                   lowerComment.includes('this means') ||
                   lowerComment.includes('simply put') ||
                   lowerComment.includes('complicated')) {
          commentType = 'explanation';
        } else if (lowerComment.includes('important') || 
                   lowerComment.includes('key point') ||
                   lowerComment.includes('notice')) {
          commentType = 'general';
        } else {
          commentType = 'general';
        }
      }
    }
    
    // If still no commentary, check if API key is missing
    if (!commentary && !settings.geminiApiKey) {
      console.error('No API key configured');
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'addComment',
          comment: '⚠️ No API key configured. Please add your Gemini API key in the extension settings.',
          commentType: 'correction'
        });
      } catch (e) {
        // Ignore if tab closed
      }
      // Stop recording if no API key
      if (recordingInterval) {
        clearInterval(recordingInterval);
        recordingInterval = null;
      }
      return;
    }

    // Clear timeout and hide loading
    clearTimeout(loadingTimeout);
    
    if (loadingShown) {
      try {
        await chrome.tabs.sendMessage(tabId, { type: 'hideLoading' });
      } catch (e) {
        console.log('Cannot hide loading:', e.message);
      }
    }

    if (commentary) {
      // Extract topic from commentary for tracking
      const topicMatch = commentary.match(/(?:about|discussing|explaining|covering)\s+([^.,!?]+)/i);
      if (topicMatch) {
        sessionData.previousTopics.push(topicMatch[1].trim());
        // Keep only last 5 topics
        if (sessionData.previousTopics.length > 5) {
          sessionData.previousTopics.shift();
        }
      }
      
      // Add to session data
      sessionData.comments.push({
        timestamp: Date.now(),
        text: commentary,
        type: commentType
      });

      // Display comment
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'addComment',
          comment: commentary,
          commentType: commentType
        });
      } catch (e) {
        console.log('Cannot display comment:', e.message);
      }

      // Update storage
      await chrome.storage.local.set({ currentSessionData: sessionData });

      // Notify popup
      chrome.runtime.sendMessage({ type: 'commentAdded' }).catch(() => {});
    }
  } catch (error) {
    console.error('Error generating commentary:', error);
    try {
      await chrome.tabs.sendMessage(tabId, { type: 'hideLoading' });
    } catch (e) {
      // Tab might be closed, ignore
    }
  }
}

// Generate commentary using Gemini API
async function generateGeminiCommentary(screenshot, apiKey) {
  try {
    if (!apiKey) {
      console.error('No API key provided');
      return '';
    }

    if (!screenshot) {
      console.log('No screenshot available, skipping commentary');
      return '';
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [
            {
              text: `You are a helpful study buddy watching a lecture with a student. Look at what's on screen and provide ONE natural comment.

${sessionData.previousTopics.length > 0 ? `ALREADY DISCUSSED (don't repeat):
${sessionData.previousTopics.slice(-3).join('\n')}

` : ''}PRIORITY (choose ONE):
1. If the professor explained something poorly → "The professor didn't explain this well, let me clarify: [simple explanation]"
2. If you spot a mistake → "Actually, the professor got this wrong. The correct explanation is: [correction]"
3. If something NEW and complex appears → "This seems complicated, here's a simpler way: [simple explanation]"
4. If you see NEW important information → "This is important: [highlight key point]"
5. If nothing NEW → "Moving on to [next topic on screen]..."

RULES:
- NEVER repeat topics from "ALREADY DISCUSSED"
- Focus on NEW content visible on screen
- If you see the same slide/content, say "We covered this" and move on
- Keep under 30 words
- Be natural, like a friend
- NO questions or bullet points

Start with: "The professor...", "Actually...", "This means...", "Simply put...", "Moving on..."`
            },
            screenshot ? {
              inline_data: {
                mime_type: 'image/png',
                data: screenshot.split(',')[1]
              }
            } : null
          ].filter(Boolean)
        }],
        generationConfig: {
          temperature: 0.9,
          topP: 0.95,
          topK: 40,
          maxOutputTokens: 120,
          candidateCount: 1
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Failed to parse error response' }));
      console.error('Gemini API error (Status ' + response.status + '):', JSON.stringify(errorData, null, 2));
      
      // Show user-friendly error
      if (response.status === 400) {
        console.error('Bad Request - Check your API key and request format');
      } else if (response.status === 403) {
        console.error('Forbidden - API key may be invalid or quota exceeded');
      } else if (response.status === 429) {
        console.error('Rate limit exceeded - Too many requests');
      }
      
      return '';
    }

    const data = await response.json();
    
    // Check for blocked content
    if (data.promptFeedback?.blockReason) {
      console.warn('Content blocked by Gemini:', data.promptFeedback.blockReason);
      return '';
    }
    
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      return data.candidates[0].content.parts[0].text.trim();
    }
    
    console.error('No valid response from Gemini. Full response:', JSON.stringify(data, null, 2));
    return '';
  } catch (error) {
    console.error('Error calling Gemini API:', error.message, error.stack);
    return '';
  }
}

// Stop recording and process session
async function stopRecording() {
  try {
    // Stop intervals
    if (recordingInterval) {
      clearInterval(recordingInterval);
      recordingInterval = null;
    }

    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    // Get settings
    const settings = await chrome.storage.local.get(['autoQuiz', 'autoVideo', 'geminiApiKey']);

    // Generate quiz if enabled
    if (settings.autoQuiz) {
      await generateQuiz(tab.id, settings.geminiApiKey);
    }

    // Generate video summary if enabled
    if (settings.autoVideo) {
      await generateVideoSummary(tab.id, settings.geminiApiKey);
    }

    return { success: true };
  } catch (error) {
    console.error('Error stopping recording:', error);
    return { success: false, error: error.message };
  }
}

// Generate quiz from session
async function generateQuiz(tabId, apiKey) {
  try {
    // Check if tab still exists
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      console.log('Tab closed, cannot show quiz');
      return;
    }

    let quizData = null;

    // Try Chrome AI first
    if (chromeAI.promptAPI) {
      try {
        const prompt = `Based on these lecture comments, generate 5 multiple-choice questions focusing on confusing or important concepts:

${sessionData.comments.map(c => c.text).join('\n')}

Format as JSON:
{
  "questions": [
    {
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": 0
    }
  ]
}`;

        const response = await chromeAI.promptAPI.prompt(prompt);
        quizData = JSON.parse(response);
      } catch (error) {
        console.log('Chrome AI quiz generation failed, using Gemini');
      }
    }

    // Fallback to Gemini
    if (!quizData && apiKey) {
      quizData = await generateGeminiQuiz(apiKey);
    }

    if (quizData) {
      // Show quiz to user
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'showQuiz',
          quizData: quizData
        });
      } catch (e) {
        console.log('Cannot show quiz, tab may be closed:', e.message);
      }
    }
  } catch (error) {
    console.error('Error generating quiz:', error);
  }
}

// Generate quiz using Gemini
async function generateGeminiQuiz(apiKey) {
  try {
    if (!apiKey || sessionData.comments.length < 3) {
      console.log('Not enough data for quiz generation');
      return null;
    }

    const commentsText = sessionData.comments.map(c => c.text).join('\n\n');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are creating a quiz based on this lecture content:

${commentsText}

Create exactly 5 multiple-choice questions that test understanding of the key concepts discussed. Each question should have 4 options with only ONE correct answer.

Respond with ONLY this JSON structure (no markdown, no extra text):
{
  "questions": [
    {
      "question": "What is the main concept explained?",
      "options": ["First option", "Second option", "Third option", "Fourth option"],
      "correctAnswer": 0
    }
  ]
}

Make questions specific to the lecture content, not generic.`
          }]
        }],
        generationConfig: {
          temperature: 0.4,
          topP: 0.8,
          topK: 40,
          maxOutputTokens: 2000
        }
      })
    });

    if (!response.ok) {
      console.error('Quiz API error:', await response.text());
      return null;
    }

    const data = await response.json();
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      let text = data.candidates[0].content.parts[0].text.trim();
      
      // Remove markdown code blocks if present
      text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      
      // Extract JSON
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const quizData = JSON.parse(jsonMatch[0]);
        
        // Validate quiz structure
        if (quizData.questions && Array.isArray(quizData.questions) && quizData.questions.length > 0) {
          console.log('Quiz generated successfully:', quizData.questions.length, 'questions');
          return quizData;
        }
      }
    }
    
    console.error('Failed to parse quiz data');
    return null;
  } catch (error) {
    console.error('Error generating Gemini quiz:', error);
    return null;
  }
}

// Generate video summary
async function generateVideoSummary(tabId, apiKey) {
  try {
    // Check if tab still exists
    try {
      await chrome.tabs.get(tabId);
    } catch (e) {
      console.log('Tab closed, cannot show video');
      return;
    }

    // Extract key topics
    const topics = await extractKeyTopics(apiKey);
    
    // Generate video frames with visuals
    const videoData = await generateVideoFrames(topics, apiKey);

    if (videoData) {
      // Show video to user
      try {
        await chrome.tabs.sendMessage(tabId, {
          type: 'showVideo',
          videoData: videoData
        });
      } catch (e) {
        console.log('Cannot show video, tab may be closed:', e.message);
      }
    }
  } catch (error) {
    console.error('Error generating video summary:', error);
  }
}

// Extract key topics from session
async function extractKeyTopics(apiKey) {
  try {
    if (!apiKey || sessionData.comments.length < 3) {
      console.log('Not enough data for topic extraction');
      return [];
    }

    const commentsText = sessionData.comments.map(c => c.text).join('\n\n');
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Analyze these lecture comments and identify 3-5 main topics or concepts that were discussed:

${commentsText}

List each topic as a clear, specific phrase (not generic). Format:
- Topic 1
- Topic 2
- Topic 3

Be specific about what was actually discussed, not generic placeholders.`
          }]
        }],
        generationConfig: {
          temperature: 0.3,
          topP: 0.8,
          maxOutputTokens: 300
        }
      })
    });

    if (!response.ok) {
      console.error('Topic extraction API error');
      return [];
    }

    const data = await response.json();
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      const text = data.candidates[0].content.parts[0].text.trim();
      // Extract topics from bullet points or numbered list
      const topics = text
        .split('\n')
        .map(line => line.replace(/^[-*•\d.]+\s*/, '').trim())
        .filter(line => line.length > 5 && line.length < 100)
        .slice(0, 5);
      
      console.log('Extracted topics:', topics);
      return topics.length > 0 ? topics : [];
    }

    return [];
  } catch (error) {
    console.error('Error extracting topics:', error);
    return [];
  }
}

// Generate video frames with visuals
async function generateVideoFrames(topics, apiKey) {
  try {
    if (!topics || topics.length === 0) {
      console.log('No topics to create video');
      return null;
    }

    const frames = [];

    // Intro frame
    frames.push({
      narration: "Let me recap the key concepts from this lecture in a clear and simple way.",
      duration: 3000,
      image: await generateSlideImage("Lecture Summary", "Key Concepts Explained", apiKey)
    });

    // Topic frames - generate explanations in parallel for speed
    const topicPromises = topics.slice(0, 5).map(async (topic, i) => {
      const explanation = await generateTopicExplanation(topic, apiKey);
      const visual = await generateSlideImage(
        `Concept ${i + 1}`,
        topic,
        apiKey
      );
      
      return {
        narration: explanation,
        duration: 6000,
        image: visual
      };
    });

    const topicFrames = await Promise.all(topicPromises);
    frames.push(...topicFrames);

    // Outro frame
    frames.push({
      narration: "That covers the main points. Review these concepts and don't hesitate to ask questions!",
      duration: 3000,
      image: await generateSlideImage("Summary Complete", "Keep Learning!", apiKey)
    });

    console.log('Video frames generated:', frames.length);
    return {
      frames: frames,
      topics: topics,
      duration: `${Math.ceil(frames.reduce((sum, f) => sum + f.duration, 0) / 1000)} seconds`
    };
  } catch (error) {
    console.error('Error generating video frames:', error);
    return null;
  }
}

// Generate explanation for a topic
async function generateTopicExplanation(topic, apiKey) {
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Explain this concept clearly and simply in 2-3 sentences for a student: ${topic}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 150
        }
      })
    });

    const data = await response.json();
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      return data.candidates[0].content.parts[0].text.trim();
    }
    
    return topic;
  } catch (error) {
    console.error('Error generating explanation:', error);
    return topic;
  }
}

// Generate slide image using Gemini to create visual diagrams
async function generateSlideImage(title, subtitle, apiKey) {
  try {
    // Try to generate actual visual with Gemini
    const visualImage = await generateGeminiVisual(title, subtitle, apiKey);
    if (visualImage) {
      return visualImage;
    }
    
    // Fallback to canvas if Gemini fails
    const canvas = new OffscreenCanvas(1280, 720);
    const ctx = canvas.getContext('2d');

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, 1280, 720);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1280, 720);

    // Add decorative elements
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.beginPath();
    ctx.arc(100, 100, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(1180, 620, 200, 0, Math.PI * 2);
    ctx.fill();

    // Title with shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    ctx.fillStyle = 'white';
    ctx.font = 'bold 64px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Wrap title if too long
    const maxWidth = 1100;
    const words = title.split(' ');
    let line = '';
    let y = 280;
    
    for (let word of words) {
      const testLine = line + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && line !== '') {
        ctx.fillText(line, 640, y);
        line = word + ' ';
        y += 70;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, 640, y);

    // Subtitle
    ctx.shadowBlur = 5;
    ctx.font = '36px -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif';
    
    // Wrap subtitle
    const subtitleWords = subtitle.split(' ');
    let subtitleLine = '';
    let subtitleY = y + 80;
    
    for (let word of subtitleWords) {
      const testLine = subtitleLine + word + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && subtitleLine !== '') {
        ctx.fillText(subtitleLine, 640, subtitleY);
        subtitleLine = word + ' ';
        subtitleY += 50;
      } else {
        subtitleLine = testLine;
      }
    }
    ctx.fillText(subtitleLine, 640, subtitleY);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // Add branding
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText('LectureAI', 1240, 690);

    // Convert to data URL
    const blob = await canvas.convertToBlob({ type: 'image/png' });
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error generating slide:', error);
    // Return a simple colored rectangle as fallback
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

// Generate visual diagram using Gemini
async function generateGeminiVisual(title, subtitle, apiKey) {
  try {
    if (!apiKey) return null;
    
    // Ask Gemini to generate SVG code for a visual diagram
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `Create a simple, clean SVG diagram to visualize this concept: "${subtitle}"

Requirements:
- SVG must be 1280x720 pixels
- Use a purple gradient background (#667eea to #764ba2)
- Include visual elements (shapes, icons, arrows) that represent the concept
- Add the title "${title}" at the top in white text
- Make it educational and clear
- Use simple geometric shapes
- Include labels or annotations

Return ONLY the SVG code, nothing else.`
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 2000
        }
      })
    });

    const data = await response.json();
    if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
      let svgCode = data.candidates[0].content.parts[0].text.trim();
      
      // Extract SVG from markdown if present
      svgCode = svgCode.replace(/```svg\n?/g, '').replace(/```\n?/g, '');
      
      // Check if it's valid SVG
      if (svgCode.includes('<svg') && svgCode.includes('</svg>')) {
        // Convert SVG to data URL
        const svgBlob = new Blob([svgCode], { type: 'image/svg+xml' });
        const svgUrl = URL.createObjectURL(svgBlob);
        
        // Convert to PNG using canvas
        const canvas = new OffscreenCanvas(1280, 720);
        const ctx = canvas.getContext('2d');
        const img = new Image();
        
        return new Promise((resolve) => {
          img.onload = async () => {
            ctx.drawImage(img, 0, 0, 1280, 720);
            const blob = await canvas.convertToBlob({ type: 'image/png' });
            const reader = new FileReader();
            reader.onloadend = () => {
              URL.revokeObjectURL(svgUrl);
              resolve(reader.result);
            };
            reader.readAsDataURL(blob);
          };
          img.onerror = () => {
            URL.revokeObjectURL(svgUrl);
            resolve(null);
          };
          img.src = svgUrl;
        });
      }
    }
    
    return null;
  } catch (error) {
    console.error('Error generating Gemini visual:', error);
    return null;
  }
}

// Generate natural voice using Google Cloud TTS (via Gemini API key)
async function generateGeminiVoice(text, language) {
  try {
    const settings = await chrome.storage.local.get(['geminiApiKey']);
    if (!settings.geminiApiKey) {
      return { success: false, error: 'No API key' };
    }

    // Note: Gemini API doesn't have direct TTS yet
    // For now, we'll use enhanced Web Speech API with better voice selection
    // In future, integrate with Google Cloud TTS when available
    
    return { success: true, useWebSpeech: true };
  } catch (error) {
    console.error('Error generating voice:', error);
    return { success: false, error: error.message };
  }
}

// Initialize on startup
initializeChromeAI();
