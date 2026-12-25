# PYQtest

Practise previous year question papers as timed mock tests, absolutely free.

**Live site:** https://pushpiyush.github.io/pyqtest/

![Free](https://img.shields.io/badge/price-free%20forever-2e9e6b)
![No ads](https://img.shields.io/badge/ads-none-2e9e6b)
![No login](https://img.shields.io/badge/login-not%20needed-2e9e6b)
![Works offline](https://img.shields.io/badge/offline-ready-3b82f6)
![Vanilla JS](https://img.shields.io/badge/built%20with-vanilla%20JS-f0b429)

## Why PYQtest

- **Free:** no payment, no premium plan, no limit on attempts
- **No ads**
- **No login:** no sign up, email or phone number
- **No data collection:** no analytics, no tracking scripts, no cookies
- **Your data stays with you:** everything is saved in your browser

## Features

- Timed mock tests with +4 / -1 marking; the timer pauses when you leave
- Results with subject-wise marks, time analysis and solutions where available
- Practice mode, custom tests and a mistake book
- Bookmarks with notes
- Progress tracking, daily goals and streaks
- English and Hindi interface (questions are not translated)
- Light and dark themes, keyboard shortcuts
- Installable as an app, with papers downloadable for offline use
- Backup export and import

## Papers available
 
| JEE Mains 2026 | Shift 1 | Shift 2 |
|---|:---:|:---:|
| 2 April | ✅ | ✅ |
| 5 April | | ✅ |
| 6 April | ✅ | ✅ |
| 8 April | | ✅ |
 
Some papers are incomplete or lack answer keys. Questions without a key are not marked.

## Privacy

Answers, results, notes and streaks are stored only in your browser. Clearing browser data deletes them, so export a backup from the Progress page.

PYQtest has no server of its own. The site is hosted on GitHub Pages, and fonts, MathJax and question pictures load from other servers, which can see your IP address. The search button in a result sends that question to Google only when you press it.

## Run locally

Plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```bash
python -m http.server
```

Then open http://localhost:8000.


```text
├── *.html            one file per page
├── js/               page scripts and shared helpers
├── styles/           themes and layouts
├── json/             question papers
├── icons/, assets/   images
├── sw.js             offline support
└── manifest.webmanifest
```

## Add a paper

1. Add the file in `json/`, named like `jm2026040802.json` (exam code, year, month, day, shift).
2. Add its entry as `040802` (month, day, shift) under its exam and year in `json/available.json`.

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

## Report a mistake

Questions and answer keys may contain mistakes. [Open an issue](https://github.com/pushpiyush/test/issues) or send a pull request.

## Disclaimer

PYQtest is a practice tool and is not affiliated with any examination authority. Please check important answers with official sources.

---
 
<div align="center">
 
Built by [**pushpiyush**](https://github.com/pushpiyush), so that practice stays free for everyone.
 
⭐ If it helped you, star the repo and share it with a friend who is preparing.
 
</div>