# Installation Instructions 🔧

## Step-by-Step Installation

### 1. Download/Clone the Extension

If you have the files:
- Ensure all files are in the `extension3` folder
- Keep the folder structure intact

### 2. Open Chrome Extensions Page

**Method 1**: Type in address bar
```
chrome://extensions/
```

**Method 2**: Menu navigation
```
Chrome Menu (⋮) → Extensions → Manage Extensions
```

### 3. Enable Developer Mode

Look for the toggle switch in the **top-right corner** that says "Developer mode" and turn it **ON**.

### 4. Load the Extension

1. Click the **"Load unpacked"** button (appears after enabling Developer mode)
2. Navigate to the `extension3` folder
3. Select the folder and click **"Select Folder"** or **"Open"**

### 5. Verify Installation

You should see:
- ✅ Extension card with "LectureAI - Smart Study Assistant"
- ✅ Version 1.0.0
- ✅ Purple gradient icon
- ✅ "Errors" button (should show 0 errors)

### 6. Pin the Extension (Recommended)

1. Click the **puzzle piece icon** (🧩) in Chrome toolbar
2. Find "LectureAI - Smart Study Assistant"
3. Click the **pin icon** to keep it visible

### 7. Get Your API Key

1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with Google account
3. Click **"Create API Key"**
4. Copy the key (starts with `AIza...`)

### 8. Configure the Extension

1. Click the **LectureAI icon** in your toolbar
2. Paste your API key in the **"Gemini API Key"** field
3. The key will be saved automatically
4. Configure other settings as desired

### 9. Test the Extension

1. Open any webpage (try a YouTube educational video)
2. Click the LectureAI icon
3. Click **"Start Recording"**
4. Grant permissions when prompted
5. Watch for the floating comment box to appear

---

## Troubleshooting Installation

### Extension Not Loading?

**Check these:**
- ✅ Developer mode is enabled
- ✅ You selected the correct folder (should contain `manifest.json`)
- ✅ All files are present (check PROJECT_SUMMARY.md for file list)
- ✅ No syntax errors in JSON files

**Fix:**
```
1. Go to chrome://extensions/
2. Find LectureAI
3. Click "Remove"
4. Reload the page
5. Try loading again
```

### "Manifest file is missing or unreadable"?

**Cause**: Wrong folder selected or corrupted file

**Fix:**
```
1. Verify manifest.json exists in the folder
2. Open manifest.json in a text editor
3. Check it's valid JSON (no syntax errors)
4. Re-download if corrupted
```

### "Manifest version 2 is deprecated"?

**Cause**: Old Chrome version

**Fix:**
```
1. Update Chrome to latest version
2. Chrome 88+ required for Manifest V3
```

### Icons Not Showing?

**Cause**: Icon files missing

**Fix:**
```
1. Check icons/ folder exists
2. Verify icon16.png, icon48.png, icon128.png are present
3. Run: node create-icons.js (to regenerate)
```

### Extension Crashes on Load?

**Check Console:**
```
1. Go to chrome://extensions/
2. Find LectureAI
3. Click "Errors" button
4. Read error messages
5. Fix syntax errors if any
```

---

## Permissions Explained

When you first use the extension, Chrome will ask for permissions:

### Screen Sharing
- **Why**: To capture what's shown in lectures
- **When**: When you click "Start Recording"
- **Required**: Yes

### Microphone Access
- **Why**: To hear what's being said
- **When**: When you click "Start Recording"
- **Required**: Yes (for audio analysis)

### Storage
- **Why**: To save settings and session data
- **When**: Automatically granted
- **Required**: Yes

---

## Updating the Extension

### Manual Update

1. Download new version
2. Go to `chrome://extensions/`
3. Find LectureAI
4. Click **"Remove"**
5. Load new version using "Load unpacked"
6. Your settings will be preserved

### Reload After Code Changes

If you modify the code:

1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click the **refresh icon** (🔄)
4. Changes will take effect immediately

---

## Uninstallation

### Remove Extension

1. Go to `chrome://extensions/`
2. Find LectureAI
3. Click **"Remove"**
4. Confirm removal

### Clear All Data

Extension data is automatically removed when you uninstall. To manually clear:

1. Before uninstalling, go to extension popup
2. Right-click → Inspect
3. Go to Application tab
4. Clear Storage → Clear site data

---

## System Requirements

### Minimum Requirements
- **Browser**: Chrome 88+
- **OS**: Windows 7+, macOS 10.12+, Linux
- **RAM**: 4GB
- **Internet**: Required for AI processing
- **Disk Space**: 100MB free

### Recommended
- **Browser**: Chrome 120+ (latest)
- **OS**: Windows 10+, macOS 12+
- **RAM**: 8GB+
- **Internet**: Broadband (5+ Mbps)
- **Disk Space**: 500MB free

---

## Chrome Versions

### Supported
- ✅ Chrome Stable (latest)
- ✅ Chrome Beta
- ✅ Chrome Dev
- ✅ Chrome Canary

### Experimental Features
For Chrome AI APIs (optional):
- Use Chrome Canary or Dev
- Enable flags at `chrome://flags`

---

## File Integrity Check

Verify all files are present:

```
extension3/
├── manifest.json          ✓
├── popup.html             ✓
├── popup.css              ✓
├── popup.js               ✓
├── content.js             ✓
├── content.css            ✓
├── background.js          ✓
├── offscreen.html         ✓
├── offscreen.js           ✓
├── icons/
│   ├── icon16.png        ✓
│   ├── icon48.png        ✓
│   └── icon128.png       ✓
├── README.md              ✓
├── SETUP_GUIDE.md         ✓
├── QUICK_REFERENCE.md     ✓
└── PROJECT_SUMMARY.md     ✓
```

**Total**: 17 files required

---

## Post-Installation Checklist

- [ ] Extension appears in `chrome://extensions/`
- [ ] No errors shown
- [ ] Icon is pinned to toolbar
- [ ] API key is entered and saved
- [ ] Settings are configured
- [ ] Test recording works
- [ ] Permissions granted
- [ ] Comment box appears
- [ ] Comments generate successfully
- [ ] Voice works (if enabled)

---

## Getting Help

### Installation Issues
1. Check this guide first
2. Verify system requirements
3. Check Chrome console for errors
4. Try reinstalling

### Runtime Issues
1. See SETUP_GUIDE.md
2. See QUICK_REFERENCE.md
3. Check browser console (F12)

---

## Success! 🎉

If you see the LectureAI icon in your toolbar and can open the popup, you're all set!

**Next Steps:**
1. Read QUICK_REFERENCE.md for usage tips
2. Test with a YouTube video
3. Start using in real lectures

**Happy Learning!** 📚✨
