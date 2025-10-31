# LectureAI - Troubleshooting Guide 🔍

## Quick Fixes for Common Issues

---

## 🎤 Voice Quality Issues

### Problem: Voice sounds robotic/unnatural

**Solution 1: Check Voice Settings**
1. Open extension popup
2. Enable "Voice Commentary"
3. Try different languages:
   - English (US) - Usually best quality
   - English (UK) - Alternative
   - Try your native language

**Solution 2: Check Available Voices**
1. Press F12 to open console
2. Paste this code:
```javascript
speechSynthesis.getVoices().forEach(v => console.log(v.name, '-', v.lang));
```
3. Look for voices with "Male" or "Google" in the name
4. These are usually the best quality

**Solution 3: System Settings**
- **Windows**: Settings → Time & Language → Speech → Manage voices
- **Mac**: System Preferences → Accessibility → Speech
- Download additional voices if available

**Best Voices by Platform**:
- **Windows**: Microsoft David, Microsoft Mark
- **Mac**: Alex, Daniel
- **Chrome**: Google US English Male

---

## 💬 Commentary Not Working

### Problem: No comments appearing

**Step 1: Verify API Key**
```javascript
// Open console (F12) and run:
chrome.storage.local.get(['geminiApiKey'], (data) => {
  console.log('API Key:', data.geminiApiKey ? 'SET ✓' : 'NOT SET ✗');
});
```

**Step 2: Check Internet Connection**
- Open Network tab in DevTools (F12)
- Look for requests to `generativelanguage.googleapis.com`
- If red (failed), check your internet

**Step 3: Verify API Key is Valid**
1. Go to https://aistudio.google.com/app/apikey
2. Check if your key is active
3. Try regenerating a new key
4. Copy and paste carefully (no spaces)

**Step 4: Check Console for Errors**
Common errors:
- `"No API key provided"` → Enter API key in popup
- `"Gemini API error"` → Invalid key or quota exceeded
- `"Failed to fetch"` → Internet connection issue

**Step 5: Reload Extension**
1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click reload icon (🔄)
4. Try again

---

## 📝 Quiz Not Generating

### Problem: Quiz doesn't appear after stopping

**Requirement Check**:
- ✅ Recorded for at least 2-3 minutes
- ✅ Got at least 5-6 comments
- ✅ "Auto Quiz" is enabled in settings
- ✅ Valid API key

**Debug Steps**:

**1. Check Session Data**
```javascript
// In console:
chrome.storage.local.get(['currentSessionData'], (data) => {
  console.log('Comments:', data.currentSessionData?.comments?.length || 0);
});
```
If less than 3 comments, record longer.

**2. Check Console Logs**
Look for:
- ✅ "Quiz generated successfully: 5 questions"
- ❌ "Not enough data for quiz generation"
- ❌ "Quiz API error"

**3. Verify Quiz Setting**
```javascript
// In console:
chrome.storage.local.get(['autoQuiz'], (data) => {
  console.log('Auto Quiz:', data.autoQuiz ? 'ON ✓' : 'OFF ✗');
});
```

**4. Manual Trigger (if needed)**
If quiz should have appeared but didn't, try:
1. Stop recording
2. Wait 30 seconds
3. Check console for errors
4. Reload extension if needed

---

## 🎥 Video Issues

### Problem 1: Video shows "Key Concept 1, 2, 3"

**This is now FIXED!** If you still see this:

**1. Verify You Have Latest Version**
```javascript
// In console:
chrome.runtime.getManifest().version
// Should show "1.0.1" or higher
```

**2. Reload Extension**
1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click reload (🔄)
4. Try recording again

**3. Check Topic Extraction**
```javascript
// After stopping recording, check console for:
"Extracted topics: [...]"
// Should show real topics, not generic ones
```

**4. Ensure Good Content**
- Record lectures with clear topics
- Avoid silent videos
- Ensure screen shows text/content
- Record for at least 2-3 minutes

### Problem 2: No visuals in video

**This is now FIXED!** Slides should show:
- Purple gradient background
- Decorative circles
- Clear text with shadows
- Proper formatting

**If still not working**:
1. Check console for "Error generating slide"
2. Verify canvas is supported: `typeof OffscreenCanvas`
3. Try different browser (Chrome latest)

---

## 🔧 General Troubleshooting

### Extension Not Loading

**1. Check Developer Mode**
- Go to `chrome://extensions/`
- Toggle "Developer mode" ON (top right)

**2. Verify All Files Present**
```
extension3/
├── manifest.json ✓
├── background.js ✓
├── content.js ✓
├── content.css ✓
├── popup.html ✓
├── popup.css ✓
├── popup.js ✓
├── offscreen.html ✓
├── offscreen.js ✓
└── icons/ ✓
```

