# Browser tests

Playwright checks that drive the built page the way a student would. They run
against the real bundle, not the source, so they catch build problems too.

These need `playwright-core`, which is not a dependency of the site itself:

```
npm i -D playwright-core
```

```
node tools/build-ledger.mjs
python3 -m http.server 8765 &          # serve the repo root
node tests/ledger.test.js              # the main regression sweep
node tests/simultaneous.test.js        # L&S x CDSS degree-shape rules
node tests/home.test.js                # the home page: first screen, work, nav, reveals, contact, phone
node tests/site.test.js                # the home page's résumé content and experience timeline
node tests/policy.test.js              # the 2026-27 L&S and CDSS college policy
node tests/casestudies.test.js         # every case study: template, drafts kept out of search, figure viewer
node tests/links.test.js               # every internal link, fragment and image on every page
node tests/simulator.test.js           # the Outer Banks model: determinism and reactivity
```

Each exits non-zero on failure, and fails on any console error or React
warning as well as on its own assertions.

`CHROME` at the top of each file points at the sandbox's Chromium. Change it if
your Playwright install lives elsewhere.

These live in the repo deliberately: they were kept in a scratch directory once
and were lost with the container, along with every regression they encoded.
