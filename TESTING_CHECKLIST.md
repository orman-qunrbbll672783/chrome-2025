# Testing Checklist ✅

## Pre-Installation Tests

### File Verification
- [ ] All 17 files present
- [ ] manifest.json is valid JSON
- [ ] All JavaScript files have no syntax errors
- [ ] All CSS files are valid
- [ ] Icon files exist (16, 48, 128)
- [ ] HTML files are well-formed

### Code Quality
- [ ] No console errors in background.js
- [ ] No console errors in content.js
- [ ] No console errors in popup.js
- [ ] All functions are defined
- [ ] All imports/exports correct

---

## Installation Tests

### Basic Installation
- [ ] Extension loads without errors
- [ ] Icon appears in extensions list
- [ ] Version shows as 1.0.0
- [ ] Description is correct
- [ ] Permissions are listed correctly

### Developer Mode
- [ ] Can enable developer mode
- [ ] "Load unpacked" button appears
- [ ] Can select extension folder
- [ ] Extension loads successfully
- [ ] No error messages shown

### Icon Display
- [ ] 16x16 icon displays
- [ ] 48x48 icon displays
- [ ] 128x128 icon displays
- [ ] Icon appears in toolbar
- [ ] Can pin icon to toolbar

---

## Popup Tests

### UI Display
- [ ] Popup opens when icon clicked
- [ ] Header gradient displays correctly
- [ ] Logo and title visible
- [ ] Status badge shows "Ready"
- [ ] All settings sections visible
- [ ] Buttons are styled correctly

### Settings Input
- [ ] Can enter API key
- [ ] API key field accepts text
- [ ] Password field hides key
- [ ] Checkboxes toggle correctly
- [ ] Dropdown shows all languages
- [ ] Settings save automatically

### Settings Persistence
- [ ] API key persists after close
- [ ] Voice setting persists
- [ ] Language selection persists
- [ ] Quiz setting persists
- [ ] Video setting persists
- [ ] Settings survive browser restart

### Button States
- [ ] Start button enabled initially
- [ ] Stop button disabled initially
- [ ] Start disables when recording
- [ ] Stop enables when recording
- [ ] Buttons have hover effects
- [ ] Disabled buttons look disabled

### Info Display
- [ ] Session timer shows 00:00
- [ ] Comment count shows 0
- [ ] Timer updates during recording
- [ ] Comment count increments
- [ ] Values reset after stop

---

## Content Script Tests

### Floating Box Creation
- [ ] Comment box appears on page
- [ ] Box positioned at bottom center
- [ ] Box has correct styling
- [ ] Header gradient displays
- [ ] Title shows "AI Commentary"
- [ ] Control buttons visible

### Dragging Functionality
- [ ] Can click and drag header
- [ ] Box moves smoothly
- [ ] Cursor changes to move
- [ ] Box stays on screen
- [ ] Position persists during drag
- [ ] Releases properly on mouseup

### Control Buttons
- [ ] Minimize button works
- [ ] Content collapses/expands
- [ ] Button icon changes (− to +)
- [ ] Close button hides box
- [ ] Box can be reshown
- [ ] Buttons have hover effects

### Comment Display
- [ ] Comments appear in box
- [ ] Styling is correct
- [ ] Color coding works
- [ ] Type labels show correctly
- [ ] Auto-scrolls to bottom
- [ ] Animations play smoothly

### Comment Types
- [ ] General comments (gray border)
- [ ] Explanations (blue border)
- [ ] Corrections (red border)
- [ ] Questions (orange border)
- [ ] Icons display correctly
- [ ] Type labels are accurate

---

## Recording Tests

### Start Recording
- [ ] Can click Start button
- [ ] Permission prompt appears
- [ ] Can grant screen permission
- [ ] Can grant microphone permission
- [ ] Recording starts successfully
- [ ] Status changes to "Recording"

### During Recording
- [ ] Comment box appears
- [ ] First comment within 10s
- [ ] Comments continue every 10s
- [ ] Timer updates every second
- [ ] Comment count increments
- [ ] No errors in console

### Screen Capture
- [ ] Screenshots are captured
- [ ] Images are clear
- [ ] Capture frequency correct
- [ ] No performance issues
- [ ] Memory usage reasonable
- [ ] CPU usage acceptable

### Audio Capture
- [ ] Microphone activates
- [ ] Audio is recorded
- [ ] No audio feedback
- [ ] Quality is good
- [ ] No latency issues
- [ ] Stops cleanly

### Stop Recording
- [ ] Can click Stop button
- [ ] Recording stops immediately
- [ ] Timer stops
- [ ] Final count is accurate
- [ ] Status returns to "Ready"
- [ ] Resources released

