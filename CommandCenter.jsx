import { useMemo, useState } from 'react';
import { useApp, deadline, fmt, isOpen, kpis, pm10Band } from './AppStore.jsx';
import { Card, Kpi, Mini, AlertRow, Icon, Tag, Seg } from './ui.jsx';
import NoidaMap, { MapLegend } from './NoidaMap.jsx';
import { LineChart, Spark } from './charts.jsx';
import { ALERT_TYPES, TREND, ZONE_BASE, BANDS } from './seed.js';

const ZN = { A: 'Zone A · 7X belt', B: 'Zone B · Expressway', C: 'Zone C · Phase-II', BG: 'Background edge' };
const ZC = { A: '#34d399', B: '#38bdf8', C: '#fbbf24', BG: '#a7c4bb' };
const EVC = { ok: 'var(--t-ok)', warn: 'var(--t-warn)', bad: 'var(--t-bad)', info: 'var(--t-info)', muted: 'var(--ink3)' };
const EVI = { ok: 'CircleCheck', warn: 'Zap', bad: 'TriangleAlert', info: 'Radio', muted: 'Activity' };

export function LiveStream() {
  const { s } = useApp();
  const k = kpis(s);
  return (
    <div className="grid g2">
      <Card title="Live sensor stream" sub={`Calibrated PM10 by zone · last ${60 * 5 / 60} h · updates every tick`} icon="Activity" right={<span className="livepill"><i />LIVE</span>} tags={['simulated']}>
        {Object.keys(s.series).map((z) => {
          const v = k.zoneNow[z], b = BANDS[pm10Band(v)], inc = v - s.series.BG[59];
          return (
            <div key={z} className="zoneline">
              <span style={{ fontSize: 12.5 }}><b style={{ color: ZC[z] }}>{z === 'BG' ? 'BG' : 'Zone ' + z}</b><span className="footnote" style={{ display: 'block' }}>{ZN[z].split('· ')[1]}</span></span>
              <Spark data={s.series[z]} color={ZC[z]} min={110} max={420} />
              <span style={{ textAlign: 'right' }}><b className="mono" style={{ fontSize: 17 }}>{v}</b><span className="footnote"> µg/m³</span><span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: b.ink, background: b.color, borderRadius: 5, padding: '0 6px', marginTop: 2, textAlign: 'center', whiteSpace: 'nowrap' }}>{z === 'BG' ? 'background' : `${inc >= 0 ? '+' : '−'}${Math.abs(inc)} · ${b.name}`}</span></span>
            </div>
          );
        })}
      </Card>
      <Card title="Event feed" sub="Everything the system and the departments do, as it happens" icon="Radio" right={<span className="footnote mono">{s.speed}× speed</span>}>
        <div className="feed" aria-live="polite">
          {s.feed.slice(0, 8).map((e) => (
            <div key={e.t + e.msg} className="ev"><span className="mono muted" style={{ fontSize: 11 }}>{fmt(e.t)}</span><span style={{ color: EVC[e.k], display: 'flex' }}><Icon name={EVI[e.k]} size={14} /></span><span>{e.msg}</span></div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export function AlertDetail({ a, compact }) {
  const { s, d, toast } = useApp();
  if (!a) return <p className="muted">Select an alert on the map or in the queue.</p>;
  const T = ALERT_TYPES[a.type];
  const act = (type, extra, msg) => { d({ type, id: a.id, ...extra }); toast(msg); };
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="row wrap">
        <span className="ii" style={{ width: 36, height: 36, borderRadius: 10, display: 'grid', placeItems: 'center', background: T.color + '22', color: T.color }}><Icon name={T.icon} /></span>
        <div><b style={{ fontFamily: 'var(--disp)', fontSize: 17 }}>{T.label} · {a.sector}</b><div className="footnote">{a.id} · raised {fmt(a.raisedAt)} · owner: {T.dept} · verify by {fmt(deadline(a))}</div></div>
        <span className="spacer" />
        <span className="tag simulated">model v1.3</span><span className="tag live">cal cert #N07</span>
      </div>
      {a.type === 'smog' ? (
        <div className="callout amber"><Icon name="CloudFog" /> <span><b>{a.probability}% chance</b> of AQI above 300 in Zones A and B within 48–72 h. Calm winds and a low mixing height. Pre-positioning checklist sent to the DM task force. GRAP stays with CAQM.</span></div>
      ) : a.type === 'complaint' ? (
        <div className="callout"><Icon name="MessageSquareWarning" /> <span>“{a.note}”, triaged against the nearest nodes. No sensor spike yet, so it's queued for a routine check.</span></div>
      ) : (
        <>
          <div className="grid g4" style={{ gap: 8 }}>
            {[['Local increment', `+${a.increment} µg/m³`, a.pollutant + ' above background'], ['PM2.5 / PM10', a.ratio, a.ratio < 0.4 ? 'coarse → dust' : a.ratio > 0.6 ? 'fine → combustion' : 'mixed'], ['Wind', a.wind.split(',')[0], a.wind.split(',')[1] || 'sustained'], ['Persistence', `${a.duration} h`, a.type === 'industry' ? 'night-time' : 'working hours']].map(([l, v, sub]) => (
              <div key={l} style={{ background: 'var(--soft)', border: '1px solid var(--line)', borderRadius: 10, padding: '8px 10px' }}><div className="footnote">{l}</div><div className="mono" style={{ fontSize: 16, fontWeight: 600 }}>{v}</div><div className="footnote">{sub}</div></div>
            ))}
          </div>
          <div>
            <div className="footnote" style={{ marginBottom: 6 }}>Ranked likely sources (wind cone × ratio × hours × registry match). The AI never names a source publicly.</div>
            {a.suspects.map((x) => (
              <div key={x.name} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 120px 40px', gap: 10, alignItems: 'center', fontSize: 13, padding: '3px 0' }}>
                <span>{x.name}</span><div className="bar" style={{ marginTop: 0 }}><i style={{ width: `${x.p}%`, background: T.color }} /></div><span className="mono" style={{ textAlign: 'right' }}>{x.p}%</span>
              </div>
            ))}
          </div>
        </>
      )}
      {!compact && (
        <div className="row wrap" style={{ gap: 8 }}>
          {a.status === 'new' && <button className="btn primary" onClick={() => act('dispatch', {}, `${a.id} dispatched to field officer`)}><Icon name="Send" size={16} />Dispatch officer</button>}
          {a.type === 'dust' && isOpen(a) && <button className="btn" onClick={() => toast('Dust-portal camera: site screens missing on north face (snapshot attached)')}><Icon name="Cctv" size={16} />Dust-portal camera</button>}
          {a.status === 'verified' && <button className="btn primary" onClick={() => act('act', { action: a.type === 'industry' ? 'Show-cause notice · UPPCB' : 'Stop-work notice · Noida Authority' }, `${a.id}: order issued, added to public register`)}><Icon name="Gavel" size={16} />Issue order</button>}
          {(a.status === 'new' || a.status === 'dispatched') && <button className="btn danger" onClick={() => act('verify', { real: false }, `${a.id} marked false alarm, label sent to model`)}><Icon name="X" size={16} />False alarm</button>}
          {isOpen(a) && a.status !== 'escalated' && <button className="btn" onClick={() => act('escalate', {}, `${a.id} escalated to ADM weekly review`)}><Icon name="ArrowUpRight" size={16} />Escalate</button>}
        </div>
      )}
      <div>
        <div className="footnote" style={{ marginBottom: 4 }}>Evidence trail</div>
        <div style={{ display: 'grid', gap: 4, borderLeft: '2px solid var(--line2)', paddingLeft: 12 }}>
          {a.log.map((l, i) => <div key={i} style={{ fontSize: 12.5 }}><span className="mono muted">{fmt(l.t)}</span> · {l.msg}</div>)}
          {a.status === 'verified' && <div style={{ fontSize: 12.5, color: 'var(--t-warn)' }}>Next: statutory proof (stack test / reference station) before any penalty</div>}
        </div>
      </div>
    </div>
  );
}

export default function CommandCenter() {
  const { s, d, toast } = useApp();
  const [filter, setFilter] = useState('open');
  const open = s.alerts.filter(isOpen);
  const shown = useMemo(() => (filter === 'open' ? s.alerts.filter((a) => isOpen(a) || a.status === 'notified') : s.alerts), [s.alerts, filter]);
  const breaching = s.alerts.filter((a) => (a.status === 'new' || a.status === 'dispatched') && deadline(a) - s.t < 60).length + s.alerts.filter((a) => a.status === 'escalated').length;
  const sel = s.alerts.find((a) => a.id === s.selected);
  const k = kpis(s);
  const zf = Object.fromEntries(Object.entries(k.zoneNow).map(([z, v]) => [z, v / ZONE_BASE[z]]));
  const nOpen = open.length;
  return (
    <>
      <div className="grid g4">
        <Kpi label="Open alerts" tag="live" icon="Siren" value={nOpen} sub={<><b>{breaching}</b> at or past SLA · {s.alerts.filter((a) => a.status === 'actioned').length} actioned this week</>} pct={(open.length / 12) * 100} acc="var(--orange)" />
        <Kpi label="Verified within 4 h" tag="live" icon="Timer" value={k.onTimePct} unit="%" sub={<>Target <b>≥ 80%</b> · {s.stats.onTime} of {s.stats.vTotal} priority alerts</>} pct={k.onTimePct} mark={80} />
        <Kpi label="Alert precision" tag="live" icon="Crosshair" value={k.precision} unit="%" sub={<>AI vs fixed-threshold rule: <b>+{k.precision - 46} pts</b> (gate: +15)</>} pct={k.precision} mark={60} acc="var(--cyan)" />
        <Kpi label="Tomorrow, Zone A peak" tag="simulated" icon="CloudFog" value={Math.max(...s.forecast.A)} unit="%" sub={<>chance of <b>Very Poor</b> or worse · re-run {fmt(s.forecastRun)}</>} pct={Math.max(...s.forecast.A)} acc="var(--amber)" />
      </div>
      <div className="grid g4">
        <Mini label="Network" value="20 + 4" sub="sensor nodes + CAAQMS" tag="sourced" />
        <Mini label="Zone A now (PM10)" value={k.zoneNow.A} sub={`${k.zoneNow.A - k.zoneNow.BG >= 0 ? '+' : '−'}${Math.abs(k.zoneNow.A - k.zoneNow.BG)} µg/m³ ${k.zoneNow.A - k.zoneNow.BG >= 0 ? 'over' : 'under'} background`} tag="live" color="var(--t-warn)" />
        <Mini label="Officer labels collected" value={s.labels} sub="true / false verdicts that train the model" tag="live" color="var(--t-info)" />
        <Mini label="Pilot spend to date" value="₹21.4 L" sub="of ₹29.8 L budget" tag="assumption" color="var(--t-pink)" />
      </div>
      <LiveStream />
      <div className="grid g21">
        <Card title="Live hotspot map" sub="Local increment over background, AQI colour bands, click a pin" icon="Map" tags={['simulated']}
          right={<button className="btn sm" onClick={() => { d({ type: 'spike' }); toast('New dust spike detected in Sector 76'); }}><Icon name="Zap" size={14} />Simulate spike</button>}>
          <NoidaMap alerts={s.alerts} selected={s.selected} onSelect={(id) => d({ type: 'select', id })} zf={zf} nodeVals={s.nodeVals} />
          <MapLegend />
        </Card>
        <Card title="Alert queue" sub="SLA clocks run on pilot time · auto-escalate on breach" icon="ListChecks" right={<Seg value={filter} onChange={setFilter} options={[['open', 'Open'], ['all', 'All']]} />}>
          <div className="list">{shown.map((a) => <AlertRow key={a.id} a={a} sel={a.id === s.selected} onClick={() => d({ type: 'select', id: a.id })} />)}</div>
        </Card>
      </div>
      <div className="grid g21">
        <Card title="Why this alert" sub="Explainable by design: every number behind the flag, plus who acts next" icon="ScanSearch">
          <AlertDetail a={sel} />
        </Card>
        <Card title="Is it working?" sub="Weekly local PM10 increment: treated hotspots vs not-yet-treated" icon="TrendingDown" tags={['simulated']}>
          <LineChart labels={TREND.weeks} unit="" series={[{ name: 'Treated hotspots (Zone A, live Oct)', data: TREND.treated, color: '#34d399', area: true }, { name: 'Not yet treated (comparison)', data: TREND.control, color: '#fb923c', dash: true }]} yMin={60} yMax={110} height={230} />
          <div className="callout" style={{ marginTop: 10, fontSize: 13 }}><Icon name="Sparkles" /> <span>Treated hotspots <b>−23%</b> since go-live while comparison zones rose <b>+12%</b> with the season. The weather-adjusted gap is what we report (target: 15–20% lower).</span></div>
        </Card>
      </div>
    </>
  );
}
