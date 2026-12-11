import { useState } from 'react';
import { useApp, fmt } from '../store/AppStore.jsx';
import { Card, Kpi, Icon, AlertRow, Seg } from '../components/ui.jsx';
import { HBar } from '../components/charts.jsx';
import { FORECAST, CHECKLIST, DEPTS } from '../data/seed.js';

const col = (p) => (p >= 70 ? '#ff3b30' : p >= 60 ? '#ff9900' : p >= 45 ? '#e6d200' : '#92d050');

export default function WarRoom() {
  const { s, d, toast } = useApp();
  const [zone, setZone] = useState('A');
  const done = CHECKLIST.filter((c) => s.checklist[c.id]).length;
  const esc = s.alerts.filter((a) => a.status === 'escalated');
  const F = s.forecast;
  const peak = Math.max(...F[zone]);
  return (
    <>
      <div className="grid g4">
        <Kpi label="Peak risk, next 72 h" tag="simulated" icon="CloudFog" value={peak} unit="%" sub={<>chance AQI &gt; 300 in Zone {zone} · <b>Sun 06:00</b></>} pct={peak} acc="var(--red)" />
        <Kpi label="Pre-positioning" icon="ClipboardCheck" value={done} unit={`/ ${CHECKLIST.length}`} sub="actions confirmed by departments" pct={(done / CHECKLIST.length) * 100} />
        <Kpi label="Escalations for review" tag="live" icon="TriangleAlert" value={esc.length} sub="SLA misses go to the ADM weekly review" acc="var(--orange)" pct={esc.length * 20} />
        <Kpi label="GRAP stage (CAQM)" tag="simulated" icon="Landmark" value="II" sub="Set by CAQM. We plan around it, never override it" acc="var(--violet)" pct={50} />
      </div>
      <div className="grid g21">
        <Card title="72-hour hotspot forecast" sub={`Probability of AQI above 300, 6-hour blocks · model re-run ${fmt(s.forecastRun)} (hourly)`} icon="CalendarClock" tags={['simulated']}
          right={<Seg value={zone} onChange={setZone} options={[['A', 'Zone A'], ['B', 'Zone B'], ['C', 'Zone C']]} />}>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FORECAST.blocks.length},minmax(0,1fr))`, gap: 6, alignItems: 'end', height: 200, padding: '8px 0' }}>
            {F[zone].map((p, i) => (
              <div key={i} title={`${FORECAST.blocks[i]}: ${p}%`} style={{ display: 'grid', gap: 4, alignItems: 'end', height: '100%' }}>
                <span className="mono" style={{ fontSize: 11, textAlign: 'center', alignSelf: 'end' }}>{p}</span>
                <div style={{ height: `${p * 1.6}px`, background: col(p), borderRadius: '6px 6px 2px 2px', opacity: 0.9, transition: 'height .6s, background .6s' }} />
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${FORECAST.blocks.length},minmax(0,1fr))`, gap: 6 }}>{FORECAST.blocks.map((b) => <span key={b} className="footnote" style={{ textAlign: 'center', fontSize: 10.5 }}>{b}</span>)}</div>
          <div style={{ marginTop: 14 }}>
            <div className="footnote" style={{ marginBottom: 6 }}>All zones at a glance</div>
            {['A', 'B', 'C'].map((z) => (
              <div key={z} style={{ display: 'grid', gridTemplateColumns: '60px repeat(12,minmax(0,1fr))', gap: 3, marginBottom: 3 }}>
                <span className="footnote">Zone {z}</span>{F[z].map((p, i) => <span key={i} title={`${p}%`} style={{ height: 18, borderRadius: 4, background: col(p) }} />)}
              </div>
            ))}
          </div>
          <div className="callout amber" style={{ marginTop: 12, fontSize: 13 }}><Icon name="Megaphone" /><span>Public message: “There is a <b>70% chance</b> of Very Poor air on Sunday morning in Sectors 74–80 and 116–150.”</span></div>
        </Card>
        <Card title="Pre-positioning checklist" sub="Each line has an owner and a deadline" icon="ListTodo">
          <div className="list">
            {CHECKLIST.map((c) => (
              <label key={c.id} className={`chk ${s.checklist[c.id] ? 'done' : ''}`}>
                <input type="checkbox" checked={!!s.checklist[c.id]} onChange={() => { d({ type: 'check', id: c.id }); if (!s.checklist[c.id]) toast(`${c.dept} confirmed`); }} />
                <span><span className="t">{c.t}</span><span className="footnote" style={{ display: 'block' }}>{c.dept} · due {c.due}</span></span>
              </label>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Department scorecard" sub="Feeds the ADM-chaired weekly review" icon="Building2" tags={['simulated']}>
          <div style={{ display: 'grid', gap: 14 }}>
            {DEPTS.map((x) => (
              <div key={x.name} style={{ display: 'grid', gap: 6 }}>
                <div className="row"><b style={{ fontSize: 14 }}>{x.name}</b><span className="spacer" /><span className="footnote">{x.open} open</span></div>
                {x.verified > 0 && <HBar label="Verified in 4 h" value={x.verified} target={80} right={`${x.verified}%`} color="var(--cyan)" />}
                <HBar label="Acted in 24 h" value={x.acted} target={70} right={`${x.acted}%`} color={x.acted < 70 ? 'var(--orange)' : 'var(--mint)'} />
              </div>
            ))}
          </div>
        </Card>
        <Card title="Weekly review: escalated alerts" sub="Missed SLAs land here automatically" icon="TriangleAlert">
          <div className="list">
            {esc.map((a) => <AlertRow key={a.id} a={a} />)}
            {!esc.length && <div className="callout"><Icon name="CircleCheck" />No escalations this week.</div>}
          </div>
          <button className="btn" style={{ marginTop: 12 }} onClick={() => toast('Weekly review pack generated: 1 page per department')}><Icon name="FileText" size={16} />Generate review pack</button>
        </Card>
      </div>
    </>
  );
}
