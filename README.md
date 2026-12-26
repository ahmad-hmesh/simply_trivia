# Daily Quiz

A small bilingual (English / Arabic) quiz app that gives you a fresh quiz every day.
It is a Progressive Web App (PWA): you can install it on your phone, play offline, and get a daily reminder.

**Live demo:** https://YOUR-USERNAME.github.io/daily-quiz/

## Features

- **Daily quiz:** 3 questions on Easy, 6 on Medium/Hard. The same questions all day, new ones tomorrow.
- **No repeats:** every question is shown once before any question comes back.
- **Mixed categories:** at most one question per category in each quiz.
- **Review screen:** after submitting, see which answers were right or wrong, with a short explanation for each question.
- **Rounds and streak:** counts your rounds, your current day streak and your best streak.
- **Two languages:** English and Arabic, with a full right-to-left (RTL) layout.
- **PWA:** installable, works offline, and can show push notifications.

## Question bank

`questions.json` has **1,080 questions**: 360 easy and 720 hard.
Categories: Geography, Math, Science, History, Animals, Technology, Sports, Literature, Language, Arts, People, Food, Arab World, General.

Each question looks like this:

```json
{
  "id": "e001",
  "category": "Geography",
  "question": { "en": "What is the capital of France?", "ar": "..." },
  "options":  { "en": ["Paris", "Rome", "Madrid", "Berlin"], "ar": ["...", "...", "...", "..."] },
  "answer": 0,
  "explanation": { "en": "Paris is the capital of France.", "ar": "..." }
}
```

- `answer` is the index (0 to 3) of the correct option, the same in both languages.
- `explanation` is optional. If a question has none, the review simply skips it.
- The Arabic text contains invisible direction marks (U+2066 and U+2069) around numbers and Latin text so they don't flip in RTL. Please don't remove them.

## Project structure

```
Project.Quiz/
├── index.html            redirects to greeting.html (needed for GitHub Pages)
├── greeting.html         home page + language and reminder buttons
├── script.js             all the app logic (one file for every page)
├── style.css             all the styles
├── questions.json        the question bank
├── sw.js                 service worker (offline cache + push notifications)
├── manifest.json         PWA install info
├── icons/                app icons
└── second.layer/
    ├── difficulty.html
    └── levelPages/
        ├── easy.html
        ├── medium.html
        └── resultPage/
            └── quizresult.html
```

## Run it locally

The app loads `questions.json` with `fetch`, so it needs a local server (opening the file directly will not work).

- **VS Code:** install the *Live Server* extension, then right-click `greeting.html` and choose *Open with Live Server*.
- **Python:** run `python -m http.server` in the project folder, then open `http://localhost:8000/greeting.html`.

Service workers and push notifications only work on `localhost` or HTTPS.

## How it works

- **Language:** texts live in one `text` object with identical `en` and `ar` keys. Elements with `data-text="key"` are filled automatically, and `dir="rtl"` is set for Arabic.
- **Daily questions:** the picked question IDs are saved in `localStorage` with today's date, so a refresh shows the same quiz. A history list makes sure questions don't repeat until the whole bank has been used.
- **Stats:** one `stats` object in `localStorage`: `{ rounds, streak, bestStreak, lastPlayed }`. Only the first quiz of each day counts.
- **Offline:** `sw.js` saves the app files. It tries the network first (so updates show up) and falls back to the saved copy.
- **Data stays on the device:** everything is stored in the browser, so progress is per device.

## Daily reminder (push notifications)

The app can receive push notifications even when it is closed, once the user taps **Enable daily reminder**.
Sending the push at a set time each day needs a small server, which is not part of this repo yet.
On iPhone (iOS 16.4 or later), push only works after the app is added to the Home Screen.

**Security note:** the VAPID *public* key in `script.js` is meant to be public. Never commit the *private* key or any `subscription.json` file.

## Update the app

1. Edit the files.
2. Change the cache name in `sw.js` (for example `daily-quiz-v2` to `daily-quiz-v3`) so devices pick up the new files.
3. Commit and push. GitHub Pages redeploys in about a minute.

## Roadmap

- [x] One question per category, no repeats
- [x] Review screen with explanations
- [x] Rounds and streak counters
- [x] PWA: offline support and push subscription
- [ ] Daily push sender (backend)
- [ ] Shareable result
- [ ] Backend (Node, Express, SQLite) and an AI question generator with validation
- [ ] More puzzle types

## Author

Built by Ahmad Hmesh as a front-end practice project while learning web development.
