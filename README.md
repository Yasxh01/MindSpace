# MindTrace

## Connected classrooms

With Node.js 24, run `npm ci` and `npm start`, then open [MindTrace](http://127.0.0.1:4173). The terminal prints the private teacher invite. The [connected guide](CONNECTED.md) covers student and teacher accounts, live sessions, practice, OCR, exports and pilot limitations.

## Reality Lab for classrooms

Use **`npm run classroom`** for the local-only edition, then open `classroom/index.html`. See the [instructor guide](CLASSROOM.md) for the eleven core simulations, a sample activity, data handling and deployment checks. Run `npm run test:classroom` for the browser suite. The standard build below is separate.

College and Foundations are available from the track switcher. College opens by default. Foundations restores gravity, recursion and fractions with the original illustrations. The two tracks keep separate local histories. Only College supports the optional account backup.

Open `frontend/index.html` (or `dist/index.html` after building) for guest lessons in English, Hindi and Spanish. Run `npm run build` once after a fresh checkout to create the PDF reader and `dist/` bundle.

## Project structure

- `frontend/` — Static HTML, CSS, JavaScript (`index.html`, `style.css`, `art.js`, `foundations.js`, `app.js`, `studio.js`, `conversation.js`, `flow.js`, `reader.mjs`)
- `backend/` — Optional AWS Amplify Gen 3 client, snapshot validation, and SQL migrations (`cloud.mjs`, `backup.mjs`, `migrations/`)
- `tests/` — Unit, database, misconception benchmark, and browser tests (`test.cjs`, `cloud.test.mjs`, `eval.mjs`, `browser.test.mjs`)

## Learning tools

- My lessons reads selectable text from PDFs on your device (10 MB, 40 pages and 500,000 characters maximum). It matches the three topics in the selected track, shows page references and makes a vocabulary check from the text. Remove the file or reload to discard extracted text. Scans need OCR elsewhere.
- Mind map shows a learning twin based on first choices, confidence, recent attempts and new questions. Suggested rules are hypotheses. The comparison illustrates the latest prediction, not a validated cognitive assessment.
- In Teach Nova, type an explanation or press Speak. Speech input requires a browser supporting on-device recognition and the installed language pack. Text and choices remain available. Voice replies use browser speech synthesis. Explanations and PDF content are excluded from backups.
- Optional AI feedback in Teach Nova supports two modes: **Gemini AI** (check *Use Gemini AI for feedback* and enter your own Gemini API key, kept in `sessionStorage` for the current browser session only, calling `gemini-2.5-flash` across both College and Foundations in English, Hindi, or Spanish) and **On-device AI** (appears for College only if the browser reports an available `LanguageModel`). Without either enabled, or when offline, Nova falls back to local keyword rules.

## Local checks

Use Node.js 24, then run `npm ci`, `npm test`, `npm run eval`, and `npm run build`. With no Amplify variables, `dist/` contains a standalone guest site. Run `node tests/browser.test.mjs` with Microsoft Edge installed for an offline browser test. It temporarily builds against a blocked test URL, then rebuilds with your original environment. The test uses a real PDF and simulated speech, Gemini, and language model responses.

## Optional Amplify Gen 3 deployment

Use an authorized AWS account on Amplify Basic. Confirm Basic in the console before creating resources. This repository cannot select the account plan or guarantee billing. It does not provision separately billed AI or storage services.

1. Install the [Amplify Gen 3 CLI prerequisites](https://docs.aws.amazon.com/amplify/latest/userguide/welcome.html) and authenticate locally with your AWS profile. Confirm the account and region. Do not put AWS credentials in the project.
2. From this folder run `aws amplifygen3 deploy` for the first preview. The CLI creates the backend and applies the SQL migration. A Git push alone cannot create it. The build consumes AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY. Only these public values enter the bundle.
3. On the preview, open Progress and choose Optional cloud backup. Use adult test accounts to check email verification, sign-in, save, restore on another browser, delete and sign-out. Check that a second account cannot access the first account's backup. Use separate browser profiles to avoid mixing device history.
4. Review the intended audience, consent process and shared-device privacy before enabling student accounts. After preview verification, production can be deployed separately with `aws amplifygen3 deploy --env production`. Production has its own accounts and data.

College backups are manual. Saving replaces the account's previous copy with the last 500 attempts from this browser. Restoring replaces local history. Each attempt contains a lesson number, answer choices, confidence and result. There is no automatic upload or merge. Deleting a backup leaves device history intact. Clear device progress separately on shared devices. Cloud outages do not block an already loaded lesson. For fully offline use open index.html locally.
