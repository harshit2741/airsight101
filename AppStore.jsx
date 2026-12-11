import { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import { SEED_ALERTS, SIM_START, ALERT_TYPES, CHECKLIST, FORECAST, NODES, ZONE_BASE, SPAWN_SITES } from '../data/seed.js';

// ---- live simulation engine helpers ----
const rnd = (a, b) => a + Math.random() * (b - a);
const diurnal = (t) => 1 + 0.14 * Math.cos(((t % 1440) - 8 * 60) / 1440 * 2 * Math.PI); // morning peak
const reading = (z, t, prev, spike) => {
  const target = ZONE_BASE[z] * diurnal(t) + spike;
  return Math.max(40, Math.round(prev + (target - prev) * 0.3 + rnd(-18, 18)));
};
const seedSeries = (z) => { const out = []; let v = ZONE_BASE[z]; for (let i = 60; i > 0; i--) { v = reading(z, SIM_START - i * 5, v, 0); out.push(v); } return out; };

const Ctx = createContext(null);
let seq = 2413;

const init = {
  t: SIM_START,
  running: true,
  alerts: SEED_ALERTS.map((a) => ({ ...a, log: [{ t: a.raisedAt, msg: 'Alert raised by AirSight engine' }] })),
  selected: 'AL-2412',
  aiMode: 'ai',
  checklist: Object.fromEntries(CHECKLIST.map((c, i) => [c.id, i === 3 || i === 5])),
  crews: { r1: 'Crew 2 · Sprinkler', r2: 'Crew 1 · MRSM' },
  complaints: [],
  proofs: {},
  toasts: [],
  labels: 368,
  speed: 1,
  series: { A: seedSeries('A'), B: seedSeries('B'), C: seedSeries('C'), BG: seedSeries('BG') },
  nodeVals: Object.fromEntries(NODES.map((n) => [n.id, ZONE_BASE[n.zone]])),
  forecast: FORECAST,
  forecastRun: SIM_START - 20,
  stats: { onTime: 31, vTotal: 37, tp: 232, fp: 136 },
  feed: [
    { t: SIM_START - 2, k: 'info', msg: 'Forecast model re-run: Zones A+B 70% chance Very Poor tomorrow' },
    { t: SIM_START - 9, k: 'ok', msg: 'AL-2410 verified on site by JE R. Verma (Sector 150)' },
    { t: SIM_START - 22, k: 'warn', msg: 'Node N05 drift 5.6%: scheduled for rotation to CAAQMS' },
  ],
};
const pushFeed = (feed, ev) => [ev, ...feed].slice(0, 14);

export const deadline = (a) => a.raisedAt + (ALERT_TYPES[a.type]?.verifyMins ?? 240);
export const isOpen = (a) => ['new', 'dispatched', 'escalated', 'verified'].includes(a.status);

function reducer(s, a) {
  const upd = (id, f) => s.alerts.map((x) => (x.id === id ? f(x) : x));
  const log = (x, msg) => ({ ...x, log: [...x.log, { t: s.t, msg }] });
  switch (a.type) {
    case 'tick': {
      const t = s.t + s.speed;
      let feed = s.feed, stats = s.stats, labels = s.labels;
      // 1. SLA escalations
      let alerts = s.alerts.map((x) => {
        if ((x.status === 'new' || x.status === 'dispatched') && t > deadline(x) && x.type !== 'smog') {
          feed = pushFeed(feed, { t, k: 'bad', msg: `${x.id} missed its SLA, auto-escalated to RO + ADM review` });
          return { ...x, status: 'escalated', log: [...x.log, { t, msg: 'SLA missed → auto-escalated to Regional Officer + ADM review' }] };
        }
        return x;
      });
      // 2. other officers / departments progress work on their own
      const p = Math.min(0.9, 0.035 * s.speed);
      alerts = alerts.map((x) => {
        if (x.id === s.selected) return x;
        if (x.status === 'new' && Math.random() < p) { feed = pushFeed(feed, { t, k: 'info', msg: `${x.id} auto-dispatched to nearest officer (${x.sector})` }); return { ...x, status: 'dispatched', officer: 'JE P. Singh', log: [...x.log, { t, msg: 'Dispatched to JE P. Singh' }] }; }
        if (x.status === 'dispatched' && Math.random() < p * 0.6) {
          const real = Math.random() < 0.68;
          labels++; stats = { ...stats, vTotal: stats.vTotal + 1, onTime: stats.onTime + (t - x.raisedAt <= 240 ? 1 : 0), tp: stats.tp + (real ? 1 : 0), fp: stats.fp + (real ? 0 : 1) };
          feed = pushFeed(feed, { t, k: real ? 'ok' : 'muted', msg: real ? `${x.id} verified on site (${x.sector})` : `${x.id} closed as false alarm, label sent to model` });
          return { ...x, status: real ? 'verified' : 'false', source: real ? 'Uncovered C&D debris' : undefined, verifiedBy: 'JE P. Singh', log: [...x.log, { t, msg: real ? 'Verified on site · geo-tagged photo stored' : 'Marked false alarm' }] };
        }
        if (x.status === 'verified' && Math.random() < p * 0.35) {
          const action = x.type === 'industry' ? 'Show-cause notice · UPPCB' : 'Notice to fix within 24 h · Noida Authority';
          feed = pushFeed(feed, { t, k: 'ok', msg: `${x.id}: ${action.split(' · ')[0]} issued (${x.sector})` });
          return { ...x, status: 'actioned', action, log: [...x.log, { t, msg: `Action: ${action}` }] };
        }
        return x;
      });
      // 3. new spikes appear
      const openN = alerts.filter((x) => ['new', 'dispatched', 'escalated'].includes(x.status)).length;
      if (openN < 8 && Math.random() < Math.min(0.5, 0.018 * s.speed)) {
        const site = SPAWN_SITES[Math.floor(Math.random() * SPAWN_SITES.length)];
        const id = `AL-${seq++}`;
        const inc = Math.round(rnd(104, 168));
        alerts = [{ id, type: site.type, sector: site.sector, zone: site.zone, x: site.x + rnd(-6, 6), y: site.y + rnd(-6, 6), raisedAt: t, status: 'new', increment: inc, pollutant: site.type === 'industry' ? 'PM2.5' : 'PM10', ratio: site.type === 'industry' ? +rnd(0.62, 0.78).toFixed(2) : +rnd(0.24, 0.38).toFixed(2), wind: site.wind, duration: +rnd(2, 3.5).toFixed(1), suspects: site.suspects, log: [{ t, msg: 'Alert raised by AirSight engine' }] }, ...alerts];
        feed = pushFeed(feed, { t, k: 'warn', msg: `New ${ALERT_TYPES[site.type].label.toLowerCase()} in ${site.sector}: +${inc} µg/m³` });
      }
      // 4. sensor readings stream
      const spikeOf = (z) => alerts.filter((x) => x.zone === z && ['new', 'dispatched', 'escalated'].includes(x.status)).reduce((a, x) => a + x.increment * 0.22, 0);
      const series = Object.fromEntries(Object.entries(s.series).map(([z, arr]) => [z, [...arr.slice(1), reading(z, t, arr[arr.length - 1], spikeOf(z))]]));
      const nodeVals = Object.fromEntries(NODES.map((n) => [n.id, Math.round(series[n.zone][59] * rnd(0.88, 1.12))]));
      if (Math.random() < 0.08 * s.speed) {
        const n = NODES[Math.floor(Math.random() * NODES.length)];
        feed = pushFeed(feed, { t, k: 'muted', msg: `${n.id} (Zone ${n.zone}) · PM10 ${nodeVals[n.id]} µg/m³ · calibrated` });
      }
      // 5. forecast model re-runs every 60 pilot minutes
      let forecast = s.forecast, forecastRun = s.forecastRun;
      if (t - forecastRun >= 60) {
        const j = () => Math.round(rnd(-4, 4));
        forecast = { ...forecast, A: forecast.A.map((v) => Math.max(10, Math.min(95, v + j()))), B: forecast.B.map((v) => Math.max(10, Math.min(95, v + j()))), C: forecast.C.map((v) => Math.max(10, Math.min(95, v + j()))) };
        forecastRun = t;
        feed = pushFeed(feed, { t, k: 'info', msg: `Forecast re-run: Zone A peak ${Math.max(...forecast.A)}% chance of AQI > 300` });
      }
      return { ...s, t, alerts, feed, stats, labels, series, nodeVals, forecast, forecastRun };
    }
    case 'speed': return { ...s, speed: a.v };
    case 'run': return { ...s, running: a.on };
    case 'select': return { ...s, selected: a.id };
    case 'dispatch': return { ...s, alerts: upd(a.id, (x) => log({ ...x, status: 'dispatched', officer: a.officer || 'JE A. Mishra' }, `Dispatched to ${a.officer || 'JE A. Mishra'}`)) };
    case 'verify': return {
      ...s,
      labels: s.labels + 1,
      stats: (() => { const x = s.alerts.find((y) => y.id === a.id); return { ...s.stats, vTotal: s.stats.vTotal + 1, onTime: s.stats.onTime + (x && s.t - x.raisedAt <= 240 ? 1 : 0), tp: s.stats.tp + (a.real ? 1 : 0), fp: s.stats.fp + (a.real ? 0 : 1) }; })(),
      feed: pushFeed(s.feed, { t: s.t, k: a.real ? 'ok' : 'muted', msg: `${a.id} ${a.real ? 'verified on site' : 'closed as false alarm'}` }),
      alerts: upd(a.id, (x) => log({ ...x, status: a.real ? 'verified' : 'false', source: a.source, photo: a.photo, verifiedBy: x.officer || 'JE A. Mishra' },
        a.real ? `Verified on site · ${a.source} · geo-tagged photo stored` : 'Marked false alarm · label sent to model')),
    };
    case 'act': return { ...s, feed: pushFeed(s.feed, { t: s.t, k: 'ok', msg: `${a.id}: ${a.action.split(' · ')[0]} issued` }), alerts: upd(a.id, (x) => log({ ...x, status: 'actioned', action: a.action }, `Action: ${a.action}`)) };
    case 'escalate': return { ...s, alerts: upd(a.id, (x) => log({ ...x, status: 'escalated' }, 'Manually escalated to ADM weekly review')) };
    case 'spike': {
      const id = `AL-${seq++}`;
      const na = { id, type: 'dust', sector: 'Sector 76', zone: 'A', x: 268, y: 184, raisedAt: s.t, status: 'new', increment: 156, pollutant: 'PM10', ratio: 0.29, wind: 'NW → site, 2.0 h', duration: 2, suspects: [{ name: 'Plot 76-C · group housing', p: 71 }, { name: 'Sec 76 haul road', p: 21 }, { name: 'Plot 77-B', p: 8 }], log: [{ t: s.t, msg: 'Alert raised by AirSight engine' }] };
      return { ...s, alerts: [na, ...s.alerts], selected: id, feed: pushFeed(s.feed, { t: s.t, k: 'warn', msg: `New dust spike in Sector 76: +156 µg/m³` }) };
    }
    case 'complaint': {
      const id = `AL-${seq++}`;
      const na = { id, type: 'complaint', sector: a.sector, zone: '—', x: 240, y: 150, raisedAt: s.t, status: 'new', increment: 0, pollutant: '—', ratio: null, wind: '—', duration: 0, note: a.text, suspects: [], log: [{ t: s.t, msg: `Citizen complaint: “${a.text}”` }] };
      return { ...s, alerts: [...s.alerts, na], complaints: [...s.complaints, { id, ...a, t: s.t }] };
    }
    case 'check': return { ...s, checklist: { ...s.checklist, [a.id]: !s.checklist[a.id] } };
    case 'crew': return { ...s, crews: { ...s.crews, [a.road]: a.crew } };
    case 'aiMode': return { ...s, aiMode: a.mode };
    case 'proof': return { ...s, proofs: { ...s.proofs, [a.id]: a.name } };
    case 'toast': return { ...s, toasts: [...s.toasts, { id: a.id, msg: a.msg }] };
    case 'untoast': return { ...s, toasts: s.toasts.filter((x) => x.id !== a.id) };
    default: return s;
  }
}

export function AppProvider({ children }) {
  const [s, d] = useReducer(reducer, init);
  useEffect(() => {
    if (!s.running) return;
    const h = setInterval(() => d({ type: 'tick' }), 1000);
    return () => clearInterval(h);
  }, [s.running]);
  const toast = useCallback((msg) => {
    const id = Math.random();
    d({ type: 'toast', id, msg });
    setTimeout(() => d({ type: 'untoast', id }), 3800);
  }, []);
  return <Ctx.Provider value={{ s, d, toast }}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);

export const fmt = (m) => {
  const mm = ((m % 1440) + 1440) % 1440;
  return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
};
export const left = (mins) => {
  if (mins <= 0) return 'overdue';
  const h = Math.floor(mins / 60), m = mins % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
};

// derived live KPIs
export const kpis = (s) => ({
  onTimePct: Math.round((s.stats.onTime / s.stats.vTotal) * 100),
  precision: Math.round((s.stats.tp / (s.stats.tp + s.stats.fp)) * 100),
  zoneNow: Object.fromEntries(Object.entries(s.series).map(([z, a]) => [z, a[a.length - 1]])),
});
// PM10 (µg/m³) → AQI band index 0–5 (CPCB breakpoints)
export const pm10Band = (v) => (v <= 50 ? 0 : v <= 100 ? 1 : v <= 250 ? 2 : v <= 350 ? 3 : v <= 430 ? 4 : 5);
