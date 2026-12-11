import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp, fmt, isOpen } from './AppStore.jsx';
import { ROLES, VIEWS, roleOf } from './roles.js';
import { Icon, Toasts, Tag } from './ui.jsx';
import AirBackdrop from './AirBackdrop.jsx';
import { SIM_DATE, ALERT_TYPES } from './seed.js';
import CommandCenter from './CommandCenter.jsx';
import ModelMonitor from './ModelMonitor.jsx';
import Simulator from './Simulator.jsx';
import Architecture from './Architecture.jsx';
import FieldApp from './FieldApp.jsx';
import DustCrew from './DustCrew.jsx';
import WarRoom from './WarRoom.jsx';
import SitePortal from './SitePortal.jsx';
import Citizen from './Citizen.jsx';
import StateScale from './StateScale.jsx';

const PAGES = { command: CommandCenter, models: ModelMonitor, simulator: Simulator, architecture: Architecture, field: FieldApp, crew: DustCrew, warroom: WarRoom, portal: SitePortal, public: Citizen, scale: StateScale };

const ACCENTS = {
  emerald: { mint: '#34d399', mint2: '#10b981', inkL: '#047857', name: 'Emerald' },
  ocean: { mint: '#38bdf8', mint2: '#0ea5e9', inkL: '#0369a1', name: 'Ocean' },
  saffron: { mint: '#fb923c', mint2: '#f97316', inkL: '#c2410c', name: 'Saffron' },
  violet: { mint: '#a78bfa', mint2: '#8b5cf6', inkL: '#6d28d9', name: 'Violet' },
};
const load = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

function useTheme() {
  const initial = document.documentElement.getAttribute('data-theme') === 'light' ? 'day' : 'night';
  const [mode, setMode] = useState(() => load('airsight-mode', initial));
  const [accent, setAccent] = useState(() => load('airsight-accent', 'emerald'));
  const [bg, setBg] = useState(() => load('airsight-bg', 'flow'));
  useEffect(() => {
    const r = document.documentElement, a = ACCENTS[accent] || ACCENTS.emerald;
    r.dataset.skin = mode;
    r.style.setProperty('--mint', a.mint); r.style.setProperty('--mint2', a.mint2);
    r.style.setProperty('--acc-ink', mode === 'day' ? a.inkL : a.mint);
    save('airsight-mode', mode); save('airsight-accent', accent); save('airsight-bg', bg);
  }, [mode, accent, bg]);
  return { mode, setMode, accent, setAccent, bg, setBg };
}

