# Gemini API Error Troubleshooting 🔍

## How to See What's Wrong

### Step 1: Open Background Console
1. Go to `chrome://extensions/`
2. Find "LectureAI - Smart Study Assistant"
3. Click "service worker" (or "background page")
4. A console window will open

### Step 2: Start Recording
1. Go to a YouTube video
2. Click LectureAI icon
3. Click "Start Recording"
4. Watch the console for errors

### Step 3: Read the Error
The console will now show detailed error information instead of just "[object Object]"

---

## Common Gemini API Errors

### Error 1: Status 400 (Bad Request)

**Console shows:**
```
Gemini API error (Status 400): {
  "error": {
    "code": 400,
    "message": "API key not valid...",
    "status": "INVALID_ARGUMENT"
  }
}
```

**Meaning:** Your API key format is wrong or the request is malformed

**Solutions:**
1. **Check API Key Format**
   - Should be a long string like: `AIzaSyC...`
   - No spaces before/after
   - Copy directly from Google AI Studio

2. **Get New API Key**
   - Go to: https://aistudio.google.com/app/apikey
   - Click "Create API Key"
   - Copy the entire key
   - Paste in extension settings

3. **Verify Key in Console**
   ```javascript
   chrome.storage.local.get(['geminiApiKey'], (data) => {
     console.log('API Key length:', data.geminiApiKey?.length);
     console.log('First 10 chars:', data.geminiApiKey?.substring(0, 10));
   });
   ```
   Should show length ~39 and start with "AIzaSy"

---

### Error 2: Status 403 (Forbidden)

**Console shows:**
```
Gemini API error (Status 403): {
  "error": {
    "code": 403,
    "message": "API key expired or quota exceeded",
    "status": "PERMISSION_DENIED"
  }
}
```

**Meaning:** API key is invalid, expired, or you've exceeded quota

**Solutions:**
1. **Check API Key is Active**
   - Go to: https://aistudio.google.com/app/apikey
   - Make sure key is listed and not deleted
   - If deleted, create a new one

2. **Check Quota**
   - Free tier: 1,500 requests per day
   - Each comment = 1 request
   - If exceeded, wait 24 hours or upgrade

3. **Verify API is Enabled**
   - Go to: https://console.cloud.google.com/
   - Check "Generative Language API" is enabled
   - If not, enable it

4. **Try New API Key**
   - Sometimes keys get corrupted
   - Create a fresh key
   - Delete old key
   - Use new key in extension

---

### Error 3: Status 429 (Rate Limit)

**Console shows:**
```
Gemini API error (Status 429): {
  "error": {
    "code": 429,
    "message": "Resource exhausted",
    "status": "RESOURCE_EXHAUSTED"
  }
}
```

**Meaning:** Too many requests too quickly

**Solutions:**
1. **Wait a Few Minutes**
   - Free tier has rate limits
   - Wait 1-2 minutes
   - Try again

2. **Reduce Commentary Frequency**
   - Currently: Every 10 seconds
   - Can increase to 15-20 seconds
   - Edit `background.js` line 206:
     ```javascript
     }, 15000); // Change from 10000 to 15000
     ```

3. **Use Shorter Sessions**
   - Record for 5-10 minutes max
   - Stop and restart if needed

---

### Error 4: Content Blocked

**Console shows:**
```
Content blocked by Gemini: SAFETY
```

**Meaning:** Gemini blocked the content due to safety filters

**Solutions:**
1. **Check Content Type**
   - Avoid controversial topics
   - Use educational content
   - Try different video/page

2. **This is Normal**
   - Gemini has safety filters
   - Some content gets blocked
   - Extension will skip and continue

---

### Error 5: No Valid Response

**Console shows:**
```
No valid response from Gemini. Full response: {
  "candidates": []
}
```

**Meaning:** Gemini returned empty response

**Possible Causes:**
1. **No Screenshot**
   - Page might not be capturing properly
   - Check if page allows screenshots

2. **Content Too Simple**
   - Blank page or minimal content
   - Gemini has nothing to comment on

