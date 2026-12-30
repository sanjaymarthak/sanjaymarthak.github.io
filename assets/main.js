(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* Headline block: each line changes its letter width to fill the block. */
  const block = $('#block'), handle = $('#handle'), h1 = $('h1', block);
  const lines = $$('.fit', block), presets = $$('[data-w]', block);
  const STOPS = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
  let table = [], pct = 100, raf = 0;

  // Measure every line once at 100px for each width stop, so dragging needs no layout reads.
  const measure = () => {
    table = lines.map(el => {
      el.style.fontSize = '100px';
      const row = STOPS.map(s => { el.style.fontStretch = s + '%'; return el.getBoundingClientRect().width / 100; });
      return row;
    });
  };
  const fit = () => {
    const full = block.parentElement.clientWidth;
    const width = full * pct / 100;
    // Height is set by the full-width layout, then stays put while the letters stretch.
    const base = Math.min(full / Math.max(...table.map(r => r[7])), innerHeight * 0.24);
    block.style.width = pct + '%';
    lines.forEach((el, i) => {
      const row = table[i], want = width / base;
      let size = base, stretch;
      if (want <= row[0]) { stretch = 50; size = width / row[0]; }
      else if (want >= row[10]) { stretch = 150; size = width / row[10]; }
      else {
        const k = row.findIndex(v => v >= want);
        stretch = STOPS[k - 1] + 10 * (want - row[k - 1]) / (row[k] - row[k - 1]);
      }
      el.style.fontSize = size + 'px';
      el.style.fontStretch = stretch + '%';
    });
    handle.setAttribute('aria-valuenow', Math.round(pct));
    handle.setAttribute('aria-valuetext', Math.round(pct) + '% of the page');
    presets.forEach(b => b.setAttribute('aria-pressed', Math.abs(b.dataset.w - pct) < 1));
  };
  const set = v => { pct = Math.max(40, Math.min(100, v)); fit(); };
  const glide = (to, ms = 700) => {
    cancelAnimationFrame(raf);
    if (calm.matches) return set(to);
    const from = pct, t0 = performance.now();
    const step = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      set(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  document.fonts.load('850 100px Anybody').catch(() => {}).then(() => {
    measure();
    $('.toolbar').hidden = false;
    handle.hidden = false;
    h1.style.fontSize = '1px';
    h1.style.paddingBottom = '10px';
    // Reserve the full-width height so the page below does not move.
    const reserve = () => {
      const keep = pct; pct = 100; fit();
      block.parentElement.style.minHeight = '';
      block.parentElement.style.minHeight = block.offsetHeight + 'px';
      pct = keep; fit();
    };
    reserve();
    let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; reserve(); } });
    if (!calm.matches && scrollY < 50) { set(42); setTimeout(() => glide(100, 1300), 250); }
  });

  presets.forEach(b => b.addEventListener('click', () => glide(+b.dataset.w)));
  handle.addEventListener('pointerdown', e => {
    cancelAnimationFrame(raf);
    handle.setPointerCapture(e.pointerId);
    const x0 = e.clientX, p0 = pct, full = block.parentElement.clientWidth;
    const move = ev => set(p0 + (ev.clientX - x0) / full * 100);
    const stop = () => { handle.removeEventListener('pointermove', move); };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('lostpointercapture', stop, { once: true });
  });
  handle.addEventListener('keydown', e => {
    const to = { ArrowLeft: pct - 4, ArrowDown: pct - 4, ArrowRight: pct + 4, ArrowUp: pct + 4, Home: 40, End: 100 }[e.key];
    if (to === undefined) return;
    e.preventDefault(); cancelAnimationFrame(raf); set(to);
  });

  /* Page colour */
  const swatches = $$('.sw');
  swatches.forEach(b => b.addEventListener('click', () => {
    document.documentElement.style.setProperty('--brand', b.dataset.brand);
    $('meta[name=theme-color]').content = b.dataset.brand;
    swatches.forEach(s => s.setAttribute('aria-pressed', s === b));
  }));

  /* Local time for the visitor and for Rajkot */
  const tick = () => {
    const now = new Date(), o = { hour: 'numeric', minute: '2-digit' };
    const here = now.toLocaleTimeString('en', o);
    const there = now.toLocaleTimeString('en', { ...o, timeZone: 'Asia/Kolkata' });
    $('#clock').textContent = here === there
      ? `It’s ${there} in Rajkot, India, the same as where you are.`
      : `It’s ${here} where you are and ${there} in Rajkot, India, where I work.`;
  };
  tick(); setInterval(tick, 15000);

  /* Message composer: nothing is sent from the page, it opens the visitor's own app. */
  const form = $('#brief'), msg = $('#msg');
  let auto = '';
  const links = () => {
    const t = encodeURIComponent(msg.value);
    $('#viaMail').href = `mailto:sanjaymarthak009@gmail.com?subject=${encodeURIComponent('WordPress project')}&body=${t}`;
    $('#viaWa').href = `https://wa.me/919638907383?text=${t}`;
  };
  const draft = () => {
    const next = `Hi Sanjay, I need help with ${form.need.value}. `;
    // Swap only the opening line, so anything the visitor typed is kept.
    if (msg.value.startsWith(auto)) msg.value = next + msg.value.slice(auto.length);
    auto = next; links();
  };
  form.hidden = false;
  form.addEventListener('change', e => { if (e.target.name === 'need') draft(); });
  form.addEventListener('submit', e => e.preventDefault());
  msg.addEventListener('input', links);
  draft();
})();
