# PerkShelf

A small static list of official Claude, ChatGPT and Gemini trials and offers.

- Edit offers and the X account in `offers.js`. Offers with an end date hide themselves once it passes.
- Re-check every offer on the provider's own page regularly, then update `checked`.
- The follow, post link and repost steps are in `gate.js`. Set `unlock: false` in `offers.js` to turn them off.
  They run in the browser, so they can be skipped, and they can't confirm a follow or repost.
- Everyone in `people` has their own page (`/1`, `/2`, ...) that uses their X account.
- After changing any file, run `node build.js` and commit the result. It writes the personal
  pages and versions the file links so browsers don't use old copies.
- Run locally: `python -m http.server 8000`, then open http://localhost:8000
- Test: `node --test`

`404.html` expects the site to be at the top of its address, not in a sub-folder.