**3. Check for Errors**
- Go to `chrome://extensions/`
- Look for red "Errors" button
- Click to see details
- Fix any syntax errors

### Permissions Issues

**If browser asks for permissions repeatedly**:
1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click "Details"
4. Scroll to "Site access"
5. Select "On all sites"

### Performance Issues

**If extension is slow**:
1. Close other tabs
2. Check RAM usage (Task Manager)
3. Restart Chrome
4. Clear browser cache

---

## 🐛 Debug Mode

### Enable Detailed Logging

**1. Open Background Service Worker Console**
1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click "service worker" link
4. Console opens with detailed logs

**2. Monitor All Activity**
Watch for these logs:
- "Chrome AI APIs initialized successfully"
- "Screen capture started"
- "Quiz generated successfully: X questions"
- "Extracted topics: [...]"
- "Video frames generated: X"

**3. Check Network Requests**
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: `generativelanguage.googleapis.com`
4. Watch API calls in real-time
5. Check status codes (should be 200)

---

## 📊 Verify Everything is Working

### Complete Test Sequence

**1. Setup Check**
```javascript
// Run in console:
chrome.storage.local.get(['geminiApiKey', 'enableVoice', 'autoQuiz', 'autoVideo'], (data) => {
  console.log('API Key:', data.geminiApiKey ? 'SET ✓' : 'NOT SET ✗');
  console.log('Voice:', data.enableVoice ? 'ON ✓' : 'OFF ✗');
  console.log('Auto Quiz:', data.autoQuiz !== false ? 'ON ✓' : 'OFF ✗');
  console.log('Auto Video:', data.autoVideo !== false ? 'ON ✓' : 'OFF ✗');
});
```

**2. Recording Test**
1. Open YouTube educational video
2. Start recording
3. Wait 10 seconds
4. First comment should appear
5. Check console - no errors

**3. Voice Test**
1. Enable voice in settings
2. Start recording
3. Wait for comment
4. Should hear voice speaking
5. Voice should sound natural

**4. Quiz Test**
1. Record for 3 minutes
2. Get 6+ comments
3. Stop recording
4. Quiz modal appears
5. 5 questions with real content

**5. Video Test**
1. After quiz, video modal appears
2. Slides show with visuals
3. Topics are specific (not generic)
4. Voice narration plays
5. Smooth transitions

---

## 🆘 Still Not Working?

### Last Resort Steps

**1. Complete Reset**
```javascript
// Clear all data:
chrome.storage.local.clear(() => {
  console.log('All data cleared');
  location.reload();
});
```
Then re-enter API key and settings.

**2. Reinstall Extension**
1. Go to `chrome://extensions/`
2. Remove LectureAI
3. Restart Chrome
4. Load extension again
5. Enter API key

**3. Check Chrome Version**
```javascript
// In console:
navigator.userAgent
// Should include Chrome/120+ or higher
```
Update Chrome if needed.

**4. Try Different Content**
- Test with different YouTube videos
- Try educational content with clear topics
- Avoid silent videos
- Use videos with visible text/slides

**5. Check API Quota**
1. Go to https://aistudio.google.com/
2. Check your usage
3. Free tier: 1,500 requests/day
4. If exceeded, wait 24 hours or upgrade

---

## 📞 Getting Help

### Information to Provide

If you need help, provide:
1. Chrome version: `chrome://version/`
2. Extension version: Check manifest.json
3. Console errors: Copy from DevTools
4. What you were doing when it failed
5. Screenshots if relevant

### Check These First
- [ ] API key is valid and entered correctly
- [ ] Internet connection is working
- [ ] Extension is loaded and enabled
- [ ] Chrome is up to date
- [ ] Recorded for sufficient time (2-3 min)
- [ ] Console shows no errors

---

## ✅ Expected Behavior

### What Should Happen

**During Recording**:
- Comment box appears at bottom
- Comments every 10 seconds
- Voice speaks (if enabled)
- Timer counts up
- Comment count increases

**After Stopping**:
- Quiz appears (if enabled, enough data)
- 5 questions about lecture
- Video appears (if enabled)
- Real topics, not generic
- Beautiful slides with visuals

**Voice Quality**:
- Natural sounding
- Clear pronunciation
- Appropriate pace
- Male voice (usually)

**Quiz Quality**:
- Specific to lecture content
- 4 options per question
- One correct answer
- Relevant and challenging

**Video Quality**:
- Real topics extracted
- Professional slides
- Clear visuals
- Good narration
- Smooth playback

---

**If you've tried everything and it still doesn't work, check FIXES_APPLIED.md for technical details about what was fixed.**
