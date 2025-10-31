# LectureAI Setup Guide 🚀

## Quick Start (5 minutes)

### Step 1: Get Your Gemini API Key (Free)

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key (starts with `AIza...`)

**Important**: Keep this key private! Don't share it publicly.

### Step 2: Install the Extension

1. Open Google Chrome
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode" using the toggle in the top-right corner
4. Click "Load unpacked" button
5. Select the `extension3` folder
6. You should see "LectureAI - Smart Study Assistant" appear in your extensions

### Step 3: Configure Settings

1. Click the LectureAI extension icon in your Chrome toolbar
2. Paste your Gemini API key in the "Gemini API Key" field
3. Configure your preferences:
   - ✅ **Enable Voice Commentary**: Turn on if you want AI to speak comments
   - 🌍 **Voice Language**: Choose your preferred language
   - 📝 **Generate Quiz After Session**: Auto-create quizzes (recommended)
   - 🎥 **Generate Summary Video**: Auto-create recap videos (recommended)

### Step 4: Test It Out

1. Open any webpage or video (YouTube works great for testing)
2. Click the LectureAI icon
3. Click "Start Recording"
4. Grant permissions when prompted:
   - ✅ Screen sharing
   - ✅ Microphone access
5. You'll see a floating comment box appear at the bottom
6. The AI will start commenting every 10 seconds
7. Click "Stop Session" when done

## Detailed Setup

### System Requirements

- **Browser**: Google Chrome (latest version recommended)
- **OS**: Windows, macOS, or Linux
- **Internet**: Required for AI processing
- **Microphone**: Optional but recommended
- **RAM**: 4GB minimum, 8GB recommended

### Permissions Explained

The extension needs these permissions:

- **activeTab**: To capture the current tab's screen
- **storage**: To save your settings and session data locally
- **tabCapture**: To record screen and audio
- **desktopCapture**: Alternative screen capture method
- **scripting**: To inject the floating comment box
- **offscreen**: For audio processing

### Chrome AI APIs (Optional Enhancement)

Chrome's built-in AI APIs are experimental. To enable them:

1. Use Chrome Canary or Dev channel
2. Go to `chrome://flags`
3. Search for and enable:
   - `#optimization-guide-on-device-model`
   - `#prompt-api-for-gemini-nano`
   - `#summarization-api-for-gemini-nano`
   - `#translation-api`
4. Restart Chrome
5. The extension will automatically use these when available

**Note**: If Chrome AI isn't available, the extension falls back to Gemini API (which works great!)

## Usage Tips

### Getting the Best Commentary

1. **Clear Audio**: Use a good microphone or ensure system audio is clear
2. **Readable Content**: Make sure text on screen is large enough
3. **Stable Connection**: AI processing requires internet
4. **Give It Time**: First comment appears after ~10 seconds

### Managing the Comment Box

