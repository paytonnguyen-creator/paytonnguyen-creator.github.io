/* Link-preview cards (1200×630) for every page, in the site's own type and
   colours. Each subtitle quotes only figures already on that page.
   Serve the repo root on :8765, then:  node tools/og-cards.js
   Needs playwright-core; CHROME points at the sandbox's Chromium. */
const path = require('path');
const { chromium } = require('playwright-core');
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const OUT = path.join(__dirname, '..', 'assets', 'og');
const cards = [
  ['home', 'Payton Nguyen', 'Product, analytics & AI strategy · UC Berkeley Data Science & Cognitive Science', '#f7f6f2', '#0b0b0c', '#1f3dff', 'Portfolio'],
  ['ai-solutions-berkeley', 'Building AI Solutions @ Berkeley', 'Cofounding a student AI consultancy and scoping its client work', '#f7f6f2', '#0b0b0c', '#1f3dff', 'Case study'],
  ['life360', 'Life360 × AI Solutions @ Berkeley', 'Client engagement · AI consulting', '#0d0e12', '#ffffff', '#8d9eff', 'Case study'],
  ['squarelink-ai', 'Squarelink AI × AI Solutions @ Berkeley', 'Previous client engagement · AI consulting', '#1f3dff', '#ffffff', '#ffffff', 'Case study'],
  ['degree-ledger-case-study', 'Degree Ledger', 'A requirement tracker for every L&S and CDSS major and minor', '#ffffff', '#0b0b0c', '#1f3dff', 'Case study'],
  ['pickleball-court-demand', 'The pickleball bottleneck', '843,581 simulated court visits · real NOAA weather', '#e9efe8', '#0b0b0c', '#1d5b3c', 'Case study'],
  ['case-study', 'Why 62% of customers never came back', 'A retention analysis of 23,570 real CDNOW customers', '#f7f6f2', '#0b0b0c', '#1f3dff', 'Case study'],
  ['ai-support-automation', "The 92% that wasn't", 'Benchmark accuracy is not business value', '#f7f6f2', '#0b0b0c', '#1f3dff', 'Case study'],
];
(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  for (const [slug, title, sub, bg, fg, acc, kind] of cards) {
    await p.goto('http://localhost:8765/assets/fonts/fonts.css');
    await p.setContent(`<!doctype html><html><head><base href="http://localhost:8765/assets/fonts/"><link rel="stylesheet" href="fonts.css"><style>
      body{margin:0;width:1200px;height:630px;background:${bg};color:${fg};font-family:'IBM Plex Sans';display:flex;flex-direction:column;justify-content:space-between;padding:64px 72px;box-sizing:border-box}
      .k{font:500 22px 'IBM Plex Mono';letter-spacing:.08em;text-transform:uppercase;color:${acc}}
      h1{font:800 ${title.length>26?84:112}px/.95 Archivo;font-variation-settings:'wdth' 112;letter-spacing:-.045em;margin:0;max-width:1000px}
      h1 i{font-style:normal;color:${acc}}
      .f{display:flex;justify-content:space-between;align-items:end;font-size:26px;opacity:.85;gap:40px}
      .f b{font:800 26px Archivo;opacity:1}
    </style></head><body><div class="k">${kind} — Payton Nguyen</div><h1>${title}<i>.</i></h1><div class="f"><span>${sub}</span><b>PN</b></div></body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(200);
    await p.screenshot({ path: path.join(OUT, `${slug}.png`) });
  }
  await b.close();
})();
