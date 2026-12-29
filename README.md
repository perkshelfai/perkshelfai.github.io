# PerkShelf

A small static list of official Claude, ChatGPT and Gemini trials and offers.

- Edit offers and the X account in `offers.js`. Offers with an end date hide themselves once it passes.
- Re-check every offer on the provider's own page regularly, then update `checked`.
- The follow, post link and repost steps are in `gate.js`. Set `unlock: false` in `offers.js` to turn them off.
  They run in the browser, so they can be skipped, and they can't confirm a follow or repost.
- Run locally: `python -m http.server 8000`, then open http://localhost:8000
- Test: `node --test`

All paths are relative, so it works from a sub-folder on any static host.

After changing a CSS, JS or icon file, raise the `?v=` number in `index.html` so browsers don’t use old cached files.
