// Theme switch and the musical grid in the footer. No libraries.
(() => {
  const root = document.documentElement;

  /* ---------- Light and dark mode ---------- */
  const btns = document.querySelectorAll('.theme button');
  const show = () => btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === root.dataset.theme)));
  btns.forEach(b => b.addEventListener('click', () => {
    root.dataset.theme = b.dataset.theme;
    try { localStorage.setItem('theme', b.dataset.theme); } catch (e) {}
    show();
  }));
  show();
  // Follow the system until the visitor picks a theme
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    let saved = null; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; show(); }
  });

  /* ---------- Musical grid ---------- */
  const grid = document.querySelector('.keys'); if (!grid) return;
  // 15 columns x 2 rows. 1 = one key, 2 = 2x2 keys, 4 = 4x4 keys, 0 = gap
  const rows = [
    [1, 1, 2, 1, 4, 1, 0, 1, 2, 1, 1, 4, 2, 0, 1],
    [1, 2, 1, 1, 2, 4, 0, 1, 1, 4, 2, 1, 1, 0, 1],
  ];
  rows.forEach((row, r) => row.forEach((n, c) => {
    const cell = document.createElement('div');
    cell.style.gridArea = `${r + 1} / ${c + 1}`;
    if (n === 0) { cell.className = 'gap'; grid.appendChild(cell); return; }
    cell.className = 'block'; cell.style.setProperty('--n', n);
    for (let i = 0; i < n * n; i++) {
      const k = document.createElement('span');
      k.className = 'key';
      // pitch from position: left to right goes up, the top row is one octave higher
      k.dataset.x = ((c + ((i % n) + .5) / n) / 15).toFixed(3);
      k.dataset.r = r;
      cell.appendChild(k);
    }
    grid.appendChild(cell);
  }));

  // Pentatonic scale, so any run of keys sounds good together
  const scale = [0, 2, 4, 7, 9];
  let ctx = null, last = 0;
  const audio = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const play = key => {
    const a = audio(); if (!a || a.state !== 'running') return;
    const now = a.currentTime; if (now - last < 0.035) return; last = now;
    const step = Math.floor(+key.dataset.x * 15);
    const semis = scale[step % 5] + 12 * Math.floor(step / 5) + (key.dataset.r === '0' ? 12 : 0);
    const f = 196 * Math.pow(2, semis / 12);
    const o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    o.connect(g).connect(a.destination); o.start(now); o.stop(now + 0.62);
  };
  const light = key => { key.classList.remove('lit'); void key.offsetWidth; key.classList.add('lit'); play(key); };

  // Browsers allow sound only after a click or tap on the page
  addEventListener('pointerdown', audio, { once: true, passive: true });
  addEventListener('keydown', audio, { once: true });
  grid.addEventListener('pointerover', e => { if (e.target.classList.contains('key')) light(e.target); });
  grid.addEventListener('pointerdown', e => { if (e.target.classList.contains('key')) light(e.target); });
  // touch: play keys while the finger slides over them
  grid.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (el && el.classList.contains('key') && !el.classList.contains('lit')) light(el);
  });
  grid.addEventListener('animationend', e => e.target.classList.remove('lit'));
})();
