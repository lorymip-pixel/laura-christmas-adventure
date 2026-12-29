# L'Ultimo Tesoro — engineering instructions

## Product scope
This repository now hosts only the mobile-first secret faction assignment app for the tabletop game "L'Ultimo Tesoro". The former Christmas Phaser game is retired from the active project. Do not reintroduce its code or assets.

## Rules
- Keep the app static and compatible with GitHub Pages under a repository subpath.
- Use secure browser randomness only (`crypto.getRandomValues`); never use `Math.random` for faction assignment.
- Never expose the full faction list in the UI, URL, persistent browser storage, logs, or analytics.
- The current player's card must be cleared before advancing. On page backgrounding, hide and discard the current card.
- Keep the original faction card artwork unmodified at `assets/esploratore.png` and `assets/guardiano.png`. Do not fabricate replacements.
- Work on `agent/*` branches. Do not commit directly to `main`.
- Test counts for 5, 10, 15, 20, and 25 participants and verify every player appears exactly once.
- Do not claim real-device iPhone or Android verification unless performed on physical devices.

## Release
- Run `npm test` before proposing a PR.
- GitHub Pages deploys from GitHub Actions after merge to `main`.
- A missing original card image is a release blocker for the requested final design; document it accurately.