function ThemeMenu({ th, onClose }) {
  useEffect(() => { const f = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  return (
    <div className="themepop" role="dialog" aria-label="Theme">
      <div><div className="footnote" style={{ marginBottom: 6 }}>Mode</div>
        <div className="seg" style={{ width: '100%' }}>{[['night', 'Moon', 'Night ops'], ['day', 'Sun', 'Day']].map(([v, i, l]) => <button key={v} className={th.mode === v ? 'on' : ''} style={{ flex: 1, display: 'inline-flex', gap: 6, justifyContent: 'center', alignItems: 'center' }} onClick={() => th.setMode(v)}><Icon name={i} size={14} />{l}</button>)}</div></div>
      <div><div className="footnote" style={{ marginBottom: 6 }}>Accent · {ACCENTS[th.accent].name}</div>
        <div className="swatches">{Object.entries(ACCENTS).map(([k, a]) => <button key={k} aria-label={a.name} className={`sw ${th.accent === k ? 'on' : ''}`} style={{ background: a.mint }} onClick={() => th.setAccent(k)}>{th.accent === k && <Icon name="Check" size={16} style={{ color: '#0b1f19' }} />}</button>)}</div></div>
      <div><div className="footnote" style={{ marginBottom: 6 }}>Background</div>
        <div className="seg" style={{ width: '100%' }}>{[['flow', 'Wind', 'Live airflow'], ['still', 'Layers', 'Still'], ['off', 'EyeOff', 'Off']].map(([v, i, l]) => <button key={v} className={th.bg === v ? 'on' : ''} style={{ flex: 1, display: 'inline-flex', gap: 6, justifyContent: 'center', alignItems: 'center' }} onClick={() => th.setBg(v)}><Icon name={i} size={14} />{l}</button>)}</div>
        <div className="footnote" style={{ marginTop: 6 }}>Wind streaks follow the map's NW wind. Haze turns amber, then red, as live PM10 rises. Move your cursor to stir the air.</div></div>
      <div className="footnote">Saved in this browser. The dashboards, map, charts and background all re-theme live.</div>
    </div>
  );
}

const getHash = () => { const h = (location.hash || '').slice(1); return PAGES[h] ? h : 'command'; };

const TOUR = [
  { view: 'command', title: 'Guided walkthrough', text: 'A dust spike just hit Sector 77: +142 µg/m³ PM10 over background. The particles are coarse (ratio 0.31) and the wind blows from the site, so the AI ranks Plot 77-B first.', run: (d) => d({ type: 'select', id: 'AL-2412' }) },
  { view: 'command', title: '1 · Detect → dispatch', text: 'UPPCB dispatches an officer. A 4-hour verification clock starts. Miss it and the alert escalates to the Regional Officer on its own.', run: (d, s) => { const a = s.alerts.find((x) => x.id === 'AL-2412'); if (a?.status === 'new') d({ type: 'dispatch', id: 'AL-2412' }); } },
  { view: 'field', title: '2 · Verify on site', text: 'The officer\'s phone opens on the top suspect. They check in, take a geo-tagged photo and record a verdict. The photo is the evidence, not the sensor. Try it, or press Next.' },
  { view: 'crew', title: '3 · Act within 24 h', text: 'Verified, so it reaches the Noida Authority desk as an order to issue, with no unverified noise. Press “Stop-work notice”, or press Next and I\'ll issue it.', run: (d, s) => { const a = s.alerts.find((x) => x.id === 'AL-2412'); if (a && ['new', 'dispatched', 'escalated'].includes(a.status)) d({ type: 'verify', id: 'AL-2412', real: true, source: 'Uncovered C&D debris', photo: true }); } },
  { view: 'public', title: '4 · Prove it in public', text: 'Only now, verified and ordered, does the site appear on the public action register. Residents see bands and chances, never raw sensor numbers.', run: (d, s) => { const a = s.alerts.find((x) => x.id === 'AL-2412'); if (a && a.status !== 'actioned') { if (a.status !== 'verified') d({ type: 'verify', id: 'AL-2412', real: true, source: 'Uncovered C&D debris' }); d({ type: 'act', id: 'AL-2412', action: 'Stop-work notice · Noida Authority' }); } } },
  { view: 'models', title: '5 · The loop learns', text: 'That verdict became one more training label. The AI must keep beating the simple rule by 15 points, or it switches itself off.' },
  { view: 'warroom', title: 'Meanwhile, 48 h ahead', text: 'There\'s a 70% chance of Very Poor air on Sunday. The DM task force pre-positions sprinklers and warns schools. GRAP stays with CAQM.' },
  { view: 'scale', title: 'Then, all of UP', text: 'Same code, same SLAs, same evaluation. Each new city is a config file. Detect → Verify → Act → Prove.' },
];

function Palette({ onClose, go }) {
  const { s, d } = useApp();
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  const opts = useMemo(() => {
    const v = Object.entries(VIEWS).map(([k, x]) => ({ k: 'v' + k, label: x.label, sub: roleOf(k).label, icon: x.icon, run: () => go(k) }));
    const a = s.alerts.map((x) => ({ k: x.id, label: `${x.id} · ${ALERT_TYPES[x.type].label}`, sub: x.sector, icon: ALERT_TYPES[x.type].icon, run: () => { go('command'); d({ type: 'select', id: x.id }); } }));
    return [...v, ...a].filter((o) => (o.label + o.sub).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  }, [q, s.alerts]);
  const pick = (o) => { o.run(); onClose(); };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <input ref={ref} value={q} placeholder="Jump to a desk or alert: “Sector 77”, “war-room”…" onChange={(e) => { setQ(e.target.value); setI(0); }}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(i + 1, opts.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(i - 1, 0)); } if (e.key === 'Enter' && opts[i]) pick(opts[i]); if (e.key === 'Escape') onClose(); }} />
        <div className="opts">{opts.map((o, k) => <button key={o.k} className={`opt ${k === i ? 'on' : ''}`} onClick={() => pick(o)}><Icon name={o.icon} size={16} /><span>{o.label}</span><span className="footnote" style={{ marginLeft: 'auto' }}>{o.sub}</span></button>)}
          {!opts.length && <div className="footnote" style={{ padding: 14 }}>No matches</div>}</div>
      </div>
    </div>
  );
}

