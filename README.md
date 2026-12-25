<div align="center">
 
# [PYQ*test*](https://pushpiyush.github.io/pyqtest/)
 
### Real previous year papers. Real exam feel. Zero cost.
 

**Live site:** https://pushpiyush.github.io/pyqtest/
 
![Free](https://img.shields.io/badge/price-free%20forever-2e9e6b)
![No ads](https://img.shields.io/badge/ads-none-2e9e6b)
![No login](https://img.shields.io/badge/login-not%20needed-2e9e6b)
![Works offline](https://img.shields.io/badge/offline-ready-3b82f6)
![Vanilla JS](https://img.shields.io/badge/built%20with-vanilla%20JS-f0b429)
 
| Home | Mock test | Result | Streak |
|:---:|:---:|:---:|:---:|
| <img src="assets/screens/home.png" width="200" alt="Home screen"> | <img src="assets/screens/test.png" width="200" alt="Test screen"> | <img src="assets/screens/result.png" width="200" alt="Result screen"> | <img src="assets/screens/streak.png" width="200" alt="Streak screen in dark theme"> |
 
<sub>Screenshots show sample data.</sub>
 
</div>
 
---
 
## The idea
 
Many websites charge for mock tests. Previous year questions can live in plain JSON files, and a browser can do all the rest. So PYQtest has **no backend, no account and no bill**.
 
> Your phone is the server. Your data never needs one of ours.
 
## The study loop
 
```mermaid
flowchart LR
    A[📝 Attempt] --> B[📊 Analyse] --> C[❌ Mistake book] --> D[🔁 Practise] --> E[🔥 Streak] --> A
```
 
## What you get
 
| | |
|---|---|
|  **Exam-like tests** | +4 / -1 marking, question palette, mark for review, timer that pauses when you leave |
|  **Deep results** | Subject-wise marks, time spent on correct, wrong and skipped questions, review with solutions where available |
|  **Practice mode** | One question at a time, answer shown at once |
|  **Custom tests** | Choose subjects, papers, number of questions and time |
|  **Mistake book** | Wrong answers collect themselves and leave once you get them right |
|  **Bookmarks** | With your own notes |
|  **Streaks and goals** | Daily goal in questions, minutes or tests, with streak freezes |
|  **Progress** | Compare across dates, papers and subjects |
|  **App-like** | Installable, with papers you can download for offline use |
|  **Your way** | Light and dark themes, English or Hindi interface, keyboard shortcuts |
 
## Why PYQtest

- 💸**Free:** no payment, no premium plan, no limit on attempts
- 🚫**No ads**
- 🙅**No login:** no sign up, email or phone number
- 🕵️**No data collection:** no analytics, no tracking scripts, no cookies
- 💾**Your data stays with you:** everything is saved in your browser
 
## Privacy

Answers, results, notes and streaks are stored only in your browser. Clearing browser data deletes them, so export a backup from the Progress page.

PYQtest has no server of its own. The site is hosted on GitHub Pages, and fonts, MathJax and question pictures load from other servers, which can see your IP address. The search button in a result sends that question to Google only when you press it.
 
## Papers
 
| JEE Mains 2026 | Shift 1 | Shift 2 |
|---|:---:|:---:|
| 2 April | ✅ | ✅ |
| 5 April | | ✅ |
| 6 April | ✅ | ✅ |
| 8 April | | ✅ |
 
Some papers are incomplete or lack answer keys. Questions without a key are not marked.
 
## Keyboard shortcuts
 
| Key | Action | Key | Action |
|---|---|---|---|
| `←` `→` | Previous / next | `M` | Mark for review |
| `1`–`4` / `A`–`D` | Choose option | `C` | Clear response |
| `Enter` | Save and next | `S` | Submit |
| `?` | All shortcuts | `Esc` | Close or go back |
 
## For developers
 
Plain HTML, CSS and JavaScript. No framework, no build step.
 
```bash
git clone https://github.com/pushpiyush/test.git
cd test
python -m http.server
```
 
Open http://localhost:8000.
 
```text
├── *.html            one file per page
├── js/               page scripts and shared helpers
├── styles/           themes and layouts
├── json/             question papers
├── icons/, assets/   images
├── sw.js             offline support
└── manifest.webmanifest
```
 
### Add a paper
 
1. Save it as `json/<exam><year><month><day><shift>.json`, for example `jm2026040802.json`.
2. Add `040802` (month, day, shift) under its exam and year in `json/available.json`.
 
Each file is a list of questions:
 
```json
{
  "id": 1,
  "subject": "physics",
  "type": "mcq",
  "question": "<p>Question in HTML or $TeX$</p>",
  "options": ["<p>A</p>", "<p>B</p>", "<p>C</p>", "<p>D</p>"],
  "answer": 2,
  "solution": "<p>Optional explanation</p>"
}
```
 
`subject` is `physics`, `chemistry` or `mathematics`. `type` is `mcq` or `numerical`. For `mcq`, `answer` is the option index from `0` to `3`.
 
## Contribute
 
Questions and answer keys may contain mistakes. [Open an issue](https://github.com/pushpiyush/test/issues) or send a pull request.
 
## Disclaimer
 
PYQtest is a practice tool and is not affiliated with any examination authority. Please check important answers with official sources.
 
---
 
<div align="center">
 
Built by [**pushpiyush**](https://github.com/pushpiyush), so that practice stays free for everyone.
 
⭐ If it helped you, star the repo and share it with a friend who is preparing.
 
</div>
 