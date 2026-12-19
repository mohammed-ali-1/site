// Background canvas: wavy lines and a plexus network in a cobalt-to-sky gradient.
// Near the pointer, nodes and waves light up, and a click sends a soft wave of light.
(() => {
  const cv = document.querySelector('.bg .net'); if (!cv) return;
  const cx = cv.getContext('2d');
  // With "Reduce motion" on: keep the background, at a quarter of the speed, with no pointer or click effects
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.hasAttribute('data-force-motion');
  const speed = calm ? 0.25 : 1;
  // Pointer effects only with a real mouse or trackpad, never on touch screens
  const mouse = !calm && matchMedia('(hover: hover) and (pointer: fine)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W = 0, H = 0, nodes = [], grad, t = 0, last = 0, raf = 0;
  const P = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, on: 0 }, pulses = [];
  const LINK = 140, LIGHT = 220;

  function size() {
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grad = cx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, 'rgb(35,64,200)'); grad.addColorStop(1, 'rgb(90,140,255)');
    const n = Math.round(Math.min(90, W * H / 16000));
    nodes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
  }
  // light at a point: pointer glow plus any click pulses passing by
  function light(x, y) {
    let l = 0;
    const d = Math.hypot(x - P.x, y - P.y); if (d < LIGHT) l += (1 - d / LIGHT) * P.on;
    for (const p of pulses) { const k = Math.abs(Math.hypot(x - p.x, y - p.y) - p.r); if (k < 60) l += (1 - k / 60) * p.a; }
    return Math.min(l, 1);
  }
  function waves() {
    cx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const base = H * (0.2 + i * 0.2), amp = 26 + i * 10, f = 0.0022 + i * 0.0006, sp = 0.35 + i * 0.12;
      cx.beginPath();
      for (let x = -10; x <= W + 10; x += 12) {
        let y = base + Math.sin(x * f + t * sp + i) * amp + Math.sin(x * f * 2.3 - t * sp * .7) * amp * .35;
        const d = Math.hypot(x - P.x, y - P.y);
        if (d < LIGHT) y += (P.y - y) * (1 - d / LIGHT) * .25 * P.on; // waves lean toward the pointer
        x === -10 ? cx.moveTo(x, y) : cx.lineTo(x, y);
      }
      cx.strokeStyle = grad; cx.globalAlpha = .16 + i * .03; cx.stroke();
    }
  }
  function plexus() {
    for (const n of nodes) {
      n.x += n.vx * speed; n.y += n.vy * speed;
      if (n.x < -20) n.x = W + 20; if (n.x > W + 20) n.x = -20;
      if (n.y < -20) n.y = H + 20; if (n.y > H + 20) n.y = -20;
      n.l = light(n.x, n.y);
    }
    cx.strokeStyle = grad; cx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 > LINK * LINK) continue;
      const k = 1 - Math.sqrt(d2) / LINK, l = Math.max(a.l, b.l);
      cx.globalAlpha = k * (.18 + l * .6); cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
    }
    // links from lit nodes to the pointer
    if (P.on > .01) for (const n of nodes) if (n.l > .15) {
      cx.globalAlpha = n.l * .45 * P.on; cx.beginPath(); cx.moveTo(n.x, n.y); cx.lineTo(P.x, P.y); cx.stroke();
    }
    cx.fillStyle = grad;
    for (const n of nodes) { cx.globalAlpha = .35 + n.l * .65; cx.beginPath(); cx.arc(n.x, n.y, 1.6 + n.l * 2.2, 0, 7); cx.fill(); }
  }
  function lightGlow() {
    if (P.on < .01) return;
    const g = cx.createRadialGradient(P.x, P.y, 0, P.x, P.y, LIGHT);
    g.addColorStop(0, 'rgba(120,160,255,.22)'); g.addColorStop(1, 'rgba(120,160,255,0)');
    cx.globalAlpha = P.on; cx.fillStyle = g; cx.fillRect(P.x - LIGHT, P.y - LIGHT, LIGHT * 2, LIGHT * 2);
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .05) * speed; last = now; t += dt;
    P.x += (P.tx - P.x) * .15; P.y += (P.ty - P.y) * .15;
    for (const p of pulses) { p.r += dt * 420; p.a -= dt * .9; }
    while (pulses.length && pulses[0].a <= 0) pulses.shift();
    cx.globalAlpha = 1; cx.clearRect(0, 0, W, H);
    lightGlow(); waves(); plexus();
    raf = requestAnimationFrame(frame);
  }
  size(); addEventListener('resize', size);
  if (mouse) addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; P.tx = e.clientX; P.ty = e.clientY; if (P.x < -1e3) { P.x = P.tx; P.y = P.ty; } P.on = 1; }, { passive: true });
  document.addEventListener('pointerleave', () => { P.on = 0; });
  if (mouse) addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; pulses.push({ x: e.clientX, y: e.clientY, r: 0, a: .7 }); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  raf = requestAnimationFrame(frame);
})();
