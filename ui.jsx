import I from './icons.js';
import { Circle } from 'lucide-react';
import { ALERT_TYPES } from '../data/seed.js';
import { useEffect, useRef, useState } from 'react';
import { deadline, left, useApp } from '../store/AppStore.jsx';

// Smoothly tweens to the new value whenever it changes (count-up effect).
export function Num({ v, d = 0 }) {
  const [shown, setShown] = useState(v);
  const from = useRef(v);
  useEffect(() => {
    const start = performance.now(), a = from.current, b = v;
    if (a === b) return;
    let raf;
    const step = (now) => { const k = Math.min(1, (now - start) / 700); const e = 1 - (1 - k) ** 3; const val = a + (b - a) * e; setShown(val); from.current = val; if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v]);
  return <>{Number(shown).toFixed(d)}</>;
}

export const Icon = ({ name, size = 18, ...p }) => { const C = I[name] || Circle; return <C size={size} aria-hidden="true" {...p} />; };

export const Tag = ({ k }) => <span className={`tag ${k}`}>{k}</span>;

export function Card({ title, sub, icon, tags = [], right, children, className = '', style }) {
  return (
    <section className={`card ${className}`} style={style}>
      {(title || right) && (
        <div className="ch">
          {icon && <Icon name={icon} size={18} style={{ color: 'var(--acc-ink)', marginTop: 2 }} />}
          <div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>
          <div className="r">{right}{tags.map((t) => <Tag key={t} k={t} />)}</div>
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, unit, sub, tag, icon, acc = 'var(--mint)', pct, mark }) {
  return (
    <div className="card kpi" style={{ '--acc': acc }}>
      <div className="kl">{label} {tag && <Tag k={tag} />}{icon && <Icon name={icon} size={17} />}</div>
      <div className="kv">{typeof value === 'number' ? <Num v={value} /> : value}{unit && <small> {unit}</small>}</div>
      <div className="ks">{sub}</div>
      {pct != null && <div className="bar"><i style={{ width: `${Math.min(100, pct)}%` }} />{mark != null && <em style={{ left: `${mark}%` }} />}</div>}
    </div>
  );
}

export function Mini({ label, value, sub, tag, color }) {
  return (
    <div className="card mini">
      <div className="kl" style={{ fontSize: 12 }}>{label}</div>
      <div className="kv mono" style={{ color }}>{typeof value === 'number' ? <Num v={value} /> : value}</div>
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="ks">{sub}</span>{tag && <Tag k={tag} />}</div>
    </div>
  );
}

const STATUS = {
  new: ['New', 'warn'], dispatched: ['Officer en route', 'info'], verified: ['Verified · awaiting action', 'ok'],
  actioned: ['Actioned', 'done'], escalated: ['Escalated', 'bad'], false: ['False alarm', 'done'], notified: ['DM notified', 'info'],
};

export function Sla({ a }) {
  const { s } = useApp();
  if (a.status === 'new' || a.status === 'dispatched') {
    const rem = deadline(a) - s.t;
    return <span className={`sla ${rem < 60 ? 'bad' : rem < 180 ? 'warn' : 'ok'}`}>{left(rem)} left</span>;
  }
  const [l, c] = STATUS[a.status] || ['—', 'done'];
  return <span className={`sla ${c}`}>{l}</span>;
}

export function AlertRow({ a, sel, onClick }) {
  const T = ALERT_TYPES[a.type];
  return (
    <button className={`item ${sel ? 'sel' : ''}`} onClick={onClick}>
      <span className="ii" style={{ background: T.color + '22', color: T.color }}><Icon name={T.icon} /></span>
      <span><span className="tt">{T.label} · {a.sector}</span><span className="sub" style={{ display: 'block' }}>{a.id} · {a.type === 'smog' ? `${a.probability}% chance AQI > 300` : a.type === 'complaint' ? a.note : `+${a.increment} µg/m³ ${a.pollutant} over background`}</span></span>
      <span className="end"><Sla a={a} /></span>
    </button>
  );
}

export const Seg = ({ value, options, onChange }) => (
  <div className="seg" role="tablist">{options.map(([v, l]) => <button key={v} role="tab" aria-selected={value === v} className={value === v ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>)}</div>
);

export function Toasts() {
  const { s } = useApp();
  return <div className="toastwrap" aria-live="polite">{s.toasts.map((t) => <div key={t.id} className="toast">{t.msg}</div>)}</div>;
}
