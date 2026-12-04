/* The home page as a recruiter meets it: the 30-second facts are above the
   fold, every project is visible without interacting, nothing is left
   invisible by the reveal animations (with or without reduced motion), and
   the navigation, mobile menu and contact shortcuts work. */
const { chromium } = require('playwright-core');
const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const U = 'http://localhost:8765/index.html';
const bad = []; const ok = (c, m) => { console.log((c?'  ok    ':'  BUG   ')+m); if(!c)bad.push(m); };

(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const visit = async (opts = {}) => {
    const ctx = await b.newContext({ viewport: opts.viewport || { width: 1280, height: 900 },
      reducedMotion: opts.reducedMotion, permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage();
    const errs = [];
    p.on('pageerror', e => errs.push('PAGEERROR: ' + e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_/.test(m.text())) errs.push('CONSOLE: ' + m.text()); });
    await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(600);
    return { p, errs, ctx };
  };

  console.log('\n— the first screen answers who, what and what next —');
  let { p, errs, ctx } = await visit();
  const fold = await p.evaluate(() => {
    const seen = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
    const txt = [...document.querySelectorAll('.hero *')].filter(seen).map(e => e.textContent).join(' ');
    return { txt, cta: [...document.querySelectorAll('.hero-actions a')].filter(seen).map(a => a.getAttribute('href')) };
  });
  for (const s of ['Payton', 'Nguyen', 'Data Science', 'Cognitive Science', 'RSM US LLP', 'AI Solutions @ Berkeley', 'product management'])
    ok(fold.txt.includes(s), `above the fold: ${s}`);
  ok(fold.cta.includes('#work') && fold.cta.includes('#contact'), `both calls to action are visible (${fold.cta})`);
  ok(await p.locator('.nav-cta[href="assets/resume.pdf"]').isVisible(), 'résumé is one click from anywhere');

  console.log('\n— every project is on the page, not behind a control —');
  const cards = await p.locator('#work .card').evaluateAll(els => els.map(e => ({
    title: e.querySelector('.card-title').textContent.trim(),
    href: e.querySelector('.card-title a').getAttribute('href'),
    desc: e.querySelector('.card-desc').textContent.trim().length })));
  const want = ['AI Solutions @ Berkeley', 'Life360', 'Squarelink AI', 'Degree Ledger', 'Public Court Demand Simulation'];
  ok(JSON.stringify(cards.map(c => c.title)) === JSON.stringify(want), `the five featured projects, in order (${cards.map(c=>c.title).join(' · ')})`);
  ok(cards.every(c => c.desc > 60), 'each has a real description');
  for (const c of cards) {
    const st = await p.evaluate(async u => (await fetch(u)).status, c.href);
    ok(st === 200, `  ${c.title} → ${c.href} (${st})`);
  }
  const more = await p.locator('.index-row').evaluateAll(els => els.map(a => a.getAttribute('href')));
  ok(more.length === 3, `three further analyses listed (${more.join(', ')})`);
  ok(!/Eightfold/i.test(await p.locator('body').innerText()), 'no client is claimed that the club did not work with');

  console.log('\n— the Berkeley banner and logo band —');
  ok((await p.locator('.now-banner').getAttribute('href')) === 'life360.html', 'the "Now" banner links to the Life360 case study');
  const logos = await p.locator('.logos li').evaluateAll(els => els.map(li => ({
    name: li.querySelector('.who b').textContent,
    img: li.querySelector('img') ? li.querySelector('img').complete && li.querySelector('img').naturalWidth > 0 : null })));
  ok(logos.length === 5, `five organisations in the logo band (${logos.map(l => l.name).join(' · ')})`);
  ok(logos.every(l => l.img !== false), 'every logo image loads');
  ok(await p.evaluate(() => getComputedStyle(document.querySelector('.hero')).backgroundColor) === 'rgb(0, 38, 118)', 'the hero is Berkeley Blue');

  console.log('\n— a whole card is a single, named link —');
  const card = p.locator('#work .card').nth(3);
  await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const box = await card.locator('.card-media').boundingBox();
  await p.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await p.waitForURL(/degree-ledger-case-study/, { timeout: 5000 }).catch(() => {});
  ok(/degree-ledger-case-study/.test(p.url()), 'clicking the image opens the case study');
  await p.goto(U, { waitUntil: 'networkidle' }); await p.waitForTimeout(400);

  console.log('\n— the navigation indicator follows the reader —');
  await p.evaluate(() => document.querySelector('#background').scrollIntoView());
  /* Smooth scrolling takes longer the further it goes; wait for the result. */
  await p.waitForFunction(() => document.querySelector('.nav-links a.is-active')?.textContent === 'Experience',
    null, { timeout: 4000 }).catch(() => {});
  const active = await p.locator('.nav-links a.is-active').innerText().catch(() => '');
  ok(active === 'Experience', `scrolling to Experience marks it active (${active})`);
  /* The indicator glides, so wait for it to settle rather than guess a delay. */
  const under = await p.waitForFunction(() => {
    const i = document.querySelector('.nav-indicator'), a = document.querySelector('.nav-links a.is-active');
    if (!a || !i.classList.contains('is-on')) return false;
    const r1 = i.getBoundingClientRect(), r2 = a.getBoundingClientRect();
    return r1.width > 10 && r1.left >= r2.left - 1 && r1.right <= r2.right + 1;
  }, null, { timeout: 3000 }).then(() => true, () => false);
  ok(under, 'and the indicator sits under it');

  console.log('\n— nothing is left invisible —');
  const n = await p.locator('[data-reveal]').count();
  for (let i = 0; i < n; i++) {
    await p.evaluate(k => document.querySelectorAll('[data-reveal]')[k].scrollIntoView({ block: 'center' }), i);
    await p.waitForTimeout(120);
  }
  await p.waitForTimeout(1300);
  const hidden = await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')]
    .filter(el => parseFloat(getComputedStyle(el).opacity) < 0.05).map(el => el.className || el.tagName));
  ok(hidden.length === 0, `all ${n} revealed blocks visible after a read-through${hidden.length ? ': ' + hidden.join(', ') : ''}`);

  console.log('\n— contact shortcuts —');
  await p.locator('[data-copy]').click(); await p.waitForTimeout(150);
  ok((await p.locator('[data-copy]').innerText()) === 'Copied', 'copy-email confirms');
  ok((await p.evaluate(() => navigator.clipboard.readText())) === 'paytonnguyen@berkeley.edu', 'and the clipboard holds the address');
  ok(/copied/.test(await p.locator('#copy-status').innerText()), 'and announces it to screen readers');
  const contact = await p.locator('#contact a').evaluateAll(as => as.map(a => a.getAttribute('href')));
  for (const h of ['mailto:paytonnguyen@berkeley.edu', 'https://www.linkedin.com/in/payton-nguyen-berkeley', 'https://github.com/paytonnguyen-creator', 'assets/resume.pdf'])
    ok(contact.includes(h), `contact links to ${h}`);
  ok(errs.length === 0, `no script errors${errs.length ? ': ' + errs.join('; ') : ''}`);
  await ctx.close();

  console.log('\n— reduced motion —');
  ({ p, errs, ctx } = await visit({ reducedMotion: 'reduce' }));
  const rm = await p.evaluate(() => ({
    hidden: [...document.querySelectorAll('[data-reveal]')].filter(el => parseFloat(getComputedStyle(el).opacity) < 0.05).length,
    motion: document.documentElement.classList.contains('has-motion') || document.documentElement.classList.contains('intro'),
    smooth: getComputedStyle(document.documentElement).scrollBehavior,
  }));
  ok(rm.hidden === 0, `nothing hidden (${rm.hidden})`);
  ok(!rm.motion, 'no motion classes are applied');
  ok(rm.smooth !== 'smooth', `no smooth scrolling (${rm.smooth})`);
  ok(errs.length === 0, `no script errors${errs.length ? ': ' + errs.join('; ') : ''}`);
  await ctx.close();

  console.log('\n— phone —');
  ({ p, errs, ctx } = await visit({ viewport: { width: 390, height: 844 } }));
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(over <= 0, `no horizontal scroll at 390px (${over}px)`);
  const tiny = await p.evaluate(() => [...document.querySelectorAll('body *')].filter(el =>
    [...el.childNodes].some(t => t.nodeType === 3 && t.textContent.trim()) && !el.closest('svg') &&
    el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 12).map(el => el.className || el.tagName));
  ok(tiny.length === 0, `no text under 12px${tiny.length ? ': ' + tiny.slice(0, 5).join(', ') : ''}`);
  const toggle = p.locator('.nav-toggle');
  ok(await toggle.isVisible(), 'the menu button shows');
  await toggle.click(); await p.waitForTimeout(450);
  ok((await toggle.getAttribute('aria-expanded')) === 'true' && await p.locator('.nav-links a[href="#work"]').isVisible(), 'it opens the menu');
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  ok((await toggle.getAttribute('aria-expanded')) === 'false', 'Escape closes it');
  await toggle.click(); await p.waitForTimeout(450);
  await p.locator('.nav-links a[href="#contact"]').click(); await p.waitForTimeout(300);
  ok((await toggle.getAttribute('aria-expanded')) === 'false', 'following a link closes it');
  /* Smooth scrolling the full page takes a couple of seconds on a phone. */
  const landed = await p.waitForFunction(() => Math.abs(document.querySelector('#contact').getBoundingClientRect().top) < 200,
    null, { timeout: 5000 }).then(() => true, () => false);
  ok(landed, 'and lands on the section');
  ok(errs.length === 0, `no script errors${errs.length ? ': ' + errs.join('; ') : ''}`);
  await ctx.close();

  console.log(bad.length ? `\n${bad.length} PROBLEM(S)` : '\nall checks passed');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
