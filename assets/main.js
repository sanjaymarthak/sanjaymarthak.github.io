(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* 3D stack: opens once on load, then the layer you are reading about steps forward. */
  const stage = $('.stage'), layers = $$('.layer'), steps = $$('.steps article');
  const small = matchMedia('(max-width: 860px)');
  const pick = () => {
    // On phones the stack is pinned above the text, so the reading line sits lower.
    const line = innerHeight * (small.matches ? 0.72 : 0.6);
    const now = steps.filter(s => s.getBoundingClientRect().top < line).pop();
    stage.classList.toggle('focus', !!now);
    layers.forEach((l, i) => l.classList.toggle('on', !!now && +now.dataset.layer === i));
  };
  let queued = false;
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; pick(); }); } };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  pick();
  if (!calm.matches && scrollY < 50) {
    stage.classList.add('shut');
    setTimeout(() => stage.classList.remove('shut'), 450);
  }
  layers.forEach((l, i) => l.addEventListener('click', () => {
    const step = steps.find(s => +s.dataset.layer === i);
    step.scrollIntoView({ block: small.matches ? 'end' : 'center' });
  }));
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    $('.layers').addEventListener('pointermove', e => {
      $('.stack').style.setProperty('--turn', (e.clientX / innerWidth - 0.5) * 16 + 'deg');
    });
  }

  /* Project reel */
  const reel = $('#reel'), arrows = $$('.arrows button');
  const stride = () => reel.children[1].offsetLeft - reel.children[0].offsetLeft;
  const ends = () => {
    arrows[0].disabled = reel.scrollLeft < 8;
    arrows[1].disabled = reel.scrollLeft > reel.scrollWidth - reel.clientWidth - 8;
  };
  const go = dir => reel.scrollBy({ left: dir * stride() * (small.matches ? 1 : 2), behavior: calm.matches ? 'auto' : 'smooth' });
  arrows.forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
  reel.addEventListener('keydown', e => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (dir) { e.preventDefault(); go(dir); }
  });
  reel.addEventListener('scroll', ends, { passive: true });
  addEventListener('resize', ends);
  ends();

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
