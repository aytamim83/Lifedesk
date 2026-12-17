# BugNex - Programming Learning & Debugging Platform

BugNex is a local-first learning and debugging platform for beginner, intermediate, advanced, and professional programmers. It supports C, C++, Java, and Python execution with custom stdin, local rule-based line explanations, a searchable error library, learning topics, level-tagged debugging challenges, and a personal growth report. Email profiles and debugging history are stored only in this browser.

## Learning and analysis features

- Choose an experience level in the debugger to control advanced advisory categories and explanation depth; foundational diagnostics remain visible.
- Switch finding explanations between English and Bangla.
- Review findings labeled as a detected pattern or a potential issue. These are heuristics, not compiler diagnostics.
- Run submitted C, C++, Java, and Python programs using Wandbox with optional custom stdin.
- Get four-part local explanation cards for recognized source patterns and compiler/runtime failures, including the diagnosis, underlying concept, line-specific repair guidance, and before/after example.
- Successful runs include a line-by-line static logic trace for branches, loops, input/output, and recognizable variable changes. Literal loop examples are bounded; input-dependent runtime values are not guessed.
- Compare optional expected output and get a first-difference explanation. All explanation content is deterministic, browser-local, and generated without an AI API; execution still goes through Wandbox.
- Professional-level checks may flag possible secret exposure, dynamic execution, SQL string construction, performance, or maintainability concerns. They are advisory signals, not a complete security audit or correctness guarantee.
- The Debugger includes a step-by-step Line Execution Visualizer, and the separate Code Flow Lab uses the same bounded, hand-written tracer for a limited subset of C, C++, Python, and Java. They do not compile or execute user code. Unknown values/syntax, loops over 100 iterations, or traces over 500 steps stop with an explicit unsupported message; a trace is not a full language interpreter. The original source walkthrough remains a static line navigator.
- The debugger's quick C++ samples, saved snippets, explanation-language preference, editor font size, and optional feedback draft are stored in this browser. Trace state can be copied locally, and keyboard arrows step the visualizer when focus is outside text inputs/editors. Reset Local Data removes BugNex-prefixed localStorage entries after confirmation.
- Interview Preparation includes 21 original questions across C, C++, Python, Java, DSA, OOP, and programming fundamentals. Difficulty filters, randomized sets, a 90-second question timer, hints, feedback, incorrect-answer review, and attempt scores are stored locally. Written answers are self-assessed against a model answer; free-text answers are not automatically graded.
- Coding Speed Test offers 1-, 3-, and 5-minute code transcription tests in all four languages. Accuracy compares each typed character at its target position. WPM is correctly typed characters divided by five and elapsed minutes; completion is correctly typed target characters divided by target length. Test history and personal bests stay in this browser.
- Debug findings include a Quick/Detailed/Expert depth selector and structured root-cause, language-semantics, impact, source-line, repair, alternative, prevention, and related-concept details in English or Bangla. Rule-based findings remain explicitly heuristic; a potential pattern is not represented as a confirmed compiler error.
- The dashboard and developer progression calculate review, challenge, lesson, and quiz activity from this browser's local storage.
- Challenges are tagged by experience level. Solves, quiz attempts, and personal high scores are stored locally and are never published.
- Personal bug notes are searchable and editable in the browser, scoped to the active local email profile.
- Interview attempts use `bugnex-interview-results`; missed question IDs use `bugnex-interview-incorrect`. Speed-test history and bests use `bugnex-speed-history` and `bugnex-speed-best`. These keys are local to the current browser and device.
- The playground switches language starter templates until you edit the snippet; custom code remains saved locally.
- The debugger compares optional expected output, creates share URLs for language/code/stdin, and downloads Markdown review reports. Shared URLs include code and input, so never put secrets in them.
- Starter templates for C, C++, Python, and Java are available in both editors. `Ctrl+Enter` / `Cmd+Enter` runs the debugger; `Ctrl+S` / `Cmd+S` saves a playground snippet.
- Bug of the Day deterministically selects from the built-in challenge set using the local calendar day. Settings can export and restore this browser's BugNex localStorage data as JSON.
- Weak Areas & Next Focus summarizes the active local profile's clean-run rates and detected review patterns, challenge quiz attempts, and unstarted learning topics. The 12-topic DSA guide includes searchable categories, modern C++ examples, debugger handoff, active-line highlighting, and animated, step-controlled traces for two pointers, binary search, bubble/selection/insertion/merge sort, stacks, queues, linked lists, recursion, sliding windows, hashing, and BFS/DFS. Guide examples and animations run entirely in the browser; using the debugger's Run action is separate.
- A small installable app shell is cached for offline use. Code execution still uses `/api/submit` when online; the service worker does not intercept that endpoint.

