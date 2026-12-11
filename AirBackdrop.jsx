import { useEffect, useRef } from 'react';
import { useApp } from './AppStore.jsx';

// Themed, live background: wind streaks in the accent colour, drifting NW → SE (the map's wind),
// a smog haze whose tint and density follow live PM10, and a swirl around the cursor.
// mode: 'flow' (animated) | 'still' (one static frame) | 'off' (plain theme background)

const hex = (c) => {
  c = (c || '').trim();
  if (c.startsWith('#')) {
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const m = c.match(/\d+(\.\d+)?/g);
  return m ? m.slice(0, 3).map(Number) : [52, 211, 153];
};
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const AMBER = [251, 191, 36], RED = [248, 113, 113];

export default function AirBackdrop({ mode = 'flow' }) {
  const { s } = useApp();
  const ref = useRef(null);
  const live = useRef({});

  // pollution level from the live zone readings: 0 (clean) … 1 (severe)
  const zs = Object.values(s.series).map((a) => a[a.length - 1]);
  const avg = zs.reduce((a, b) => a + b, 0) / zs.length;
  const esc = s.alerts.filter((a) => a.status === 'escalated').length;
  live.current.level = Math.max(0, Math.min(1, (avg - 150) / 230 + esc * 0.05));
  live.current.speed = s.running ? Math.min(2.2, 0.8 + s.speed * 0.09) : 0.12;

  useEffect(() => {
    if (mode === 'off') return;
    const cv = ref.current, ctx = cv.getContext('2d');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, raf = 0, t = 0, last = performance.now();
    let theme = {};
    const ptr = { x: -9999, y: -9999 };

    const readTheme = () => {
      const cs = getComputedStyle(document.documentElement);
      const day = document.documentElement.dataset.skin === 'day';
      theme = { bg: hex(cs.getPropertyValue('--bg')), acc: hex(cs.getPropertyValue(day ? '--acc-ink' : '--mint')), day };
    };
    const resize = () => {
      dpr = Math.min(1.5, devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    readTheme(); resize();

    const N = Math.round(Math.min(260, (W * H) / 5500));
    const P = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 26, a: 0.35 + Math.random() * 0.65, v: 0.6 + Math.random() * 0.8 }));
    const M = Array.from({ length: 70 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.8 + Math.random() * 2.2, ph: Math.random() * 6.28 }));
    const blobs = [{ x: 0.72, y: 0.18, r: 0.55 }, { x: 0.2, y: 0.75, r: 0.45 }, { x: 0.55, y: 0.95, r: 0.5 }];

    const angle = (x, y) => 0.64 + 0.45 * Math.sin(x * 0.0042 + t * 0.00031) + 0.35 * Math.cos(y * 0.0051 - t * 0.00022);

    const frame = (now) => {
      const dt = Math.min(48, now - last); last = now;
      const lv = live.current.level ?? 0.5, sp = live.current.speed ?? 1;
      t += dt * sp;
      const { bg, acc, day } = theme;
      const haze = lv < 0.5 ? mix(acc, AMBER, lv * 2) : mix(AMBER, RED, (lv - 0.5) * 2);

      ctx.clearRect(0, 0, W, H);
      // smog haze blobs, slowly drifting
      blobs.forEach((b, i) => {
        const cx = (b.x + 0.04 * Math.sin(t * 0.00012 + i * 2)) * W, cy = (b.y + 0.04 * Math.cos(t * 0.0001 + i)) * H, r = b.r * Math.max(W, H);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const a0 = (i === 0 ? 0.2 : 0.1 + lv * 0.16) * (day ? 0.85 : 1);
        g.addColorStop(0, rgba(i === 0 ? acc : haze, a0));
        g.addColorStop(1, rgba(bg, 0));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      });

      // wind streaks
      ctx.lineCap = 'round';
      const baseA = day ? 0.42 : 0.4;
      for (const p of P) {
        let th = angle(p.x, p.y);
        let vx = Math.cos(th) * p.v * 1.4, vy = Math.sin(th) * p.v * 1.4;
        const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < 160 * 160) { const k = (1 - Math.sqrt(d2) / 160) * 2.6; vx += (-dy / 160) * k + (dx / 160) * k * 0.4; vy += (dx / 160) * k + (dy / 160) * k * 0.4; }
        p.x += vx * sp * dt * 0.06; p.y += vy * sp * dt * 0.06;
        if (p.x > W + 40) p.x = -40; if (p.x < -40) p.x = W + 40; if (p.y > H + 40) p.y = -40; if (p.y < -40) p.y = H + 40;
        const m = Math.hypot(vx, vy) || 1, L = p.l * (0.6 + 0.4 * Math.min(1.6, m));
        const g = ctx.createLinearGradient(p.x - (vx / m) * L, p.y - (vy / m) * L, p.x, p.y);
        g.addColorStop(0, rgba(acc, 0)); g.addColorStop(1, rgba(acc, baseA * p.a));
        ctx.strokeStyle = g; ctx.lineWidth = day ? 1.8 : 1.6;
        ctx.beginPath(); ctx.moveTo(p.x - (vx / m) * L, p.y - (vy / m) * L); ctx.lineTo(p.x, p.y); ctx.stroke();
      }

      // particulate motes: more and warmer as PM10 rises
      const nm = Math.round(18 + lv * 52);
      for (let i = 0; i < nm; i++) {
        const q = M[i];
        q.x += (Math.cos(angle(q.x, q.y)) * 0.35 + Math.sin(t * 0.001 + q.ph) * 0.15) * sp * dt * 0.06;
        q.y += (Math.sin(angle(q.x, q.y)) * 0.35) * sp * dt * 0.06;
        if (q.x > W + 10) q.x = -10; if (q.y > H + 10) q.y = -10; if (q.x < -10) q.x = W + 10; if (q.y < -10) q.y = H + 10;
        ctx.fillStyle = rgba(haze, (day ? 0.45 : 0.5) * (0.5 + 0.5 * Math.sin(t * 0.002 + q.ph)));
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill();
      }
      if (mode === 'flow' && !reduce) raf = requestAnimationFrame(frame);
    };

    const onMove = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; };
    const onLeave = () => { ptr.x = ptr.y = -9999; };
    const onVis = () => { cancelAnimationFrame(raf); if (!document.hidden && mode === 'flow' && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const onResize = () => { resize(); if (mode !== 'flow' || reduce) frame(performance.now()); };
    const mo = new MutationObserver(() => { readTheme(); if (mode !== 'flow' || reduce) frame(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-skin', 'style', 'data-theme'] });
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);

    if (mode === 'flow' && !reduce) raf = requestAnimationFrame(frame);
    else { t = 4000; frame(performance.now()); }

    return () => {
      cancelAnimationFrame(raf); mo.disconnect();
      removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave);
      removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis);
    };
  }, [mode]);

  if (mode === 'off') return null;
  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