---

## AI Integration Tests

### Chrome AI APIs
- [ ] Prompt API initializes (if available)
- [ ] Summarizer API initializes (if available)
- [ ] Writer API initializes (if available)
- [ ] Translator API initializes (if available)
- [ ] Graceful fallback if unavailable
- [ ] No errors if not supported

### Gemini API
- [ ] API key validation works
- [ ] Can make API calls
- [ ] Responses are received
- [ ] JSON parsing works
- [ ] Error handling works
- [ ] Rate limiting respected

### Commentary Generation
- [ ] Comments are relevant
- [ ] Language is natural
- [ ] Tone is conversational
- [ ] Length is appropriate (<50 words)
- [ ] Type classification accurate
- [ ] No repetitive comments

### Context Awareness
- [ ] Analyzes visual content
- [ ] Considers previous comments
- [ ] Maintains conversation flow
- [ ] Adapts to topic changes
- [ ] Provides useful insights
- [ ] Avoids generic responses

---

## Voice Tests

### Text-to-Speech
- [ ] Voice setting enables TTS
- [ ] Speech starts automatically
- [ ] Voice is clear and natural
- [ ] Male voice is used
- [ ] Volume is appropriate
- [ ] No audio glitches

### Language Support
- [ ] English works
- [ ] Spanish works
- [ ] French works
- [ ] German works
- [ ] Other languages work
- [ ] Accent is appropriate

### Voice Controls
- [ ] Can enable/disable voice
- [ ] Can change language
- [ ] Changes apply immediately
- [ ] No voice when disabled
- [ ] Correct voice selected
- [ ] Settings persist

---

## Quiz Tests

### Quiz Generation
- [ ] Quiz generates after stop
- [ ] 4-5 questions created
- [ ] Questions are relevant
- [ ] Options are reasonable
- [ ] Correct answers set
- [ ] Modal appears automatically

### Quiz UI
- [ ] Modal displays correctly
- [ ] Header styled properly
- [ ] Questions numbered
- [ ] Options are clickable
- [ ] Selection highlights
- [ ] Buttons work correctly

### Quiz Interaction
- [ ] Can select options
- [ ] Only one option per question
- [ ] Can change selection
- [ ] Submit button works
- [ ] Answers are checked
- [ ] Score is calculated

### Quiz Results
- [ ] Correct answers turn green
- [ ] Incorrect answers turn red
- [ ] Correct answer shown if wrong
- [ ] Score displays accurately
- [ ] Can close modal
- [ ] Can retake (if implemented)

---

## Video Tests

### Video Generation
- [ ] Video generates after stop
- [ ] Takes 30-60 seconds
- [ ] Progress indication shown
- [ ] Modal appears when ready
- [ ] No errors during generation
- [ ] Canvas renders correctly

### Video Content
- [ ] Intro slide displays
- [ ] Topic slides display
- [ ] Outro slide displays
- [ ] Text is readable
- [ ] Colors are correct
- [ ] Gradients render properly

### Video Playback
- [ ] Frames transition smoothly
- [ ] Timing is correct (~3-5s per frame)
- [ ] Narration plays
- [ ] Audio syncs with visuals
- [ ] Can replay video
- [ ] Can close modal

### Video Narration
- [ ] Voice is clear
- [ ] Explanations are helpful
- [ ] Pacing is good
- [ ] Volume is appropriate
- [ ] No audio cutoffs
- [ ] Completes fully

---

## Data & Storage Tests

### Local Storage
- [ ] Settings save correctly
- [ ] Session data persists
- [ ] Comments are stored
- [ ] Screenshots are stored
- [ ] Data survives page reload
- [ ] Data survives browser restart

### Data Retrieval
- [ ] Can load saved settings
- [ ] Can load session data
- [ ] Data format is correct
- [ ] No corruption occurs
- [ ] Old data can be cleared
- [ ] Storage limits respected

### Privacy
- [ ] No data sent to external servers
- [ ] Only API calls to Gemini
- [ ] API key stored securely
- [ ] Can clear all data
- [ ] No tracking or analytics
- [ ] No cookies set

---

## Performance Tests

### Resource Usage
- [ ] Memory usage < 100MB
- [ ] CPU usage < 10% idle
- [ ] CPU usage < 30% recording
- [ ] Network usage reasonable
- [ ] Storage usage < 10MB/session
- [ ] No memory leaks

### Response Times
- [ ] Popup opens < 100ms
- [ ] Comment box appears < 500ms
- [ ] Comments generate < 15s
- [ ] UI interactions < 100ms
- [ ] Settings save < 50ms
- [ ] Modal opens < 200ms

