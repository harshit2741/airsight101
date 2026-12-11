import { useApp } from '../store/AppStore.jsx';
import { Card, Kpi, Icon, AlertRow } from '../components/ui.jsx';
import NoidaMap from '../components/NoidaMap.jsx';
import { HBar } from '../components/charts.jsx';
import { ROADS, CREWS } from '../data/seed.js';

const POS = { r1: [292, 180], r2: [340, 380], r3: [270, 206], r4: [410, 196], r5: [300, 320], r6: [330, 210] };

export default function DustCrew() {
  const { s, d, toast } = useApp();
  const orders = s.alerts.filter((a) => a.status === 'verified' && a.type !== 'industry');
  const crews = Object.entries(s.crews).map(([r, c]) => ({ x: POS[r][0] + 10, y: POS[r][1] + 10, n: c.split(' ')[1] }));
  return (
    <>
      <div className="grid g4">
        <Kpi label="Crews deployed" icon="Truck" value={Object.keys(s.crews).length} unit={`/ ${CREWS.length}`} sub="Assigned to today's ranked hotspots" pct={(Object.keys(s.crews).length / CREWS.length) * 100} />
        <Kpi label="Orders awaiting you" tag="live" icon="Gavel" value={orders.length} sub="Officer-verified, need notice or stop-work" acc="var(--orange)" pct={orders.length * 25} />
        <Kpi label="Sweeper GPS compliance" tag="simulated" icon="Navigation" value="78" unit="%" sub="Planned km actually covered yesterday" pct={78} mark={85} acc="var(--cyan)" />
        <Kpi label="Acted within 24 h" tag="target" icon="Timer" value="74" unit="%" sub="Target ≥ 70%" pct={74} mark={70} />
      </div>
      <div className="grid g21">
        <Card title="Today's ranked hotspots" sub="Priority = local increment × people exposed × persistence. Assign a crew." icon="ListOrdered" tags={['simulated']}>
          <div className="scroll"><table>
            <thead><tr><th>#</th><th>Road segment</th><th>Zone</th><th className="n">Increment</th><th className="n">People (k)</th><th className="n">Score</th><th>Crew</th></tr></thead>
            <tbody>{ROADS.map((r, i) => (
              <tr key={r.id}>
                <td className="mono">{i + 1}</td><td>{r.name}</td><td>{r.zone}</td><td className="n">+{r.inc}</td><td className="n">{r.pop}</td>
                <td className="n"><span className={`sla ${r.score > 75 ? 'bad' : r.score > 60 ? 'warn' : 'ok'}`}>{r.score}</span></td>
                <td><select aria-label={`Crew for ${r.name}`} value={s.crews[r.id] || ''} onChange={(e) => { d({ type: 'crew', road: r.id, crew: e.target.value }); toast(`${e.target.value || 'Crew'} → ${r.name}`); }} style={{ background: 'var(--bg2)', border: '1px solid var(--line2)', borderRadius: 8, padding: '5px 6px', fontSize: 12.5 }}>
                  <option value="">Unassigned</option>{CREWS.map((c) => <option key={c}>{c}</option>)}
                </select></td>
              </tr>))}</tbody>
          </table></div>
        </Card>
        <Card title="Crew map" sub="Green squares = crews on station" icon="Map">
          <NoidaMap alerts={s.alerts.filter((a) => a.type === 'dust')} crews={crews} showZones={false} height={340} />
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Verified orders to issue" sub="Sensor flags never reach you unverified" icon="FileWarning">
          <div className="list">
            {orders.map((a) => (
              <div key={a.id} style={{ display: 'grid', gap: 8 }}>
                <AlertRow a={a} />
                <div className="row wrap" style={{ gap: 8 }}>
                  <button className="btn primary sm" onClick={() => { d({ type: 'act', id: a.id, action: 'Stop-work notice · Noida Authority' }); toast('Stop-work notice issued and logged on the public register'); }}><Icon name="OctagonX" size={14} />Stop-work notice</button>
                  <button className="btn sm" onClick={() => { d({ type: 'act', id: a.id, action: 'Notice to cover debris within 24 h · Noida Authority' }); toast('Notice issued: cover debris within 24 h'); }}><Icon name="FileText" size={14} />Notice to fix</button>
                </div>
              </div>
            ))}
            {!orders.length && <div className="callout"><Icon name="CircleCheck" />No verified orders pending. Nice.</div>}
          </div>
        </Card>
        <Card title="Did the sweep work?" sub="Local increment, 3 days before vs 3 days after action" icon="ChartColumn" tags={['simulated']}>
          <div style={{ display: 'grid', gap: 12 }}>
            {[['Sec 75 main road', 118, 79], ['Sec 118 (stop-work)', 109, 64], ['Sec 150 approach', 121, 103], ['Sec 137 U-turn', 88, 81]].map(([n, b, a]) => (
              <div key={n} style={{ display: 'grid', gap: 4 }}>
                <div className="row" style={{ fontSize: 13 }}><span className="ink2">{n}</span><span className="mono" style={{ marginLeft: 'auto', color: 'var(--t-ok)' }}>−{Math.round((1 - a / b) * 100)}%</span></div>
                <HBar label="" value={b} max={140} color="#fb923c" right={`before +${b}`} />
                <HBar label="" value={a} max={140} color="#34d399" right={`after +${a}`} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
