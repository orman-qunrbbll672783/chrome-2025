# LectureAI - Smart Study Assistant 🎓

A Chrome extension that provides real-time AI commentary during online lectures, helping students understand complex concepts better.

## Features ✨

- **Real-time AI Commentary**: Continuous intelligent commentary on lecture content
- **Visual Analysis**: Analyzes what's shown on screen
- **Audio Transcription**: Listens to what's being said
- **Smart Explanations**: Simplifies complex topics
- **Corrections**: Points out unclear or incorrect statements
- **Question Generation**: Suggests follow-up questions to ask
- **Auto Quiz**: Generates multiple-choice quizzes after sessions
- **Video Summary**: Creates 2-3 minute recap videos with visuals
- **Multilingual Voice**: Text-to-speech in multiple languages
- **Modern UI**: Beautiful, draggable floating comment box

## Technology Stack 🛠️

### Chrome Built-in AI APIs
- **Prompt API**: For reasoning and multimodal commentary
- **Summarizer API**: For recap and key points extraction
- **Writer API**: To refine text output
- **Translator API**: For multilingual support

### External APIs
- **Gemini 2.5 Pro**: For advanced reasoning, voice, and media generation (free tier)

## Installation 📦

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `extension3` folder
6. The extension is now installed!

## Setup 🔧

1. Click the LectureAI extension icon
2. Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
3. Paste your API key in the settings
4. Configure your preferences:
   - Enable/disable voice commentary
   - Choose voice language
   - Toggle auto quiz generation
   - Toggle auto video summary

## Usage 🚀

### Starting a Session

1. Open the lecture/meeting you want to analyze
2. Click the LectureAI extension icon
3. Click "Start Recording"
4. Grant screen and microphone permissions when prompted
5. The floating comment box will appear at the bottom of your screen

### During the Session

- AI will continuously analyze what's shown and said
- Comments appear in real-time in the floating box
- You can drag the comment box anywhere on screen
- Comments are color-coded:
  - 💡 **Blue**: Explanations
  - ⚠️ **Red**: Corrections
  - ❓ **Orange**: Suggested questions
  - 🤖 **Gray**: General commentary

### Ending a Session

1. Click "Stop Session" in the extension popup
2. If enabled, a quiz will automatically appear
3. If enabled, a video summary will be generated
4. Review the quiz and video at your own pace

## Features in Detail 📋

### Real-time Commentary
- Analyzes screen content every 10 seconds
- Provides contextual, helpful insights
- Natural, conversational tone
- Thinks out loud like a study buddy

### Quiz Generation
- 4-5 multiple-choice questions
- Focuses on confusing or important concepts
- Instant feedback on answers
- Score tracking

### Video Summary
- 2-3 minute recap video
- AI-generated slides and visuals
- Clear explanations of key concepts
- Natural voice narration
- Downloadable for later review

### Voice Commentary
- Male voice by default
- Multiple language support
- Natural-sounding speech
- Adjustable speed and pitch

## Privacy & Data 🔒

- **No backend servers**: Everything runs locally
- **No data collection**: Your sessions stay on your device
- **API calls**: Only to Gemini API (encrypted HTTPS)
- **Storage**: All data stored locally in Chrome storage
- **Permissions**: Only used for screen capture and audio

## Troubleshooting 🔧

### Extension not working?
- Make sure you've entered a valid Gemini API key
- Check that you granted screen and microphone permissions
- Try reloading the extension

### No commentary appearing?
- Verify your API key is correct
- Check browser console for errors
- Ensure you have internet connection

### Voice not working?
- Enable voice commentary in settings
- Check system audio settings
- Try a different language/voice

### Quiz/Video not generating?
- Make sure these features are enabled in settings
- Wait a few moments after stopping the session
- Check that you have enough session data

## Chrome AI APIs Availability 🧪

Chrome's built-in AI APIs are experimental and may not be available in all Chrome versions. The extension will automatically fall back to Gemini API if Chrome AI is unavailable.

To enable Chrome AI (if available):
1. Use Chrome Canary or Dev channel
2. Enable experimental features at `chrome://flags`
3. Look for "Prompt API", "Summarizer API", etc.

## API Costs 💰

- **Chrome AI APIs**: Free (when available)
- **Gemini 2.5 Pro**: Free tier includes:
  - 1,500 requests per day
  - 1 million tokens per minute
  - More than enough for typical usage

## Development 👨‍💻

### Project Structure
```
extension3/
├── manifest.json          # Extension configuration
├── popup.html            # Extension popup UI
├── popup.css             # Popup styles
├── popup.js              # Popup logic
├── content.js            # Content script (floating UI)
├── content.css           # Content script styles
├── background.js         # Service worker (AI logic)
├── offscreen.html        # Offscreen document
├── offscreen.js          # Audio processing
├── icons/                # Extension icons
└── README.md            # This file
```

### Key Components

- **popup.js**: Controls extension settings and session management
- **content.js**: Manages floating comment box and user interactions
- **background.js**: Handles AI processing, screen capture, and API calls
- **offscreen.js**: Processes audio streams

## Hackathon Compliance ✅

This extension was built for a hackathon with these requirements:

✅ Uses Chrome's built-in AI APIs (Prompt, Summarizer, Writer, Translator)
✅ Integrates Gemini 2.5 Pro for advanced features
✅ No paid APIs (Gemini free tier)
✅ Client-side only (no backend)
✅ Modern, student-friendly UI
✅ Real-time multimodal analysis
✅ Educational focus

## Future Enhancements 🚀

- [ ] Offline mode with local AI models
- [ ] Export session transcripts
- [ ] Collaborative note-taking
- [ ] Integration with note-taking apps
- [ ] Advanced analytics dashboard
- [ ] Custom AI personality settings
- [ ] Study group features

## License 📄

MIT License - Feel free to use and modify!

## Support 💬

For issues or questions:
- Check the troubleshooting section
- Review Chrome console for errors
- Verify API key and permissions

## Credits 🙏

Built with:
- Chrome Extension APIs
- Chrome Built-in AI APIs
- Google Gemini 2.5 Pro
- Web Speech API
- Canvas API

---

**Made with ❤️ for students who want to learn better**