### Stability
- [ ] No crashes during recording
- [ ] No freezes or hangs
- [ ] Handles long sessions (1hr+)
- [ ] Handles rapid start/stop
- [ ] Handles multiple tabs
- [ ] Recovers from errors

---

## Error Handling Tests

### Invalid Input
- [ ] Empty API key handled
- [ ] Invalid API key handled
- [ ] Malformed JSON handled
- [ ] Network errors handled
- [ ] Permission denied handled
- [ ] Timeout errors handled

### Edge Cases
- [ ] No internet connection
- [ ] Very long sessions
- [ ] Very short sessions
- [ ] No audio/video
- [ ] Rapid interactions
- [ ] Browser restart during recording

### Error Messages
- [ ] Clear error messages shown
- [ ] User-friendly language
- [ ] Actionable suggestions
- [ ] No technical jargon
- [ ] Errors logged to console
- [ ] Recovery instructions provided

---

## Browser Compatibility Tests

### Chrome Versions
- [ ] Works on Chrome Stable
- [ ] Works on Chrome Beta
- [ ] Works on Chrome Dev
- [ ] Works on Chrome Canary
- [ ] Version check works
- [ ] Fallbacks work correctly

### Operating Systems
- [ ] Works on Windows 10/11
- [ ] Works on macOS
- [ ] Works on Linux
- [ ] UI renders correctly on all
- [ ] Permissions work on all
- [ ] No OS-specific bugs

---

## Security Tests

### API Key Security
- [ ] Key stored locally only
- [ ] Key not visible in network tab
- [ ] Key not logged to console
- [ ] Key field is password type
- [ ] No key in error messages
- [ ] Can regenerate key

### Permissions
- [ ] Only requests needed permissions
- [ ] Permissions explained clearly
- [ ] Can revoke permissions
- [ ] No excessive permissions
- [ ] Permissions used correctly
- [ ] No permission abuse

### Data Security
- [ ] HTTPS for all API calls
- [ ] No XSS vulnerabilities
- [ ] No injection attacks possible
- [ ] Input sanitized
- [ ] Output escaped
- [ ] CSP headers respected

---

## Accessibility Tests

### Keyboard Navigation
- [ ] Can tab through controls
- [ ] Enter activates buttons
- [ ] Escape closes modals
- [ ] Focus indicators visible
- [ ] Logical tab order
- [ ] No keyboard traps

### Screen Readers
- [ ] Labels are descriptive
- [ ] ARIA attributes present
- [ ] Alt text for images
- [ ] Semantic HTML used
- [ ] Status updates announced
- [ ] Error messages announced

### Visual Accessibility
- [ ] Sufficient color contrast
- [ ] Text is readable
- [ ] Icons have labels
- [ ] No color-only indicators
- [ ] Scalable text
- [ ] High contrast mode works

---

## Documentation Tests

### README
- [ ] Accurate feature list
- [ ] Clear installation steps
- [ ] Working links
- [ ] Up-to-date information
- [ ] Good formatting
- [ ] Helpful examples

### Setup Guide
- [ ] Step-by-step instructions
- [ ] Screenshots (if any)
- [ ] Troubleshooting section
- [ ] Common issues covered
- [ ] Clear language
- [ ] Easy to follow

### Quick Reference
- [ ] Concise information
- [ ] Quick to scan
- [ ] Accurate shortcuts
- [ ] Helpful tips
- [ ] Well-organized
- [ ] Printable format

---

## Final Checklist

### Pre-Release
- [ ] All tests passed
- [ ] No critical bugs
- [ ] Documentation complete
- [ ] Icons finalized
- [ ] Code commented
- [ ] Version number correct

### Release Ready
- [ ] Extension packaged
- [ ] README reviewed
- [ ] License added (if needed)
- [ ] Screenshots prepared
- [ ] Demo video created (optional)
- [ ] Release notes written

### Post-Release
- [ ] Monitor for errors
- [ ] Collect user feedback
- [ ] Track performance
- [ ] Plan updates
- [ ] Fix reported bugs
- [ ] Add requested features

---

## Test Results Summary

### Passed: _____ / _____
### Failed: _____ / _____
### Skipped: _____ / _____

### Critical Issues: _____
### Major Issues: _____
### Minor Issues: _____

### Overall Status: ⬜ PASS / ⬜ FAIL

---

## Notes

_Add any additional testing notes here_

---

**Tested By**: _______________
**Date**: _______________
**Chrome Version**: _______________
**OS**: _______________
