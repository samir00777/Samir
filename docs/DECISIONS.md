# Decisions

Choices made while building this site, newest last. Each one says what was decided and why.

| #   | Decision                                                             | Why                                                                                                                                                                                            |
| --- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Work is committed straight to `main`, one commit per finished piece. | Samir asked for this. It replaces the plan of one pull request per phase.                                                                                                                      |
| 2   | TypeScript 6.0 and ESLint 9, not the newest majors.                  | `typescript-eslint` supports TypeScript below 6.1, and the React, import and accessibility plugins of `eslint-config-next` support ESLint 9 at most.                                           |
| 3   | Clash Display is downloaded at install time and ignored by Git.      | Its licence allows self-hosting on your own site, but not sharing the files through a repository or changing them (so no subsetting). Geist is open source and comes from its npm package.     |
| 4   | Pages render per request instead of at build time.                   | A security policy with nonces and static pages exclude each other: every response needs a fresh nonce. The policy was the stricter requirement. Content stays in memory, so rendering is fast. |
| 5   | `/api/ask` has its own entry file, `api/ask.py`, with the same app.  | Vercel sets time limits per file, and answers from a language model need 30 seconds while everything else gets 10.                                                                             |
