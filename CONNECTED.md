# MindTrace connected classroom

The [pilot operations guide](ops/OPERATIONS.md) covers private PDFs, optional model explanations, email verification, external sign-in, WebSockets, automated snapshots, recovery and deployment.

## Start on one computer

Install Node.js 24. From this source checkout run `npm ci` followed by `npm start`. You can also use **Start-MindTrace.cmd** on Windows after installing dependencies. Earlier ZIP builds do not contain the new features.

Open [MindTrace](http://127.0.0.1:4173) and keep the terminal open. Stop with Ctrl+C. No cloud account or AI key is required. Guest study works without registration. Guest progress and personal cards can disappear when the tab closes.

## Optional Gemini AI integration

Configure Gemini in deployments that comply with [Google's API terms](https://ai.google.dev/gemini-api/terms). Gemini works across both College and Foundations tracks (and guest sessions can also supply a session-only API key in Teach Nova). Use a fresh restricted key and review provider data handling and billing before sending content.

Place a plain text file named `.env` beside `Start-MindTrace.cmd` in the launch folder. In a source checkout this is the same folder as `package.json`. Keep the key private. Environment variables already set in the shell take precedence.

```dotenv
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite
```

Paste the key after the first equals sign. Restart the server and sign in. Classes shows configuration status. Test a generated lesson from the revision planner to verify the key and model work. Remove the key and restart to disable. The ZIP excludes your local settings.

Gemini receives an explanation when feedback is selected, topic and practice level for lessons, or a question with recent conversation and matching passages for PDF answers. Teacher suggestions use topic names and aggregate counts. Avoid personal or confidential content. Review AI responses and citations before relying on them. No AI result changes assignment grades. The offline build remains local.

## Try a lesson

1. Open Classes and register a teacher alias with the private invite printed in the terminal. Keep the terminal off the projector. A restart changes the default invite but existing accounts can still sign in.
2. Create a class. Give students only its join code. Test the student role in a separate browser profile or private window. Ordinary tabs share login cookies.
3. Register a student, join the class and open a lab. In the teacher window, publish a multiple-choice prediction. Ask the student for an answer, confidence and reasoning.
4. Use projector mode for aggregate results. Reveal after voting, discuss the simulation and repeat the question. The comparison counts only learners who answered both rounds. A small group can still reveal individual choices.
5. Try a deadline-based assignment. Check the gradebook, adjust a score or give feedback. Export grades to CSV before records expire. Treat downloaded files as private.

## What to expect

- The study plan uses a prerequisite map, practice history and scheduled reviews. Recall estimates are heuristics. Twenty practice topics use question templates. Learners can create their own cards. New controls are partly English-only.
- The lab includes 11 core activities and 15 additional experiments, including a projected 3D trajectory, a small XOR network, chemistry and circuits. These are simplified teaching models.
- PDF search returns matching passages with page references. Chapter grouping can fall back to page ranges. Printed OCR runs in the browser for up to 12 textless pages per document in English, Hindi or Spanish. Check recognized text before studying from it. The separate Explain panel builds a lesson from relevant passages for any subject. Model-based simplification is optional.
- Google Classroom sharing needs a reachable HTTPS URL. Moodle XML exports questions. Neither provides two-way grade or roster sync. Test imports in a disposable course first.

## Operating a pilot

Local startup binds to loopback. Other devices require an HTTPS reverse proxy on the server. Set `MT_ORIGIN` to the exact public HTTPS origin without a trailing slash. Configure the proxy to preserve the original Origin header. Keep the database and terminal output outside the web root. Set `MT_TEACHER_KEY` privately for a stable invite. `PORT` defaults to 4173. Check `/health` for basic service and database availability.

Accounts, memberships, answers, grades and practice use Supabase PostgreSQL when SUPABASE_DB_URL is set. See [setup](ops/OPERATIONS.md#supabase). The following file settings apply to local SQLite mode. Set `MT_DATABASE` to a protected persistent file or use `mindtrace.sqlite` in the launch folder. Stop the service before copying the database and any sidecar files together for backup. Test restores separately. Scheduled cleanup removes practice, audit entries and tasks older than 180 days from creation, including associated answers. Removing a learner deletes their answers for that class. Deleting a teacher account also deletes owned classes. Backups and exports need their own deletion schedule.

Use aliases and sample records until access, retention, recovery, accessibility, load and privacy have been reviewed for your deployment. There is no institution workspace. Optional provider sign-in and email recovery need configuration. The connected build defaults to local feedback.

From source, run `npm test`, `npm run test:school` and `npm run test:classroom`. The browser suites use Edge. The connected tests use disposable data.
