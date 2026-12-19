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

  /* ---------- Musical grid (same layout as agenticcommerce.dev) ---------- */
  const keys = document.querySelector('.keys'); if (!keys) return;
  // [column, row, keys per side]; columns and rows start at 1. 1 = one key, 2 = 2x2, 4 = 4x4
  const layouts = {
    wide: { cols: 15, rows: 2, cells: [
      [1,1,2],[2,1,2],[3,1,4],[4,1,4],[7,1,1],[8,1,1],[9,1,1],[10,1,4],[11,1,2],[12,1,4],[13,1,1],[15,1,1],
      [1,2,1],[2,2,1],[3,2,1],[4,2,1],[5,2,1],[8,2,1],[9,2,1],[10,2,2],[11,2,2],[12,2,4],[13,2,1],[15,2,1]] },
    narrow: { cols: 6, rows: 3, cells: [
      [1,1,1],[2,1,2],[3,1,4],[6,1,2],[1,2,1],[2,2,2],[5,2,1],[6,2,2],[1,3,1],[2,3,1],[5,3,4],[6,3,4]] },
  };
  const build = (name) => {
    const L = layouts[name], g = document.createElement('div');
    g.className = 'kgrid ' + name;
    g.style.gridTemplateColumns = `repeat(${L.cols}, 1fr)`;
    g.style.gridTemplateRows = `repeat(${L.rows}, auto)`;
    for (const [c, r, n] of L.cells) {
      const box = document.createElement('div');
      box.className = n === 1 ? 'key' : 'sub';
      box.style.gridArea = `${r} / ${c}`;
      if (n > 1) box.style.gridTemplateColumns = box.style.gridTemplateRows = `repeat(${n}, 1fr)`;
      const list = n === 1 ? [box] : Array.from({ length: n * n }, () => box.appendChild(document.createElement('div')));
      list.forEach((k, i) => {
        k.className = 'key';
        // pitch: left to right goes up; higher rows are higher in pitch
        k.dataset.x = ((c - 1 + ((i % n) + .5) / n) / L.cols).toFixed(3);
        k.dataset.y = ((L.rows - r + 1 - (Math.floor(i / n) + .5) / n) / L.rows).toFixed(3);
      });
      g.appendChild(box);
    }
    keys.appendChild(g);
  };
  build('wide'); build('narrow');

  // Pentatonic scale, so any path across the keys sounds good
  const scale = [0, 2, 4, 7, 9];
  let ctx = null, last = 0;
  const audio = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const play = key => {
    const a = audio(); if (!a || a.state !== 'running') return;
    const now = a.currentTime; if (now - last < 0.03) return; last = now;
    const step = Math.floor(+key.dataset.x * 12) + (+key.dataset.y > .5 ? 5 : 0);
    const semis = scale[step % 5] + 12 * Math.floor(step / 5);
    const o = a.createOscillator(), g = a.createGain();
    o.type = 'triangle'; o.frequency.value = 196 * Math.pow(2, semis / 12);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(0.05, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
    o.connect(g).connect(a.destination); o.start(now); o.stop(now + 0.62);
  };
  // Browsers allow sound only after a click or tap on the page
  addEventListener('pointerdown', audio, { once: true, passive: true });
  addEventListener('keydown', audio, { once: true });
  let prev = null;
  const hit = k => { if (k && k !== prev && k.classList.contains('key') && !k.classList.contains('sub')) { prev = k; play(k); } };
  keys.addEventListener('pointerover', e => hit(e.target));
  keys.addEventListener('pointerdown', e => { prev = null; hit(e.target); });
  keys.addEventListener('pointerleave', () => { prev = null; });
  // touch: play keys while the finger slides over them, and show which key is under it
  keys.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') return;
    const k = document.elementFromPoint(e.clientX, e.clientY);
    keys.querySelectorAll('.key.touch').forEach(x => x.classList.remove('touch'));
    if (k && k.classList.contains('key')) { k.classList.add('touch'); hit(k); }
  });
  addEventListener('pointerup', () => keys.querySelectorAll('.key.touch').forEach(x => x.classList.remove('touch')));
})();
