# PILOT: running PYTHINK in sessions and improving it from real use

The goal is to find out which exercises, tests, hints and prediction questions actually work, so the rubric can be improved with evidence instead of guesses.

## How a session works
1. Give learners the link and a **session code** (for example `CLASS-A`).
2. Each learner opens **PILOT**, enters the code and clicks **JOIN THE PILOT**. Joining is optional and can be paused or deleted at any time.
3. They work as normal. At the end they click **EXPORT MY FILE** and send you the `.json` file (email, shared folder, LMS upload).
4. You open **/#/insights**, load all the files at once, and read the report. Nothing is uploaded; analysis happens in your browser.

## What is recorded (and what is not)
| Recorded | Not recorded |
|---|---|
| Exercise checks: pass or fail, which test numbers failed, error type, attempt number, hints used | Name, email, IP address, device details |
| Hint opens and solution views | The learner's code (unless they tick the extra box) |
| Prediction answers (which option, right or wrong) | What they type in the recall text boxes |
| Recall self-ratings (yes / not yet) | Anything while the pilot is not joined |

Learners are identified only by a random ID created in their browser. Deleting pilot data removes the ID too.

## Reading the Insights page
The "look at these first" list flags, with at least 3 learners per item:
- **HARD**: under 40% cleared. Unclear prompt, or a step that is too big.
- **SOLUTION PEEKED**: over half viewed the solution. Hints are not doing their job.
- **TOO EASY**: over 80% pass on the first try. Raise the level or sharpen the trap.
- **ONE TEST FAILS MOST**: a single test accounts for over half the failed checks. Is it fair, and does a hint point at it?
- **MISLEADING? / NOT DISCRIMINATING** (predictions): under 35% or over 95% correct.
- **NOT YET** (recall): over half say they could not answer.

These are prompts to look, not verdicts. A "hard" exercise may be right for a stretch task. With fewer than 3 learners per item, nothing is flagged.

## Improving the rubric: the loop
1. Run a session of at least 8 to 10 learners (flags are weak below that).
2. Fix the top flagged items: reword the prompt, add a hint aimed at the most-failed test, split a big step, change a distractor.
3. Re-run the checks (`npm test`) and push.
4. Run the next session and compare the same items. Keep a note of what you changed and why.

If you want to see failing code, ask learners to tick "include my code" in a session where you have told them why. It is the fastest way to find confusing tests, and it is off by default.

## Before you run it with real people
- Tell learners what is collected (the PILOT page does) and that joining is optional.
- **Under-18s or a school/organisation:** get the consent your institution requires. Exported files are personal-data-adjacent (anonymous ID plus behaviour); store them securely and delete them when the analysis is done.
- This is a sample for improving a course, not a measurement of individuals. Do not use it for grading people.

## Later: collecting automatically
Set `APP_CONFIG.telemetryEndpoint` to a URL that accepts `POST` JSON `{v, learner, session, events[]}`. Opted-in learners then send events in batches. Keep the same consent rules. See DEPLOYMENT.md.
