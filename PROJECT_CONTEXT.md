# MindTrace | Project guide and handoff

**One-line pitch**

MindTrace asks learners to predict what will happen, compares their thinking with a worked model, and asks them to teach Nova before applying the idea to a new problem.

**Where to start**

Open index.html in the guest package. Select College or Foundations above the main panel. On a phone, navigation is at the bottom. For a quick demo choose Foundations → Pizza fractions. No account is needed.

## Why we built it

MindTrace was designed for [ConstructEd 2026](https://constructed-2026.devpost.com/). The central problem is that a correct answer can conceal weak reasoning. A wrong answer alone also tells a student very little about what to practise. This project combines prediction, a confidence check, a visual comparison, teaching and a second question in a single short session.

The hackathon brief emphasizes problem significance (30%), originality (25%), prototype quality (25%) and evaluation and planning (20%). The planned submission includes a write-up, working demo, short walkthrough and source repository. The product is called MindTrace. The GitHub repository is [Yasxh01/MindSpace](https://github.com/Yasxh01/MindSpace).

Learning by teaching has precedents such as [Vanderbilt’s Betty’s Brain](https://www.vanderbilt.edu/oele/bettys-brain/). The distinctive part of this prototype is the sequence from a specific prediction through a counterexample and an explanation to a follow-up problem.

## Who it serves

College is the default. Foundations restores the original illustrated lessons for younger students and anyone revisiting the basics. These are difficulty choices. No date of birth or age verification is collected. Both tracks support English, Hindi and Spanish. The track and language are remembered on the device when browser storage is available.

| Track | Lesson | Misconception to explore | Interactive control |
|---|---|---|---|
| Foundations | A ball in flight | Gravity switches off at the highest point | Scrub through the flight |
| Foundations | Recursion | Reaching zero automatically ends function calls | Trace the countdown |
| Foundations | Pizza fractions | A larger denominator makes a larger slice | Change the number of slices |
| College | Instantaneous change | Function height equals slope | Vary the secant interval h |
| College | Binary search | Twice the data always needs twice the probes | Change sorted input size |
| College | Conditional probability | Divide by everyone instead of the given group | Change group size with fixed overlap |

## The learning experience

1. **Predict.** Answer a two-choice conceptual question and rate confidence on three levels. The app does not grade confidence.
2. **Explore.** The selected answer determines which predefined rule is shown beside the reference rule. Moving the slider shows a consequence. An incorrect rule is an illustration of possible reasoning, not a proven fact about the learner.
3. **Teach Nova.** Choose a teaching rule or explain it in your own words. Nova looks for two lesson-specific ideas and asks about a missing one. The available choices provide a reliable fallback. The app does not retrain an AI model.
4. **Try it.** Answer another question on the same concept in a different context.
5. **Review.** See the explanation, correct answer and initial confidence. A correct transfer answer earns completion. A past pass remains credited even when a later attempt suggests review.

**Mind map / learning twin** orders the three current topics for review. It prioritizes a missed transfer question, then a corrected prediction, then topics without evidence. It shows recent results, confident misses, a related example and a suggested next topic. It is a rule-based summary, not a full simulation of someone's cognition or a validated mastery measure.

**Study a PDF** reads selectable text on the device with PDF.js. The active track controls which three groups of keywords are recognized. Matches show page numbers and a missing-word activity using the source text. The suggested lesson depends on prior attempts. The app does not grade comprehension from the uploaded text alone. Limits are 10 MB, 40 pages and 500,000 extracted characters. There is no OCR, general-purpose document chat or permanent PDF library.

**Speech and AI** depend on browser support. Speak uses on-device recognition only when the browser reports the language pack is available. Speech synthesis reads replies. College can opt into a browser-provided local model when available. It classifies the explanation into a small set of labels used to select reviewed feedback. Both tracks can use local keyword rules, which can misinterpret negation, unusual wording or guesses. Foundations uses the rules path. No Gemini integration or API key is required.

## Implementation map

| Area | Implementation |
|---|---|
| User interface | Static HTML, CSS, JavaScript and inline SVG. No React runtime or Next.js server. |
| Lesson state | app.js holds College content, track selection and dashboard. foundations.js contains the younger lessons and original artwork. flow.js handles navigation and assessment. |
| Learning twin and PDFs | studio.js ranks topics, matches PDF pages and builds review cards. reader.mjs bundles Mozilla PDF.js. |
| Teaching and speech | conversation.js handles typed turns, recognition, optional classification and feedback. |
| Local persistence | mtTrack and mtLanguage remember preferences. mtHistory holds Foundations attempts. mtCollegeHistory holds College attempts. |
| Optional backend | AWS Amplify Gen 3, managed authentication and PostgreSQL. cloud.mjs handles account UI, backup.mjs validates snapshots and migrations define owner-only access. |
| Build and validation | Node.js 24, npm, esbuild, PGlite and Playwright Core with Edge. See README.md for commands. |

The initial plan mentioned Supabase, Next.js, React Flow and external AI. Those were design options. The shipped prototype uses the components above.

## Data and deployment

- Each attempt stores lesson ID, first choice, confidence, transfer choice and pass status. Typed turns, uploaded notes and audio are excluded from the snapshots.
- Foundations has local progress only. College can manually save, replace, restore or delete a cloud snapshot of up to 500 attempts when Amplify is configured. Switching tracks is not a privacy barrier. Anyone with the same browser profile may see its local records.
- Sign-out leaves local records in place. To clear a shared browser, clear each track on Progress. A local clear does not delete a cloud backup.
- No AWS account or live backend was available for verification. The default package is guest-only. Check account pricing and plan limits before deploying. A public repository and a hosted application are separate.
- Use a stable origin to retain progress across visits. Browsers may isolate storage for different local file paths, devices and domains.

## How to demonstrate the project in 90 seconds

- **0–20 seconds.** Open Foundations → Pizza fractions. Choose 1/8 as the larger slice and select high confidence.
- **20–40 seconds.** Compare the two models. Move between four and eight slices. Explain why more equal pieces leave less pizza per person.
- **40–60 seconds.** Teach Nova the wrong rule first to trigger a challenge. Then teach the correct rule. Answer 1/3 on the chocolate problem.
- **60–75 seconds.** Open Mind map to show the original misconception and the correction. Show the saved result on Progress.
- **75–90 seconds.** Switch to College to show the independent history and use binary search as a second example.

## Validation and next steps

The automated suite covers six lessons in three languages with successful and unsuccessful paths. Local PostgreSQL tests exercise row ownership and snapshot validation. Browser checks cover the PDF reader, invalid files, mobile layout, offline behavior and simulated speech and AI responses. Automated checks establish functional behavior, not educational impact.

1. Test with real learners. Use comparable unseen problems before and after the lesson. Collect anonymized counts of high-confidence errors and score explanations using a prewritten rubric. Report sample size and limitations. No learning gains have been measured yet.
2. Expand the question bank. Fixed follow-up questions can be memorized. Add variants and delayed checks before claiming retention.
3. Review translations, accessibility and real speech support on target devices. Confirm account and privacy requirements before any school deployment.
4. Verify Amplify sign-up, email verification, isolation and restore across two real accounts. Publish the updated source and a tested demo when authorized.

Future ideas include broader prerequisite graphs, alternate question generation, delayed revision, scanned document support and teacher views. These are outside the current build.
