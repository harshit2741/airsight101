import { useState } from 'react';

// Lightweight SVG charts (no chart library: keeps the bundle small and fully themeable).
export function LineChart({ labels, series, height = 220, yMax, yMin = 0, unit = '', split, splitLabel, refLine }) {
  const W = 640, H = height, pl = 40, pr = 12, pt = 14, pb = 28;
  const max = yMax ?? Math.ceil(Math.max(...series.flatMap((s) => s.data)) * 1.15);
  const x = (i) => pl + (i * (W - pl - pr)) / (labels.length - 1);
  const y = (v) => pt + (1 - (v - yMin) / (max - yMin)) * (H - pt - pb);
  const [hov, setHov] = useState(null);
  const ticks = 4;
  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label="Line chart" onMouseLeave={() => setHov(null)}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHov(Math.max(0, Math.min(labels.length - 1, Math.round(((px - pl) / (W - pl - pr)) * (labels.length - 1))))); }}>
        {Array.from({ length: ticks + 1 }, (_, i) => { const v = yMin + ((max - yMin) * i) / ticks; return (
          <g key={i}><line x1={pl} x2={W - pr} y1={y(v)} y2={y(v)} stroke="var(--track)" /><text x={pl - 8} y={y(v) + 4} fontSize="11" textAnchor="end" fill="var(--ink3)">{Math.round(v)}{unit}</text></g>); })}
        {labels.map((l, i) => (i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1) && <text key={i} x={x(i)} y={H - 8} fontSize="11" textAnchor="middle" fill="var(--ink3)">{l}</text>)}
        {split != null && <g><rect x={x(split)} y={pt} width={W - pr - x(split)} height={H - pt - pb} fill="var(--soft)" /><text x={x(split) + 6} y={pt + 12} fontSize="11" fill="var(--ink2)">{splitLabel}</text></g>}
        {refLine && <g><line x1={pl} x2={W - pr} y1={y(refLine.v)} y2={y(refLine.v)} stroke={refLine.color} strokeDasharray="5 5" /><text x={W - pr} y={y(refLine.v) - 5} fontSize="11" textAnchor="end" fill={refLine.color}>{refLine.label}</text></g>}
        {series.map((s, k) => {
          const d = s.data.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join(' ');
          return (
            <g key={k}>
              {s.area && <path d={`${d} L${x(s.data.length - 1)},${y(yMin)} L${x(0)},${y(yMin)} Z`} fill={s.color} opacity=".12" />}
              <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dash ? '6 5' : undefined} strokeLinejoin="round" />
            </g>
          );
        })}
        {hov != null && <g><line x1={x(hov)} x2={x(hov)} y1={pt} y2={H - pb} stroke="var(--line2)" />{series.map((s, k) => <circle key={k} cx={x(hov)} cy={y(s.data[hov])} r="4.5" fill={s.color} stroke="var(--bg)" strokeWidth="2" />)}</g>}
      </svg>
      {hov != null && (
        <div style={{ position: 'absolute', top: 6, left: `${Math.min(70, (x(hov) / W) * 100)}%`, background: 'var(--panel)', border: '1px solid var(--line2)', borderRadius: 10, padding: '6px 10px', fontSize: 12, pointerEvents: 'none' }}>
          <b>{labels[hov]}</b>{series.map((s) => <div key={s.name} style={{ color: s.color }}>{s.name}: {s.data[hov]}{unit}</div>)}
        </div>
      )}
      <div className="legend" style={{ marginTop: 6 }}>{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
    </div>
  );
}

export function Donut({ parts, size = 170, center, sub }) {
  const tot = parts.reduce((a, p) => a + p.v, 0), r = 62, C = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg viewBox="0 0 170 170" width={size} height={size} role="img" aria-label="Donut chart">
      <g transform="rotate(-90 85 85)">
        {parts.map((p) => { const len = (p.v / tot) * C; const el = <circle key={p.k} cx="85" cy="85" r={r} fill="none" stroke={p.c} strokeWidth="20" strokeDasharray={`${len - 2} ${C}`} strokeDashoffset={-acc} />; acc += len; return el; })}
      </g>
      <text x="85" y="84" textAnchor="middle" fontSize="20" fontWeight="600" fill="var(--ink)" fontFamily="JetBrains Mono">{center}</text>
      <text x="85" y="104" textAnchor="middle" fontSize="11" fill="var(--ink3)">{sub}</text>
    </svg>
  );
}

export function Ring({ pct, size = 96, color = '#34d399', label }) {
  const r = 38, C = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} role="img" aria-label={`${pct}%`}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="var(--track)" strokeWidth="9" />
      <circle cx="48" cy="48" r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(pct / 100) * C} ${C}`} transform="rotate(-90 48 48)" />
      <text x="48" y="52" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--ink)" fontFamily="JetBrains Mono">{label ?? `${pct}%`}</text>
    </svg>
  );
}

export function HBar({ label, value, max = 100, color = 'var(--mint)', right, target }) {
  return (
    <div style={{ display: 'grid', gap: 5 }}>
      <div className="row" style={{ fontSize: 13 }}><span className="ink2">{label}</span><span className="mono" style={{ marginLeft: 'auto' }}>{right ?? value}</span></div>
      <div className="bar" style={{ marginTop: 0, height: 7 }}><i style={{ width: `${(value / max) * 100}%`, background: color }} />{target != null && <em style={{ left: `${(target / max) * 100}%` }} />}</div>
    </div>
  );
}

export function Spark({ data, color = 'var(--mint)', h = 44, max, min }) {
  const W = 300, mx = max ?? Math.max(...data) * 1.05, mn = min ?? Math.min(...data) * 0.9;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * W},${h - ((v - mn) / (mx - mn)) * (h - 4) - 2}`);
  const last = pts[pts.length - 1].split(',');
  return (
    <svg viewBox={`0 0 ${W} ${h}`} width="100%" height={h} preserveAspectRatio="none" role="img" aria-label="Live trend">
      <path d={`M${pts.join(' L')} L${W},${h} L0,${h} Z`} fill={color} opacity=".12" />
      <path d={`M${pts.join(' L')}`} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill={color} />
    </svg>
  );
}