Static hints and line explanations are generated locally in the browser without an AI service. When the user submits code, the Vercel function sends it and its stdin to Wandbox for compilation and execution. Do not submit secrets or personal data. The separate playground remains a local editor and does not execute code.

The email entered in **Continue** is only a local profile label. It is not verified and does not protect data: anyone using this browser can enter the same email to view that profile's history. History is kept in `localStorage` on this device and does not sync to other browsers.

## Code execution setup

The `/api/submit` Vercel function supports C, C++, Java, and Python, accepts up to 30,000 code characters and 10,000 stdin characters, and applies request timeouts. It retrieves Wandbox's active compiler list and selects a compiler for each language. Java submissions are normalized to a `Main` class and made non-public to match Wandbox's `prog.java` filename.

Wandbox's public compile API is used without an API key. No execution-related environment variables or Gemini, OpenAI, or other AI API keys are required.

For local Vercel-compatible development, run:

```powershell
npx vercel dev
```

No execution API environment variables need to be added in Vercel. The route and public compiler service must be reachable from the deployment.

The dashboard's clean-run rate, top language, coding streak, recent local reviews, review count, and activity chart use the current local email profile's browser history. Bug notes, developer progression, quiz history, and personal high scores are also calculated or stored locally without backend calls.

## Local profile and debugging history

- **Continue** stores the normalized email in `localStorage` as `bugnex_user_email`; it does not send any email.
- Review records are stored in browser `localStorage` under an email-specific key. The latest 50 reviews are retained; history can be searched, deleted, and cleared in the app.
- Personal bug notes use a separate email-specific localStorage key. Challenge solves, completed lessons, and quiz attempts are stored locally for progression and personal score summaries.
- Closing the browser does not remove local data, but clearing site data or changing browsers/devices does. Local profiles are not verified or private: anyone using the same browser can enter the same email and view its saved history. Do not store secrets or sensitive code.

## Run locally

The Vercel API route is needed for code execution. From the project folder:

```powershell
npx vercel dev
```

Open the local URL printed by Vercel CLI. A basic static server can still preview the pages, but `/api/submit` will not execute there. Hash navigation such as `#debugger` works without server route rewrites.

## GitHub Pages

The app uses relative assets and detects the `/Bugnex/` project path case-insensitively. Static hosts such as GitHub Pages cannot serve `/api/submit`; use Vercel or another host with a compatible serverless function for code execution. The debugger, local history, error library, learning center, challenges, playground, about, developer, and contact features remain available.

## Manual verification checklist

After deploying the Vercel function:

1. Choose **Continue**, enter an email with mixed casing and surrounding spaces, and verify the stored `bugnex_user_email` is trimmed and lowercase.
2. Confirm no email is sent and the profile restores after reloading the browser.
3. Run code with and without stdin; confirm execution output, errors, main lines, and line explanations still appear.
4. With a local profile selected, run successful and failing programs and confirm both are saved to local history.
5. Search, delete, and clear history; confirm the latest 50 items are retained.
6. Switch to a different email and verify its local history is separate; switch back and verify the first profile's history remains.
7. Clear the local profile and confirm code execution remains available while history asks for an email profile.
8. Create, filter, edit, resolve, and delete bug notes; confirm another local email profile has a separate list.
9. Complete lessons and challenges, then confirm local XP, achievements, quiz history, and personal high scores update.
10. Switch playground languages before editing and confirm templates change; edit the code and confirm switching languages preserves it.
11. Test mobile navigation and the local profile menu.
12. Open Code Flow Lab and verify a supported example advances through bounded loop/function/array state, and unsupported syntax yields no fabricated result.
13. Complete multiple-choice and written interview questions, then reload and verify attempt history and incorrect-answer review persist.
14. Complete a short coding-speed test, reload, and confirm its WPM/accuracy history and duration-specific best persist.
15. Load each quick sample, save/load/delete a snippet, switch explanation languages, and verify trace reset, arrow-key controls, copied trace state, font sizing, local feedback drafts, and confirmed local-data reset.

Core execution, analyzer, local history, and personal progress use no database or cloud-account credentials. Code submission still requires the Wandbox execution route described above.