3. **API Issue**
   - Temporary Gemini outage
   - Try again in a few minutes

**Solutions:**
1. Make sure page has visible content
2. Try a different page with more content
3. Check internet connection
4. Wait and retry

---

### Error 6: No API Key

**Console shows:**
```
No API key configured
```

**UI shows:**
```
⚠️ No API key configured. Please add your Gemini API key in the extension settings.
```

**Solution:**
1. Click extension icon
2. Paste API key in "Gemini API Key" field
3. Key auto-saves
4. Try recording again

---

## How to Test Your API Key

### Test 1: Check If Key Exists
```javascript
// In console (F12)
chrome.storage.local.get(['geminiApiKey'], (data) => {
  if (data.geminiApiKey) {
    console.log('✅ API key is set');
    console.log('Length:', data.geminiApiKey.length);
  } else {
    console.log('❌ No API key found');
  }
});
```

### Test 2: Test API Key Directly
```javascript
// In console - replace YOUR_API_KEY
fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=YOUR_API_KEY', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contents: [{
      parts: [{ text: 'Say hello' }]
    }]
  })
})
.then(r => r.json())
.then(d => console.log('✅ API works:', d))
.catch(e => console.log('❌ API error:', e));
```

If this works, your key is valid!

---

## Diagnostic Checklist

### Before Recording
- [ ] API key is entered in settings
- [ ] API key is valid (test with script above)
- [ ] Internet connection is working
- [ ] On a regular website (not chrome://)
- [ ] Page has visible content

### During Recording
- [ ] Background console is open
- [ ] Watching for errors
- [ ] Comments appear every 10 seconds
- [ ] No red errors in console

### If Errors Appear
- [ ] Read the full error message
- [ ] Check status code (400, 403, 429)
- [ ] Follow solutions for that error
- [ ] Test API key separately
- [ ] Try different page/video

---

## Quick Fixes

### Fix 1: Reset Everything
```javascript
// Clear all data and start fresh
chrome.storage.local.clear(() => {
  console.log('✅ All data cleared');
  // Now re-enter API key
});
```

### Fix 2: Test with Simple Request
1. Open: https://www.youtube.com/watch?v=aircAruvnKk
2. Start recording
3. Should get comments about neural networks
4. If works here, your setup is fine

### Fix 3: Check Network
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: `generativelanguage.googleapis.com`
4. Start recording
5. Watch for requests
6. Click request to see details
7. Check Response tab for error

---

## Understanding the Logs

### Good Logs (Working)
```
✅ Screen capture initialized - using screenshot method
✅ (No errors, just comments being generated)
```

### Warning Logs (OK)
```
ℹ️ Chrome AI not available, falling back to Gemini
ℹ️ No screenshot available, skipping commentary
ℹ️ Content blocked by Gemini: SAFETY
```

### Error Logs (Need Fixing)
```
❌ Gemini API error (Status 400): ...
❌ Gemini API error (Status 403): ...
❌ No API key configured
❌ Error calling Gemini API: ...
```

---

## Getting Help

### Information to Provide
If you need help, provide:
1. **Full error message** from background console
2. **Status code** (400, 403, 429, etc.)
3. **What page** you were trying to record
4. **API key status** (is it set? valid?)
5. **Screenshot** of error if possible

### Where to Check
1. **Background Console**: chrome://extensions/ → service worker
2. **Page Console**: F12 on the page
3. **Network Tab**: F12 → Network → Filter API calls

---

## Summary

### Most Common Issues

**1. Invalid API Key (403)**
- Get new key from https://aistudio.google.com/app/apikey
- Copy entire key carefully
- Paste in extension settings

**2. No API Key**
- Extension shows warning
- Add key in settings
- Recording stops automatically

**3. Rate Limited (429)**
- Wait a few minutes
- Reduce recording frequency
- Use shorter sessions

**4. Bad Request (400)**
- Check API key format
- Verify key is correct
- Try new key

---

**Now reload the extension and check the background console to see the actual error details!** 🔍
