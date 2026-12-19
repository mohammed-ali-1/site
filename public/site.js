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
      const col = c - 1, row = r - 1, box = document.createElement('div');
      box.style.gridArea = `${r} / ${c}`;
      if (n === 1) {
        // large key: long tone; pitch step = column - 5 x row + 1 (same as the reference)
        box.className = 'key'; box.dataset.voice = 'large'; box.dataset.step = col - 5 * row + 1;
      } else {
        box.className = 'sub';
        box.style.gridTemplateColumns = box.style.gridTemplateRows = `repeat(${n}, 1fr)`;
        for (let i = 0; i < n * n; i++) {
          const k = box.appendChild(document.createElement('div'));
          k.className = 'key';
          if (n === 4) { k.dataset.voice = 'small'; k.dataset.step = i + col - 5 * row; }      // short pluck
          else { k.dataset.voice = 'medium'; k.dataset.step = -i + col + row + 5; }           // soft pad
        }
      }
      g.appendChild(box);
    }
    keys.appendChild(g);
  };
  build('wide'); build('narrow');

  // Minor pentatonic from C, the same scale and step rule as the reference
  const ratio = p => { const s = [0, 3, 5, 7, 10], o = Math.floor((p - 1) / 5); let k = (p - 1) % 5; if (k < 0) k += 5; return Math.pow(2, (s[k] + 12 * o) / 12); };
  // Synthesized voices with the same base pitches as the reference sounds (C3, C2, C3)
  const voices = {
    small:  { base: 130.81, wave: 'triangle', attack: 0.005, length: 0.5, gain: 0.09, cut: 3200 },
    medium: { base: 65.41,  wave: 'sawtooth', attack: 0.45,  length: 2.5, gain: 0.05, cut: 1400, detune: 8 },
    large:  { base: 130.81, wave: 'sawtooth', attack: 0.01,  length: 2.1, gain: 0.06, cut: 2000 },
  };
  let ctx = null;
  const audio = () => {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const play = key => {
    const a = audio(); if (!a) return;
    const v = voices[key.dataset.voice], f = v.base * ratio(+key.dataset.step), now = a.currentTime;
    const out = a.createGain(), lp = a.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = v.cut;
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(v.gain, now + v.attack);
    out.gain.exponentialRampToValueAtTime(0.0001, now + v.length);
    lp.connect(out).connect(a.destination);
    for (const d of v.detune ? [-v.detune, v.detune] : [0]) {
      const o = a.createOscillator();
      o.type = v.wave; o.frequency.value = f; o.detune.value = d;
      o.connect(lp); o.start(now); o.stop(now + v.length + 0.05);
    }
  };
  // Same trigger as the reference: play on press, and while dragging with the button held. Hover only colors the key.
  keys.addEventListener('pointerdown', e => { if (e.target.classList.contains('key') && e.target.dataset.voice) play(e.target); });
  keys.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && e.buttons === 1 && e.target.dataset.voice) play(e.target); });
})();
