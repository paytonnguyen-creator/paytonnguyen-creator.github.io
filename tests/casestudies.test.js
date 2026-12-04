/* Every case study page: that it loads clean, that every figure is actually
   there, that the figure viewer works by mouse and keyboard, and that the
   pages built on the ten-section template have a working contents rail.
   Pages that are still mostly "To be added" placeholders are kept out of
   search (noindex, and absent from sitemap.xml) until the real content is in. */
const { chromium } = require('playwright-core');
const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const BASE = 'http://localhost:8765/';
const SECTIONS = ['overview','problem','objectives','role','research','approach','tools','deliverables','results','takeaways'];
const DRAFTS = ['ai-solutions-berkeley.html', 'life360.html', 'squarelink-ai.html'];
const TEMPLATED = [...DRAFTS, 'degree-ledger-case-study.html'];
const PAGES = [
  ['ai-solutions-berkeley.html', 0],
  ['life360.html', 0],
  ['squarelink-ai.html', 0],
  ['degree-ledger-case-study.html', 0],
  ['outer-banks-release-strategy.html', 0],
  ['case-study.html', 6],
  ['ai-support-automation.html', 8],
  ['pickleball-court-demand.html', 7],
];
const bad = []; const ok = (c, m) => { console.log((c?'  ok    ':'  BUG   ')+m); if(!c)bad.push(m); };
(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const sitemap = await (await fetch(BASE + 'sitemap.xml')).text();
  for (const [page, charts] of PAGES) {
    console.log(`\n— ${page} —`);
    const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
    const errs = [], net = [];
    p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
    p.on('console', m => { const t = m.text();
      if (m.type()==='error' && !/fonts\.googleapis|favicon/.test(t)) errs.push('CONSOLE: '+t); });
    p.on('response', r => { if (r.status()>=400 && !/favicon|fonts\.g/.test(r.url())) net.push(r.status()+' '+r.url()); });
    await p.route('https://fonts.googleapis.com/**', r => r.fulfill({status:200,contentType:'text/css',body:''}));
    await p.goto(BASE+page, { waitUntil:'networkidle' });
    await p.waitForTimeout(1200);

    ok(errs.length === 0, `no script errors${errs.length?': '+errs.join('; '):''}`);
    ok(net.length === 0, `every asset loads${net.length?': '+net.join('; '):''}`);
    /* The viewer's own <img> is chrome, not page content: it is empty until a
       figure is opened, and decorative once it is, because the caption beside
       it carries the description. */
    /* A loading="lazy" image below the fold has not fetched yet by design;
       bring each into view before calling it broken. */
    const total = await p.locator('img:not(.fv-img)').count();
    for (let i = 0; i < total; i++) {
      await p.locator('img:not(.fv-img)').nth(i).scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
      await p.waitForTimeout(150);
    }
    await p.waitForTimeout(600);
    await p.evaluate(() => scrollTo(0, 0));
    const imgs = await p.evaluate(() => {
      const content = [...document.images].filter(i => !i.classList.contains('fv-img'));
      return {
        n: content.length,
        broken: content.filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.getAttribute('src')),
        noAlt: content.filter(i=>!i.alt).map(i=>i.getAttribute('src')),
      };
    });
    ok(imgs.broken.length === 0, `no broken images (${imgs.n} total)${imgs.broken.length?': '+imgs.broken.join(', '):''}`);
    ok(imgs.noAlt.length === 0, `every image describes itself${imgs.noAlt.length?': '+imgs.noAlt.join(', '):''}`);
    const over = await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
    ok(over <= 0, `no horizontal scroll (${over}px)`);

    /* Shared chrome: the same nav, a way back, and a way on to the next project. */
    ok(await p.locator('.nav-links a[href="index.html#work"]').count() === 1, 'the site nav is present');
    const next = await p.locator('.cs-next a').first().getAttribute('href').catch(() => null);
    const nextSt = next ? await p.evaluate(async u => (await fetch(u)).status, next) : 0;
    ok(nextSt === 200, `next project → ${next} (${nextSt})`);

    const noindex = await p.locator('meta[name="robots"][content*="noindex"]').count() === 1;
    const draft = DRAFTS.includes(page);
    ok(noindex === draft, draft ? 'placeholder page is kept out of search' : 'page is indexable');
    ok(sitemap.includes('/' + page) !== draft, draft ? '  and absent from the sitemap' : '  and listed in the sitemap');

    if (TEMPLATED.includes(page)) {
      const ids = await p.locator('.cs-section').evaluateAll(els => els.map(e => e.id));
      ok(JSON.stringify(ids) === JSON.stringify(SECTIONS), `all ten sections, in order (${ids.length})`);
      const toc = await p.locator('.cs-toc a').evaluateAll(as => as.map(a => a.getAttribute('href').slice(1)));
      ok(JSON.stringify(toc) === JSON.stringify(SECTIONS), 'the contents rail lists each one');
      await p.locator('.cs-toc a[href="#results"]').click();
      const marked = await p.waitForFunction(() => document.querySelector('.cs-toc a[href="#results"]').classList.contains('is-active'),
        null, { timeout: 4000 }).then(() => true, () => false);
      ok(marked, 'and marks where the reader is');
      /* Placeholders must say so plainly; nothing on these pages may pass a gap off as fact. */
      const ph = await p.locator('.ph').evaluateAll(els => els.every(e => /To be added/.test(e.textContent)));
      ok(ph, 'every placeholder is labelled "To be added"');
    }

    const n = await p.locator('.chart img').count();
    ok(n === charts, `${charts} expandable figures (${n})`);

    if (charts) {
      await p.locator('.chart img').first().click();
      await p.waitForTimeout(350);
      ok(await p.locator('.fv.is-open').count() === 1, 'clicking a figure opens the viewer');
      const shown = await p.locator('.fv-img').getAttribute('src');
      ok(!!shown && /\.svg$/.test(shown), `showing the figure itself (${(shown||'').split('/').pop()})`);
      ok((await p.locator('.fv-cap').innerText()).length > 20, 'with its description as a caption');
      const locked = await p.evaluate(()=>getComputedStyle(document.body).overflow);
      ok(locked === 'hidden', 'and the page behind it stops scrolling');
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      ok(await p.locator('.fv.is-open').count() === 0, 'Escape closes it');
      ok(await p.evaluate(()=>getComputedStyle(document.body).overflow) !== 'hidden', 'and scrolling comes back');

      await p.locator('.chart img').first().focus();
      await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      ok(await p.locator('.fv.is-open').count() === 1, 'a figure opens from the keyboard too');
      await p.locator('.fv-close').click(); await p.waitForTimeout(250);
      ok(await p.locator('.fv.is-open').count() === 0, 'and the close button works');
    }
    await p.close();
  }
  console.log(bad.length?`\n${bad.length} PROBLEM(S)`:'\nall checks passed');
  await b.close(); process.exit(bad.length?1:0);
})();