export default function App() {
  const { s, d } = useApp();
  const [view, setView] = useState(getHash);
  const [pal, setPal] = useState(false);
  const [tour, setTour] = useState(null);
  const [focus, setFocus] = useState(false);
  const [banner, setBanner] = useState(true);
  const [tm, setTm] = useState(false);
  const th = useTheme();
  const role = roleOf(view);
  const V = VIEWS[view];
  const Page = PAGES[view];
  const go = (v) => { if (location.hash.slice(1) !== v) location.hash = v; setView(v); window.scrollTo({ top: 0 }); };
  useEffect(() => { const f = () => setView(getHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  // cursor spotlight on cards (CSS reads --mx/--my)
  useEffect(() => { const f = (e) => { const c = e.target.closest?.('.card'); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }; addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f); }, []);
  useEffect(() => { const f = (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPal(true); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const stepTo = (n) => { if (n >= TOUR.length || n < 0) { setTour(null); return; } const st = TOUR[n]; st.run?.(d, s); go(st.view); setTour(n); };
  const openCount = s.alerts.filter(isOpen).length;

  return (
    <div className={`app ${focus ? 'focus' : ''} bg-${th.bg}`}>
      <AirBackdrop mode={th.bg} />
      <aside className="side">
        <div className="brand"><div className="logo"><Icon name="Wind" size={22} /></div><div><b>AirSight</b><small>Noida hotspot-to-action control tower</small></div></div>
        <div className="rolebox">
          <label>Viewing as</label>
          <div className="roles">
            {ROLES.map((r) => (
              <button key={r.id} className={`rolebtn ${r.id === role.id ? 'on' : ''}`} onClick={() => go(r.views[0])}>
                <span className="dot" style={{ background: r.color + '22', color: r.color }}><Icon name={r.icon} size={15} /></span>{r.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="navh">{role.short} desks</div>
          <nav className="nav" aria-label="Views">
            {role.views.map((v) => (
              <button key={v} className={`navbtn ${v === view ? 'on' : ''}`} onClick={() => go(v)}>
                <Icon name={VIEWS[v].icon} size={17} />{VIEWS[v].label}
                {v === 'command' && <span className="badge sla warn">{openCount}</span>}
              </button>
            ))}
          </nav>
        </div>
        <div className="sidefoot card" style={{ padding: 12 }}>
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <span className="tipic"><Icon name="Info" size={16} /></span>
            <div style={{ fontSize: 12.5 }}><b className="tiph">How to use this desk</b><div className="ink2">{V.tip}</div></div>
          </div>
          <div className="row wrap" style={{ gap: 4, marginTop: 10 }}><Tag k="sourced" /><Tag k="target" /><Tag k="assumption" /><Tag k="simulated" /><Tag k="live" /></div>
          <div className="footnote" style={{ marginTop: 6 }}>Every figure is tagged by where it comes from.</div>
        </div>
      </aside>

      <main className="main">
        <div className="top">
          <button className="tbtn ghost" aria-label={focus ? 'Show sidebar' : 'Hide sidebar'} onClick={() => setFocus(!focus)}><Icon name={focus ? 'PanelLeftOpen' : 'PanelLeftClose'} size={17} /></button>
          <span className="crumb">{role.label} / <b>{V.label}</b></span>
          <span className="spacer" />
          <button className="tbtn" onClick={() => d({ type: 'run', on: !s.running })} aria-label={s.running ? 'Pause pilot clock' : 'Resume pilot clock'}>
            <span style={{ width: 8, height: 8, borderRadius: 9, background: s.running ? 'var(--mint)' : 'var(--ink3)', boxShadow: s.running ? '0 0 0 4px color-mix(in srgb,var(--mint) 20%,transparent)' : 'none' }} />{s.running ? 'Live' : 'Paused'}
          </button>
          <div className="seg" aria-label="Simulation speed">{[1, 5, 15].map((v) => <button key={v} className={s.speed === v ? 'on' : ''} onClick={() => d({ type: 'speed', v })}>{v}×</button>)}</div>
          <div className="clock"><b>{SIM_DATE}</b>{fmt(s.t)} IST · pilot time</div>
          <div style={{ position: 'relative' }}>
            <button className="tbtn" aria-label="Theme" aria-expanded={tm} onClick={() => setTm(!tm)}><Icon name={th.mode === 'day' ? 'Sun' : 'Moon'} size={16} /><span style={{ width: 12, height: 12, borderRadius: 4, background: 'var(--mint)' }} /></button>
            {tm && <ThemeMenu th={th} onClose={() => setTm(false)} />}
          </div>
          <button className="tbtn" onClick={() => setPal(true)}><Icon name="Search" size={16} /><span className="kbd">⌘K</span></button>
          <button className="tbtn" onClick={() => go('command')} aria-label={`${openCount} open alerts`}><Icon name="Bell" size={16} /><span className="mono">{openCount}</span></button>
          <button className="tbtn primary" onClick={() => stepTo(0)}><Icon name="PlayCircle" size={16} />Guided demo</button>
        </div>

        {banner && (
          <div className="banner">
            <Icon name="Info" size={18} style={{ color: 'var(--t-warn)', flex: 'none', marginTop: 1 }} />
            <span><b>Prototype · one winter day in the pilot.</b> Programme figures come from the AirSight Solution v2 fact register. Live readings, alerts and scores are simulated to show the workflow. Not a live system; the architecture is production-ready.</span>
            <button className="tbtn ghost" style={{ marginLeft: 'auto', height: 28 }} aria-label="Dismiss" onClick={() => setBanner(false)}><Icon name="X" size={14} /></button>
          </div>
        )}

        <div className="hero">
          <div className="ic"><Icon name={V.icon} size={24} /></div>
          <div style={{ flex: 1 }}>
            <div className="eyerow"><span className="eyebrow">{V.eyebrow}</span><span className="datepill"><Icon name="CalendarClock" size={13} />Pilot day · {SIM_DATE}</span></div>
            <h1>{V.title}</h1>
            <p className="lede">{V.lede}</p>
          </div>
        </div>

        <Page key={view} />
        <div className="footnote" style={{ textAlign: 'center', marginTop: 10 }}>AirSight Noida · Team NorthStar · Sanrakshan '26, IIM Lucknow · prototype for the UPPCB AI case challenge</div>
      </main>

      {pal && <Palette onClose={() => setPal(false)} go={go} />}
      {tour != null && (
        <div className="tour" role="dialog" aria-label="Guided demo">
          <div className="tourstep"><b>{tour + 1}</b><small>of {TOUR.length}</small></div>
          <div>
            <h4>{TOUR[tour].title}</h4>
            <p>{TOUR[tour].text}</p>
            <div className="steps">{TOUR.map((_, i) => <i key={i} className={i <= tour ? 'on' : ''} />)}</div>
            <div className="row" style={{ gap: 8 }}>
              <button className="btn sm" onClick={() => setTour(null)}>Exit</button>
              <span className="spacer" />
              {tour > 0 && <button className="btn sm" onClick={() => stepTo(tour - 1)}><Icon name="ChevronLeft" size={14} />Back</button>}
              <button className="btn primary sm" onClick={() => stepTo(tour + 1)}>{tour === TOUR.length - 1 ? 'Finish' : 'Next'}<Icon name="ChevronRight" size={14} /></button>
            </div>
          </div>
        </div>
      )}
      <Toasts />
    </div>
  );
}
