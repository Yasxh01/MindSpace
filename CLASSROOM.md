# MindSpace Reality Lab | Instructor guide

## Run a class

Extract the Classroom ZIP and open index.html in a current desktop browser. For managed devices, serve the extracted folder from the institution's HTTPS static site. Keep the files together. Choose English, Hindi or Spanish at the top. Choose Reality Lab in the navigation. All eleven experiments are available from either learning track. The six existing lessons also link to their corresponding labs from Explore.

This edition works without accounts, cloud storage, analytics, or external AI calls. It is intended for supervised activities. Use a separate browser tab for each learner. Use **End session** before handing a device to the next person. It clears both tracks for that tab and reloads the app. A restored browser tab can retain session storage. Do not rely on closing the window alone.

### A 15-minute activity

1. Open Projectile motion. Set launch speed to 22 m/s, angle to 48° and gravity to 9.81 m/s². Ask students to predict the vertical velocity and acceleration at the top.
2. Press Play. At the automatic pause, record the readings. Vertical velocity is zero, acceleration remains −9.81 m/s², and horizontal velocity is positive.
3. Change gravity to 3.71 m/s². Repeat with the same speed and angle. The pink dotted curve is the Earth reference. Record the new peak height and range. Ask why they change together.
4. Use the worksheet to explain the change with two measurements. Print or save as PDF before reloading. Ask students how the result would change if launch speed were doubled.
5. Open Mind map to discuss initial predictions. A learner's first choice is a discussion prompt. Do not use it alone for grading.

### Assignments

**Share setup** includes the experiment ID and parameter values only. On a hosted page, copy the generated URL. When working from extracted files, append the displayed fragment to the receiving device's own index.html address. Open the setup before class. Playback starts at the beginning. Neither notes nor answers travel with the link.

**Record reading** stores up to eight observations per lab in memory. Entries remain when controls change or you visit another lab. Reset restores controls and clears the current prediction display. The first recorded prediction remains on Mind map for the session. Reloading discards the lab notebook and prediction history. Print before leaving. Lesson results use tab session storage. Voice input requires browser support for on-device recognition and a language pack. Typed and multiple-choice paths are always available.

## Lab reference

| Experiment | Try this | What the model represents |
|---|---|---|
| Projectile motion | Compare Earth and lunar gravity at the same angle | Constant gravity without air resistance. Equal launch and landing height. Velocity and acceleration arrows have separate schematic scales. Playback uses normalized flight time. |
| Recursion & memory | Step factorial(4) down to n = 0 and back to 24 | Logical stack frames, pseudocode and return values. No arbitrary code execution or physical memory addresses. |
| Sorting | Compare insertion and bubble sort on reversed input | Counts adjacent comparisons and swaps. Indices start at zero. |
| Binary search | Compare the final target at sizes 15 and 30 | Sorted integers 1 through n. The target is always present. |
| Tangent & secant | Reduce h at x = −1 on the parabola | The green tangent has slope −2 even though the height is 1. Three preset functions. |
| Conditional sampling | Double group B from 20 to 40 with the same seed | 500 draws with replacement. Exactly 12 of the population of 100 belong to both groups. |
| Vector transformations | Rotate by 90 degrees, then double the scale | Rotation about the origin and uniform scaling. |
| Equal slices | Compare eighths and quarters | One highlighted sector in each equal-sized circle. |
| Gradient descent | Compare learning rates 0.5, 1 and 1.2 from x = 4 | Scalar loss x². Stop after 24 updates or the first iterate beyond ±1000. |
| Decision boundary | Change the intercept with slope fixed and noise zero | A manually controlled linear classifier evaluated on synthetic points. |
| Overfitting | Compare 5 and 24 bins with noise and seed fixed | Piecewise constant regression using training means. Independent synthetic test noise. Compare mean squared errors. |

## Deployment and verification

- From source, use Node.js 24 and npm ci. Run npm test, npm run classroom and npm run test:classroom. The browser suite uses Edge by default. BROWSER_CHANNEL can specify another installed Chromium channel. Publish the classroom folder only. The separate general-purpose build has different storage and integration settings.
- The classroom package includes its own scripts, styles, PDF.js bundle and PDF.js license. It needs no server process. Keep a known-good version in a separate folder for rollback. Recheck the deployment on managed devices after browser updates.
- For a hosted rollout, use the institution's access controls and HTTPS, disable directory listings, and test the share URL on a second device. Keep scripts, styles and index.html from the same release. A host content policy must allow local workers and the packaged PDF reader. Test PDF extraction, microphone permissions, worksheet printing, keyboard controls and session reset on the actual network.
- Keep names and sensitive information out of notes. Only use classroom materials approved for the activity. Printed worksheets, exported PDFs and browser print jobs can contain student text. Handle those copies under the institution's own retention process.
- Before wider use, have faculty review subject accuracy and translations. Test accessibility with actual assistive technology. Confirm privacy, procurement and support requirements with the institution. Assign a release owner and rehearse rollback. No school identity system, LMS grade transfer, central class roster, or independently audited accessibility certification is included.
