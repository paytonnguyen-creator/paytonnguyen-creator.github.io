/* Shared behaviour for every portfolio page. Each feature checks for its own
   markup, so a page only pays for what it uses. Nothing here is required to
   read the content: without JavaScript every section, row and figure is
   visible, and under prefers-reduced-motion nothing moves. */
(() => {
  'use strict';

  const init = () => {
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 900px)');
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const listen = (q, fn) => (q.addEventListener ? q.addEventListener('change', fn) : q.addListener(fn));
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    let frame = 0;
    const tasks = new Set();
    const schedule = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(run); };
    function run(t) { frame = 0; tasks.forEach(fn => fn(t)); }

    /* ── Navigation: mobile sheet ───────────────────────────────────── */
    const nav = document.getElementById('nav');
    const menu = nav?.querySelector('.nav-links');
    const toggle = nav?.querySelector('.nav-toggle');
    const links = menu ? [...menu.querySelectorAll('a')] : [];
    const setMenu = (open, restore = false) => {
      if (!nav || !toggle) return;
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-locked', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (restore) toggle.focus({ preventScroll: true });
    };
    if (nav && menu && toggle) {
      toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
      links.forEach(a => a.addEventListener('click', () => setMenu(false)));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) { e.preventDefault(); setMenu(false, true); }
      });
      document.addEventListener('pointerdown', e => {
        if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
      });
      document.addEventListener('focusin', e => {
        if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
      });
      listen(mobile, () => { if (!mobile.matches) setMenu(false); });
    }

    /* ── Navigation: solid background, active section, sliding indicator ─ */
    const hero = document.querySelector('.hero');
    const indicator = menu?.querySelector('.nav-indicator');
    const sectionLinks = links.map(link => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#') || href.length < 2) return null;
      const section = document.getElementById(href.slice(1));
      return section ? { link, section } : null;
    }).filter(Boolean);
    let offsets = [];
    const measure = () => {
      offsets = sectionLinks.map(e => ({ ...e, top: e.section.getBoundingClientRect().top + scrollY }))
        .sort((a, b) => a.top - b.top);
    };
    /* Contact is styled as a button, so it shows its own active state
       instead of the underline. */
    const underlined = a => a && !a.classList.contains('nav-contact');
    const moveIndicator = () => {
      if (!indicator) return;
      const active = links.find(a => a.classList.contains('is-active'));
      if (!underlined(active) || mobile.matches) { indicator.classList.remove('is-on'); return; }
      const pad = 14;
      indicator.style.width = `${active.offsetWidth - pad * 2}px`;
      indicator.style.transform = `translateX(${active.offsetLeft + pad}px)`;
      indicator.classList.add('is-on');
    };
    let lastActive;
    /* A thin bar along the nav shows how far through the page the reader is. */
    const progress = nav?.querySelector('.scroll-progress span');
    const updateNav = () => {
      nav?.classList.toggle('is-solid', !hero || scrollY > 24);
      if (progress) {
        const max = root.scrollHeight - innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max).toFixed(4) : 0})`;
      }
      if (!offsets.length) return;
      const probe = scrollY + innerHeight * 0.4;
      let active = null;
      offsets.forEach(e => { if (e.top <= probe) active = e.section.id; });
      if (scrollY + innerHeight >= root.scrollHeight - 4) active = offsets.at(-1).section.id;
      if (active === lastActive) return;
      lastActive = active;
      sectionLinks.forEach(({ link, section }) => {
        const on = section.id === active;
        link.classList.toggle('is-active', on);
        if (on) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
      moveIndicator();
    };
    tasks.add(updateNav);
    /* Hovering a link previews the indicator there; leaving returns it. */
    if (indicator) {
      links.forEach(a => a.addEventListener('pointerenter', () => {
        if (mobile.matches || !underlined(a)) return;
        const pad = 14;
        indicator.style.width = `${a.offsetWidth - pad * 2}px`;
        indicator.style.transform = `translateX(${a.offsetLeft + pad}px)`;
        indicator.classList.add('is-on');
      }));
      menu.addEventListener('pointerleave', moveIndicator);
    }

    /* ── Reveals ──────────────────────────────────────────────────────
       Content starts visible. Only blocks below the fold are hidden, and
       only once an observer exists to show them again. */
    const reveals = [...document.querySelectorAll('[data-reveal]')];
    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      }), { threshold: 0.06, rootMargin: '0px 0px -40px 0px' });
    }
    reveals.forEach(el => {
      const r = el.getBoundingClientRect();
      if (reduced.matches || !io || (r.top < innerHeight && r.bottom >= 0)) el.classList.add('is-visible');
      else io.observe(el);
    });

    /* ── Parallax: a few elements drift a little against the scroll. ─── */
    const drifters = [...document.querySelectorAll('[data-parallax]')];
    const parallax = () => {
      if (reduced.matches) return;
      const mid = innerHeight / 2;
      drifters.forEach(el => {
        const box = el.parentElement.getBoundingClientRect();
        if (box.bottom < -100 || box.top > innerHeight + 100) return;
        const k = parseFloat(el.dataset.parallax) || 0.06;
        const shift = clamp((box.top + box.height / 2 - mid) / innerHeight, -1, 1) * k * 100;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}%, 0)`;
      });
    };
    if (drifters.length) tasks.add(parallax);

    /* ── Hero signal: scattered points settle onto a trend, once. ─────── */
    const canvas = document.querySelector('[data-signal]');
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      let seed = 7;
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const N = 64;
      const pts = Array.from({ length: N }, (_, i) => {
        const f = i / (N - 1);
        return { sx: rand(), sy: rand(), tx: 0.05 + f * 0.9, ty: 0.88 - f * 0.72 + (rand() - 0.5) * 0.12, hot: i % 8 === 3 };
      });
      let w = 0, h = 0, start = 0, done = false;
      const size = () => {
        const r = canvas.getBoundingClientRect();
        const dpr = Math.min(devicePixelRatio || 1, 2);
        w = r.width; h = r.height;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const draw = t => {
        if (!w) return;
        if (!start) start = t;
        const k = reduced.matches ? 1 : clamp((t - start - 350) / 2400);
        const e = 1 - Math.pow(1 - k, 3);
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, h - .5); ctx.lineTo(w, h - .5); ctx.moveTo(.5, 0); ctx.lineTo(.5, h); ctx.stroke();
        pts.forEach(p => {
          const x = (p.sx + (p.tx - p.sx) * e) * w, y = (p.sy + (p.ty - p.sy) * e) * h;
          ctx.fillStyle = p.hot ? '#fdb515' : 'rgba(255,255,255,.88)';
          ctx.beginPath(); ctx.arc(x, y, p.hot ? 3.4 : 2.1, 0, Math.PI * 2); ctx.fill();
        });
        const line = clamp((k - 0.55) / 0.45);
        if (line > 0) {
          ctx.strokeStyle = '#fdb515'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0.05 * w, 0.88 * h);
          ctx.lineTo((0.05 + 0.9 * line) * w, (0.88 - 0.72 * line) * h); ctx.stroke();
        }
        if (k >= 1) { done = true; tasks.delete(draw); } else schedule();
      };
      size();
      tasks.add(draw);
      if ('ResizeObserver' in window) new ResizeObserver(() => { size(); if (done) { done = false; start = -1e9; tasks.add(draw); } schedule(); }).observe(canvas);
    }

    /* ── Experience timeline: filters + expandable rows ────────────────── */
    const timeline = document.querySelector('.tl');
    const items = timeline ? [...timeline.querySelectorAll('.tl-item')] : [];
    const groups = timeline ? [...timeline.querySelectorAll('.tl-group')] : [];
    const cleanup = new WeakMap();
    const setOpen = (item, open, instant = false) => {
      const head = item.querySelector('.tl-head');
      const body = item.querySelector('.tl-body');
      const inner = item.querySelector('.tl-inner');
      if (!head || !body || !inner) return;
      cleanup.get(item)?.();
      const from = body.getBoundingClientRect().height;
      item.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
      if ('inert' in body) body.inert = !open;
      if (reduced.matches || instant) { body.style.height = open ? 'auto' : '0px'; return; }
      body.style.height = `${from}px`;
      void body.offsetHeight;
      const finish = () => {
        if (item.classList.contains('is-open')) body.style.height = 'auto';
        body.removeEventListener('transitionend', onEnd); clearTimeout(fallback); cleanup.delete(item);
        measure();
      };
      const onEnd = e => { if (e.propertyName === 'height') finish(); };
      const fallback = setTimeout(finish, 700);
      body.addEventListener('transitionend', onEnd);
      const next = requestAnimationFrame(() => { body.style.height = open ? `${inner.offsetHeight}px` : '0px'; });
      cleanup.set(item, () => { cancelAnimationFrame(next); body.removeEventListener('transitionend', onEnd); clearTimeout(fallback); });
    };
    if (items.length) {
      const chips = [...document.querySelectorAll('.tl-chip')];
      const count = document.querySelector('.tl-count');
      const names = { all: 'everything', work: 'work', edu: 'education', lead: 'leadership' };
      const tally = f => (f === 'all' ? items.length : items.filter(i => i.dataset.kind === f).length);
      items.forEach((item, i) => {
        const head = item.querySelector('.tl-head');
        const body = item.querySelector('.tl-body');
        if (!head || !body) return;
        if (!body.id) body.id = `timeline-detail-${i + 1}`;
        head.setAttribute('aria-controls', body.id);
        setOpen(item, item.hasAttribute('data-open'), true);
        head.addEventListener('click', () => setOpen(item, !item.classList.contains('is-open')));
      });
      const apply = f => {
        items.forEach(item => {
          const show = f === 'all' || item.dataset.kind === f;
          if (!show && item.classList.contains('is-open')) setOpen(item, false, true);
          item.hidden = !show;
        });
        /* A group heading only shows while something under it does. */
        groups.forEach(g => {
          let n = g.nextElementSibling, any = false;
          while (n && !n.classList.contains('tl-group')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
          g.hidden = !any;
        });
        chips.forEach(c => {
          const on = c.dataset.filter === f;
          c.classList.toggle('is-on', on);
          c.setAttribute('aria-pressed', String(on));
        });
        if (count) count.textContent = f === 'all'
          ? `Showing all ${tally(f)} — select a row to open or close it.`
          : `Showing ${tally(f)} under ${names[f] || f}.`;
        measure();
      };
      chips.forEach(c => {
        const b = c.querySelector('b');
        if (b) b.textContent = tally(c.dataset.filter);
        c.addEventListener('click', () => apply(c.dataset.filter));
      });
      apply('all');
    }

    /* ── Copy email ─────────────────────────────────────────────────── */
    document.querySelectorAll('[data-copy]').forEach(btn => {
      const text = btn.dataset.copy;
      const label = btn.textContent;
      const status = document.getElementById(btn.getAttribute('aria-describedby') || '');
      btn.addEventListener('click', async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(text); ok = true; } catch {
          const t = Object.assign(document.createElement('textarea'), { value: text });
          t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
          document.body.appendChild(t); t.select();
          try { ok = document.execCommand('copy'); } catch { ok = false; }
          t.remove();
        }
        btn.textContent = ok ? 'Copied' : 'Press ⌘C';
        btn.classList.toggle('is-done', ok);
        if (status) {
          status.textContent = ok ? `Email copied — ${text}` : `Couldn't copy — the address is ${text}`;
          status.classList.add('is-shown');
          clearTimeout(status._t);
          status._t = setTimeout(() => status.classList.remove('is-shown'), 2600);
        }
        clearTimeout(btn._t);
        btn._t = setTimeout(() => { btn.textContent = label; btn.classList.remove('is-done'); }, 2200);
      });
    });

    /* ── Capabilities: a skill lights up the work that uses it ───────────
       Each skill button lists, in data-work, the keys of the projects whose
       own pages name it. Pressing one marks those projects in the list beside
       it; pressing it again, or pressing Escape, clears the selection. */
    const capWork = document.querySelector('.cap-work');
    const capButtons = [...document.querySelectorAll('.cap-skill[data-work]')];
    if (capWork && capButtons.length) {
      const items = [...capWork.querySelectorAll('[data-key]')];
      const note = document.querySelector('.cap-status');
      const idle = note ? note.textContent : '';
      const select = btn => {
        const on = btn && btn.getAttribute('aria-pressed') !== 'true';
        capButtons.forEach(b => b.setAttribute('aria-pressed', String(on && b === btn)));
        const keys = on ? btn.dataset.work.split(' ') : [];
        items.forEach(it => {
          const hit = keys.includes(it.dataset.key);
          it.classList.toggle('is-match', on && hit);
          it.classList.toggle('is-dim', on && !hit);
        });
        capWork.classList.toggle('is-filtering', on);
        if (note) {
          const names = items.filter(it => keys.includes(it.dataset.key)).map(it => it.querySelector('b').textContent);
          note.textContent = on ? `${btn.textContent.trim()} — shows up in ${names.length} ${names.length === 1 ? 'place' : 'places'}: ${names.join(', ')}.` : idle;
        }
      };
      capButtons.forEach(b => b.addEventListener('click', () => select(b)));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && capButtons.some(b => b.getAttribute('aria-pressed') === 'true')) select(null);
      });
    }

    /* ── Tabs (court-demand findings). Without this script every panel
       stacks and the tab buttons stay hidden, so no control is inert. ── */
    document.querySelectorAll('[data-tabs]').forEach(box => {
      const tabs = [...box.querySelectorAll('[role="tab"]')];
      const show = (tab, focus) => {
        tabs.forEach(t => {
          const on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
        });
        if (focus) tab.focus();
      };
      tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(t));
        t.addEventListener('keydown', e => {
          const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length], true); }
          else if (e.key === 'Home') { e.preventDefault(); show(tabs[0], true); }
          else if (e.key === 'End') { e.preventDefault(); show(tabs[tabs.length - 1], true); }
        });
      });
      show(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
      box.classList.add('is-ready');
    });

    /* ── Case-study contents rail ───────────────────────────────────── */
    const toc = document.querySelector('.cs-toc');
    if (toc && 'IntersectionObserver' in window) {
      const tocLinks = [...toc.querySelectorAll('a[href^="#"]')];
      const targets = tocLinks.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
      const visible = new Set();
      const mark = () => {
        const first = targets.find(t => visible.has(t));
        if (!first) return;
        tocLinks.forEach(a => {
          const on = a.getAttribute('href') === `#${first.id}`;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      };
      const tocIO = new IntersectionObserver(es => {
        es.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
        mark();
      }, { rootMargin: '-20% 0px -55% 0px' });
      targets.forEach(t => tocIO.observe(t));
    }

    /* ── Figure viewer for case-study charts ────────────────────────── */
    const charts = [...document.querySelectorAll('.chart img')];
    if (charts.length) {
      const viewer = document.createElement('div');
      viewer.className = 'fv';
      viewer.setAttribute('role', 'dialog');
      viewer.setAttribute('aria-modal', 'true');
      viewer.setAttribute('aria-label', 'Figure viewer');
      viewer.setAttribute('aria-describedby', 'figure-viewer-caption');
      viewer.setAttribute('aria-hidden', 'true');
      viewer.hidden = true; viewer.inert = true; viewer.style.display = 'none';
      viewer.innerHTML = '<button class="fv-close" type="button" aria-label="Close figure">'
        + '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button>'
        + '<img class="fv-img" alt=""><p class="fv-cap" id="figure-viewer-caption"></p>';
      document.body.appendChild(viewer);
      const image = viewer.querySelector('.fv-img');
      const caption = viewer.querySelector('.fv-cap');
      const close = viewer.querySelector('.fv-close');
      let last = null;
      const open = chart => {
        last = chart;
        image.src = chart.currentSrc || chart.src;
        image.alt = '';
        caption.textContent = chart.alt || '';
        viewer.hidden = false; viewer.inert = false;
        viewer.removeAttribute('aria-hidden'); viewer.style.removeProperty('display');
        viewer.classList.add('is-open'); document.body.classList.add('fv-lock');
        close.focus({ preventScroll: true });
      };
      const shut = () => {
        viewer.classList.remove('is-open');
        viewer.hidden = true; viewer.inert = true;
        viewer.setAttribute('aria-hidden', 'true'); viewer.style.display = 'none';
        document.body.classList.remove('fv-lock');
        if (last?.isConnected) last.focus({ preventScroll: true });
      };
      charts.forEach(chart => {
        chart.tabIndex = 0;
        chart.setAttribute('role', 'button');
        chart.setAttribute('aria-haspopup', 'dialog');
        chart.setAttribute('aria-label', 'Expand figure' + (chart.alt ? ': ' + chart.alt.slice(0, 80) : ''));
        chart.addEventListener('click', () => open(chart));
        chart.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(chart); } });
      });
      close.addEventListener('click', shut);
      viewer.addEventListener('click', e => { if (e.target === viewer) shut(); });
      addEventListener('keydown', e => {
        if (!viewer.classList.contains('is-open')) return;
        if (e.key === 'Escape') { e.preventDefault(); shut(); }
        else if (e.key === 'Tab') { e.preventDefault(); close.focus({ preventScroll: true }); }
      });
      document.addEventListener('focusin', e => {
        if (viewer.classList.contains('is-open') && !viewer.contains(e.target)) close.focus({ preventScroll: true });
      });
    }

    /* ── Deep links reveal what they point at. ──────────────────────── */
    const handleHash = () => {
      let target;
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
      if (!target) return;
      target.closest('[data-reveal]')?.classList.add('is-visible');
      target.querySelectorAll('[data-reveal]').forEach(el => el.classList.add('is-visible'));
      schedule();
    };
    addEventListener('hashchange', handleHash);

    const changeMode = () => {
      root.classList.toggle('has-motion', !reduced.matches);
      if (reduced.matches) {
        reveals.forEach(el => el.classList.add('is-visible'));
        drifters.forEach(el => { el.style.transform = ''; });
      }
      schedule();
    };
    listen(reduced, changeMode);
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', () => { measure(); moveIndicator(); schedule(); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
    document.fonts?.ready.then(() => { measure(); moveIndicator(); schedule(); });
    addEventListener('load', () => { measure(); schedule(); });
    root.classList.remove('no-js');
    root.classList.add('js');
    measure();
    changeMode();
    handleHash();
    moveIndicator();
    schedule();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
