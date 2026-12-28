# MindSpace

**[Open MindSpace Home](https://mindspace-bwpg.onrender.com/)**

MindSpace helps students test their understanding. Make a prediction, rate your confidence, then try an interactive experiment and explain what changed. Gemini can guide you with hints and follow-up questions. The Cognitive Twin highlights related skills to review.

Teachers can open **Classes** from the Teacher Hub to run live polls and review the class heat map. An exclamation mark flags a confident mistake. A dash means the learner has not submitted an answer.

### Opening the live demo

Share the home link above. Visitors start on Home as guests and can select **Sign in** to access their account. Signing out returns to Home. Older links ending in `?workspace=classes` also open Home. Select **Classes** inside the app to manage or join a class.

The [Render configuration](render.yaml) uses free compute. After 15 minutes without traffic, [Render can put the service to sleep](https://render.com/docs/free#spinning-down-on-idle). The next visitor may see a startup screen for about a minute. Open the site before presenting. If startup stalls, check [service health](https://mindspace-bwpg.onrender.com/health). A response of `{"ok":true}` means the server is responding. Reopen Home. If the check keeps failing, review the service logs in Render.

## Connected classrooms

See the [pilot operations guide](ops/OPERATIONS.md) for PDF study, account recovery, provider configuration, monitoring, backups and Supabase setup.

With Node.js 24, run `npm ci` and `npm start`, then open [MindSpace](http://127.0.0.1:4173). The terminal prints the private teacher invite. The [connected guide](CONNECTED.md) covers student and teacher accounts, live sessions, practice, OCR, exports and pilot limitations.

## Reality Lab for classrooms

Use **`npm run classroom`** for the local-only edition, then open `classroom/index.html`. See the [instructor guide](CLASSROOM.md) for the eleven core simulations, a sample activity, data handling and deployment checks. Run `npm run test:classroom` for the browser suite. The standard build below is separate.

College and Foundations are available from the track switcher. College opens by default. Foundations restores gravity, recursion and fractions with the original illustrations. The two tracks keep separate local histories. Only College supports the optional account backup.

Open `frontend/index.html` (or `dist/index.html` after building) for guest lessons in English, Hindi and Spanish. Run `npm run build` once after a fresh checkout to create the PDF reader and `dist/` bundle.

## Project structure

- `frontend/` — Static HTML, CSS, JavaScript (`index.html`, `style.css`, `art.js`, `foundations.js`, `app.js`, `studio.js`, `conversation.js`, `flow.js`, `reader.mjs`)
- `backend/` contains the Node server, SQLite storage, WebSocket notifications and account services.
- `tests/` — Unit, database, misconception benchmark, and browser tests (`test.cjs`, `platform.mjs`, `eval.mjs`, `browser.test.mjs`)

## Learning tools

- Study any PDF up to 50 MB and 400 pages. The connected edition supports private saved copies and OCR for up to 12 scanned pages.
- Mind map shows a learning twin based on first choices, confidence, recent attempts and new questions. Suggested rules are hypotheses. The comparison illustrates the latest prediction, not a validated cognitive assessment.
- In Teach Nova, type an explanation or press Speak. Speech input requires a browser supporting on-device recognition and the installed language pack. Text and choices remain available. Voice replies use browser speech synthesis. Saved PDF copies are included in database backups.
- Optional AI feedback in Teach Nova supports two modes: **Gemini AI** (check *Use Gemini AI for feedback* and enter your own Gemini API key, kept in `sessionStorage` for the current browser session only, calling `gemini-2.5-flash` across both College and Foundations in English, Hindi, or Spanish) and **On-device AI** (appears for College only if the browser reports an available `LanguageModel`). Without either enabled, or when offline, Nova falls back to local keyword rules.

## Local checks

Use Node.js 24, then run `npm ci`, `npm test`, `npm run eval`, and `npm run build`. The guest build stores progress in the browser. For persistent accounts and backups use the connected build. See [Supabase setup](ops/OPERATIONS.md#supabase).