- **Move It**: Click and drag the purple header bar
- **Minimize**: Click the "−" button to collapse
- **Hide**: Click the "×" button to hide (won't stop recording)
- **Scroll**: Comments auto-scroll, but you can scroll manually

### Voice Commentary

When enabled, the AI will speak comments out loud:

- Uses natural male voice by default
- Supports 10+ languages
- Adjusts to your selected language
- Can run simultaneously with text comments

### Quiz Feature

After stopping a session:

1. Quiz appears automatically (if enabled)
2. 4-5 multiple-choice questions
3. Based on key concepts from the lecture
4. Click options to select answers
5. Click "Submit Answers" to see results
6. Green = correct, Red = incorrect

### Video Summary

After stopping a session:

1. Video generates automatically (if enabled)
2. Takes 30-60 seconds to create
3. 2-3 minute recap with visuals
4. AI narration explains key concepts
5. Can replay as many times as needed

## Troubleshooting

### "Failed to start recording"

**Solution**:
- Check that you granted screen/mic permissions
- Try refreshing the page
- Reload the extension
- Restart Chrome

### "No comments appearing"

**Solution**:
- Verify API key is correct (check for typos)
- Ensure you have internet connection
- Check Chrome DevTools console for errors
- Try stopping and starting again

### "Voice not working"

**Solution**:
- Enable voice in settings
- Check system audio isn't muted
- Try a different language
- Restart the browser

### "Quiz/Video not generating"

**Solution**:
- Make sure features are enabled in settings
- Record for at least 1-2 minutes
- Wait 30-60 seconds after stopping
- Check API key is valid

### "Extension icon not showing"

**Solution**:
- Pin the extension: Click puzzle icon → Find LectureAI → Click pin
- Check extension is enabled at `chrome://extensions/`
- Reload the extension

### "API quota exceeded"

**Solution**:
- Gemini free tier: 1,500 requests/day
- Wait 24 hours for reset
- Or upgrade to paid tier (optional)

## Privacy & Security

### What Data is Collected?

- **None!** Everything stays on your device
- Session data stored locally in Chrome
- Only API calls go to Gemini (encrypted)

### What's Sent to Gemini?

- Screenshots of your screen (for analysis)
- Extracted text from screen
- Audio transcriptions
- Previous comments (for context)

### How to Clear Data?

1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click "Details"
4. Scroll to "Site data"
5. Click "Remove"

Or just uninstall the extension.

## Advanced Configuration

### Custom Commentary Style

Edit `background.js` line 45 to customize the AI's personality:

```javascript
systemPrompt: `You are a [YOUR STYLE] lecture assistant...`
```

Examples:
- "funny and casual"
- "formal and academic"
- "encouraging and supportive"

### Adjust Commentary Frequency

Edit `background.js` line 136 to change timing:

```javascript
}, 10000); // Change 10000 to desired milliseconds
```

- 5000 = Every 5 seconds (more frequent)
- 15000 = Every 15 seconds (less frequent)
- 30000 = Every 30 seconds (minimal)

### Modify Quiz Length

Edit `background.js` line 328 to change question count:

```javascript
generate 5 multiple-choice questions
// Change "5" to desired number (3-10 recommended)
```

## Best Practices

### For Students

1. **Start Early**: Begin recording at the start of lecture
2. **Review Comments**: Read comments during breaks
3. **Ask Questions**: Use suggested questions in class
4. **Take Quiz**: Test yourself after each session
5. **Watch Video**: Review summary before exams

### For Professors (if using to improve teaching)

1. **Review Comments**: See where students might be confused
2. **Identify Gaps**: Find topics that need clearer explanation
3. **Improve Slides**: Use feedback to enhance visuals
4. **Adjust Pace**: Notice if going too fast/slow

### For Study Groups

1. **Share Sessions**: Export and share with group
2. **Compare Notes**: Discuss AI's observations
3. **Quiz Together**: Use quizzes for group review
4. **Video Reviews**: Watch summaries as a team

## API Costs & Limits

### Gemini 2.5 Pro Free Tier

- **Requests**: 1,500 per day
- **Tokens**: 1 million per minute
- **Cost**: $0 (completely free)

### Typical Usage

- **1 hour lecture**: ~6 requests (one every 10 min)
- **Quiz generation**: 1 request
- **Video generation**: 3-5 requests
- **Total per session**: ~10-12 requests

**You can do ~150 lectures per day on free tier!**

### Upgrading (Optional)

If you need more:
- Gemini API Pro: $0.00025 per 1K characters
- Still very affordable (~$1 for 100 lectures)

## Support & Community

### Getting Help

1. Check this guide first
2. Review README.md for technical details
3. Check browser console for error messages
4. Verify all permissions are granted

### Reporting Issues

If you find a bug:
1. Note what you were doing
2. Check browser console (F12)
3. Copy any error messages
4. Note your Chrome version

### Feature Requests

Ideas for improvements? Consider:
- What problem does it solve?
- How would it work?
- Is it feasible client-side?

## Updates & Maintenance

### Updating the Extension

1. Download new version
2. Go to `chrome://extensions/`
3. Remove old version
4. Load new version
5. Settings are preserved

### Keeping API Key Secure

- Never commit to Git
- Don't share screenshots with key visible
- Regenerate if accidentally exposed
- Use environment variables in production

## FAQ

**Q: Does this work offline?**
A: No, it requires internet for AI processing.

**Q: Can I use it on mobile?**
A: Not yet - Chrome extensions are desktop-only.

**Q: Does it work with Zoom/Teams?**
A: Yes! Works with any content in Chrome.

**Q: How accurate is the AI?**
A: Very good, but not perfect. Always verify important info.

**Q: Can I export sessions?**
A: Currently no, but feature coming soon!

**Q: Is my data private?**
A: Yes! Everything stays local except API calls.

**Q: Can professors detect this?**
A: No, it's just a browser extension on your device.

**Q: Does it work in other browsers?**
A: Chrome only for now (uses Chrome-specific APIs).

**Q: Can I customize the UI?**
A: Yes! Edit `content.css` to change colors/layout.

**Q: How much data does it use?**
A: ~5-10 MB per hour (mostly API calls).

---

## Ready to Start! 🎉

You're all set! Open a lecture and click "Start Recording" to begin.

**Pro Tip**: Test with a YouTube educational video first to see how it works!

Happy learning! 📚✨
