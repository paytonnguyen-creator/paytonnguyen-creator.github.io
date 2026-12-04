/* The court-demand case study's interactive findings: the tabs behave like
   tabs (mouse and keyboard), every bar prints its value and explains itself
   on hover or focus, each chart is labelled, and without JavaScript every
   panel is simply shown. The numbers must match the write-up on the page. */
const { chromium } = require('playwright-core');
const CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const U = 'http://localhost:8765/pickleball-court-demand.html';
const bad = []; const ok = (c, m) => { console.log((c?'  ok    ':'  BUG   ')+m); if(!c)bad.push(m); };

(async () => {
  const b = await chromium.launch({ executablePath: CHROME });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(U, { waitUntil: 'networkidle' });

  console.log('\n— tabs —');
  const tabs = p.locator('#explore [role="tab"]');
  ok(await tabs.count() === 4, 'four views');
  const visible = () => p.evaluate(() => [...document.querySelectorAll('#explore [role="tabpanel"]')].filter(x => !x.hidden).map(x => x.id));
  ok(JSON.stringify(await visible()) === '["panel-policy"]', 'one panel shows at a time');
  await tabs.nth(2).click();
  ok(JSON.stringify(await visible()) === '["panel-daylight"]', 'clicking a tab switches the panel');
  await tabs.nth(2).focus(); await p.keyboard.press('ArrowRight');
  ok(JSON.stringify(await visible()) === '["panel-model"]' && await p.evaluate(() => document.activeElement.id) === 'tab-model', 'arrow keys move between tabs');
  await p.keyboard.press('ArrowRight');
  ok(JSON.stringify(await visible()) === '["panel-policy"]', 'and wrap around');
  await p.keyboard.press('End');
  ok(await p.evaluate(() => document.activeElement.getAttribute('aria-selected')) === 'true' && JSON.stringify(await visible()) === '["panel-model"]', 'End jumps to the last tab');

  console.log('\n— bars —');
  const bars = await p.evaluate(() => [...document.querySelectorAll('#explore .bar')].map(b => ({
    label: b.querySelector('.bar-label').textContent, val: b.querySelector('.bar-val').textContent,
    tip: b.querySelector('.bar-tip').textContent.length, focusable: b.tabIndex === 0 })));
  ok(bars.length === 18, `eighteen bars (${bars.length})`);
  ok(bars.every(x => x.val && x.tip >= 8 && x.focusable), 'each prints its value, has a tooltip, and takes keyboard focus');
  const page = await p.evaluate(() => document.querySelector('main').innerHTML); // includes figure alt text
  for (const v of ['11.9', '10.0', '9.7', '7.5', '17.5%', '8.9%', '5.0%', '7.3', '4.1', '7.7%', '38.8%', '13.9', '8.0', '3.46', '3.86', '2.54', '3.09', '2.18'])
    ok(page.split(v).length > 2, `${v} also appears in the write-up or its figures`);
  const tip = p.locator('#panel-model .bar').nth(3);
  await tip.hover();
  await p.waitForFunction(() => getComputedStyle(document.querySelectorAll('#panel-model .bar-tip')[3]).opacity > .9, null, { timeout: 2000 }).catch(() => {});
  ok(await p.evaluate(() => getComputedStyle(document.querySelectorAll('#panel-model .bar-tip')[3]).opacity > .9), 'hovering a bar shows its tooltip');
  await p.mouse.move(5, 5);
  await tabs.nth(0).click(); await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.closest('#panel-policy') !== null), 'Tab moves into the panel');
  const labelled = await p.evaluate(() => [...document.querySelectorAll('#explore .bchart')].every(f =>
    f.querySelector('.bchart-title').textContent && f.querySelector('.bars-axis-label').textContent && f.querySelectorAll('.bars-ticks span').length >= 3));
  ok(labelled, 'every chart has a title, an axis label and ticks');
  ok(await p.evaluate(() => [...document.querySelectorAll('#explore .bchart')].every(f => f.querySelectorAll('.bar').length < 3 || f.querySelector('.bchart-legend') || ![...f.querySelectorAll('.bar')].some(b => b.className !== f.querySelector('.bar').className))),
    'charts that use more than one colour have a legend');
  ok(errs.length === 0, `no script errors${errs.length ? ': ' + errs.join('; ') : ''}`);
  await ctx.close();

  console.log('\n— without JavaScript —');
  const nojs = await b.newContext({ javaScriptEnabled: false });
  const q = await nojs.newPage(); await q.goto(U);
  const st = await q.evaluate(() => ({ panels: [...document.querySelectorAll('#explore [role="tabpanel"]')].filter(x => !x.hidden && x.offsetHeight > 0).length,
    tabs: document.querySelector('#explore .tab-list').offsetHeight }));
  ok(st.panels === 4, `every panel is shown (${st.panels})`);
  ok(st.tabs === 0, 'and the inert tab buttons are hidden');
  await nojs.close();

  console.log('\n— phone —');
  const ph = await b.newContext({ viewport: { width: 375, height: 800 } });
  const r = await ph.newPage(); await r.goto(U, { waitUntil: 'networkidle' });
  ok(await r.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, 'no horizontal scroll at 375px');
  await ph.close();

  console.log(bad.length ? `\n${bad.length} PROBLEM(S)` : '\nall checks passed');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
