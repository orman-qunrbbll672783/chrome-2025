# LectureAI Quick Reference Card 📋

## 🚀 Quick Start (30 seconds)

1. Get API key: https://aistudio.google.com/app/apikey
2. Install extension: `chrome://extensions/` → Load unpacked
3. Enter API key in extension popup
4. Click "Start Recording" on any lecture
5. Done! AI comments appear automatically

---

## 🎯 Main Features

| Feature | Description | How to Use |
|---------|-------------|------------|
| **Real-time Commentary** | AI analyzes and comments continuously | Automatic every 10s |
| **Voice Output** | Spoken comments in your language | Enable in settings |
| **Auto Quiz** | Multiple-choice test after session | Automatic on stop |
| **Video Summary** | 2-3 min recap with visuals | Automatic on stop |
| **Draggable UI** | Move comment box anywhere | Click & drag header |

---

## 🎨 Comment Types

| Icon | Type | Color | Meaning |
|------|------|-------|---------|
| 💡 | Explanation | Blue | Simplified explanation |
| ⚠️ | Correction | Red | Error or unclear point |
| ❓ | Question | Orange | Suggested follow-up |
| 🤖 | General | Gray | Observation/note |

---

## ⌨️ Controls

### Extension Popup
- **Start Recording**: Begin AI analysis
- **Stop Session**: End and generate quiz/video
- **Settings**: Configure API key and preferences

### Floating Comment Box
- **Drag**: Click purple header and move
- **Minimize**: Click `−` button
- **Hide**: Click `×` button
- **Scroll**: Auto-scrolls, manual scroll available

---

## ⚙️ Settings

| Setting | Default | Purpose |
|---------|---------|---------|
| **Gemini API Key** | None | Required for AI |
| **Enable Voice** | Off | Spoken comments |
| **Voice Language** | English | Speech language |
| **Auto Quiz** | On | Generate quiz |
| **Auto Video** | On | Generate summary |

---

## 🔧 Troubleshooting

| Problem | Quick Fix |
|---------|-----------|
| No comments | Check API key, refresh page |
| No voice | Enable in settings, check audio |
| Can't start | Grant screen/mic permissions |
| Extension missing | Pin from puzzle icon |
| Slow performance | Close other tabs, check internet |

---

## 📊 Usage Limits (Free Tier)

- **1,500 requests/day** with Gemini free tier
- **~10-12 requests per lecture session**
- **~150 lectures per day possible**
- **Completely free, no credit card needed**

---

## 🎓 Best Practices

### ✅ Do
- Start recording at beginning of lecture
- Keep internet connection stable
- Review comments during breaks
- Take the quiz after session
- Watch summary video before exams

### ❌ Don't
- Share your API key publicly
- Record without permissions
- Rely 100% on AI (verify important info)
- Use on slow internet connection
- Forget to stop recording

---

## 🔐 Privacy

- ✅ All data stored locally
- ✅ No backend servers
- ✅ Only API calls to Gemini (encrypted)
- ✅ Can clear data anytime
- ✅ No tracking or analytics

---

## 🆘 Emergency Fixes

### Extension Broken?
```
1. Go to chrome://extensions/
2. Toggle off and on
3. Or click "Reload"
```

### API Not Working?
```
1. Check key is correct (no spaces)
2. Verify internet connection
3. Try regenerating key
```

### Performance Issues?
```
1. Close unused tabs
2. Restart Chrome
3. Clear browser cache
```

---

## 📱 Keyboard Shortcuts

Currently none - coming in future update!

---

## 🌍 Supported Languages (Voice)

- English (US/UK)
- Spanish
- French
- German
- Italian
- Portuguese
- Hindi
- Arabic
- Chinese
- And more...

---

## 💡 Pro Tips

1. **Test First**: Try with YouTube video before real lecture
2. **Position Box**: Move to corner so it doesn't block content
3. **Use Questions**: Ask AI's suggested questions in class
4. **Review Regularly**: Watch summary videos weekly
5. **Adjust Frequency**: Edit code to change comment timing

---

## 📞 Quick Links

- **Get API Key**: https://aistudio.google.com/app/apikey
- **Chrome Extensions**: chrome://extensions/
- **Full Guide**: See SETUP_GUIDE.md
- **Technical Docs**: See README.md

---

## 🎯 Typical Workflow

```
1. Open lecture/video
   ↓
2. Click extension icon
   ↓
3. Click "Start Recording"
   ↓
4. Grant permissions
   ↓
5. Watch lecture (AI comments appear)
   ↓
6. Click "Stop Session"
   ↓
7. Take quiz
   ↓
8. Watch summary video
   ↓
9. Review and study!
```

---

## 🔢 File Sizes

- Extension: ~50 KB
- Session data: ~5-10 MB per hour
- Quiz: ~5 KB
- Video: ~2-5 MB

---

## ⚡ Performance

- **First Comment**: ~10 seconds after start
- **Comment Frequency**: Every 10 seconds
- **Quiz Generation**: 10-30 seconds
- **Video Generation**: 30-60 seconds
- **Memory Usage**: ~50-100 MB

---

## 🎨 Customization

Want to customize? Edit these files:
- **Colors**: `content.css`
- **Timing**: `background.js` line 136
- **AI Personality**: `background.js` line 45
- **Quiz Length**: `background.js` line 328

---

## ✨ Coming Soon

- [ ] Offline mode
- [ ] Export transcripts
- [ ] Keyboard shortcuts
- [ ] Custom themes
- [ ] Study group features
- [ ] Mobile support

---

**Keep this card handy for quick reference!** 📌

For detailed help, see `SETUP_GUIDE.md`
