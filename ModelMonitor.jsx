import { useApp, kpis } from '../store/AppStore.jsx';
import { Card, Kpi, Icon, Seg } from '../components/ui.jsx';
import { LineChart, HBar } from '../components/charts.jsx';
import { MODEL, NODES } from '../data/seed.js';

const GATES = [
  { k: 'Hotspot detection', base: 'Reading above NAAQS', ai: 'Anomaly on local increment, weather-adjusted', gate: 'Precision ≥ +15 pts', now: '+17 pts', ok: true },
  { k: 'Likely source', base: 'Nearest registered site ≤ 500 m', ai: 'Ranked by wind, PM ratio, hours, registry', gate: 'Right source in top 3 ≥ 60%', now: '66%', ok: true },
  { k: '24–72 h forecast', base: 'Persistence + IITM city forecast', ai: 'Gradient boosting, IITM as input', gate: 'MAE ≥ 15% below persistence', now: '−12%', ok: false },
];

export default function ModelMonitor() {
  const { s, d, toast } = useApp();
  return (
    <>
      <div className="grid g4">
        <Kpi label="Engine mode" icon="Cpu" value={s.aiMode === 'ai' ? 'AI' : 'Rule'} sub={s.aiMode === 'ai' ? 'AI active for detection + source' : 'Fallback: fixed-threshold rule'} acc={s.aiMode === 'ai' ? 'var(--mint)' : 'var(--amber)'} />
        <Kpi label="Precision, AI" tag="live" icon="Crosshair" value={kpis(s).precision} unit="%" sub={`${s.stats.tp} true of ${s.stats.tp + s.stats.fp} verified · rule: 46%`} pct={kpis(s).precision} mark={61} acc="var(--cyan)" />
        <Kpi label="Labels from officers" tag="live" icon="Tags" value={s.labels} sub="every verdict retrains weekly" pct={(s.labels / 500) * 100} />
        <Kpi label="Nodes needing attention" tag="simulated" icon="Wrench" value={NODES.filter((n) => n.drift > 5 || n.uptime < 85).length} sub="drift > 5% or uptime < 85%" acc="var(--amber)" pct={15} />
      </div>
      <div className="grid g21">
        <Card title="AI must beat the simple rule, every week" sub="Officer-verified alert precision, shadow mode (W1–W4) then live" icon="Scale" tags={['simulated']}
          right={<Seg value={s.aiMode} onChange={(m) => { d({ type: 'aiMode', mode: m }); toast(m === 'ai' ? 'AI engine re-enabled' : 'Switched to baseline rule. Logged in the audit trail.'); }} options={[['ai', 'AI'], ['base', 'Baseline']]} />}>
          <LineChart labels={MODEL.weeks} unit="%" yMin={30} yMax={70} split={4} splitLabel="Live" series={[{ name: 'AI anomaly model', data: [...MODEL.ai.slice(0, -1), kpis(s).precision], color: '#38bdf8', area: true }, { name: 'Fixed threshold rule', data: MODEL.base, color: '#fb923c', dash: true }]} />
          <div className="callout" style={{ fontSize: 13, marginTop: 8 }}><Icon name="ShieldCheck" /> <span><b>Auto-fallback armed.</b> If AI precision drops below baseline +15 pts for 2 straight weeks, the engine switches to the rule and logs why.</span></div>
        </Card>
        <Card title="Adoption gates" sub="From the solution's AI-vs-baseline table" icon="Lock" tags={['target']}>
          <div className="list">
            {GATES.map((g) => (
              <div key={g.k} className="item" style={{ alignItems: 'flex-start' }}>
                <span className="ii" style={{ background: g.ok ? 'color-mix(in srgb,var(--mint) 13%,transparent)' : '#fbbf2422', color: g.ok ? 'var(--t-ok)' : 'var(--t-warn)' }}><Icon name={g.ok ? 'CircleCheck' : 'Hourglass'} /></span>
                <span><span className="tt">{g.k}</span><span className="sub" style={{ display: 'block' }}>Rule: {g.base}<br />AI: {g.ai}<br />Gate: {g.gate}</span></span>
                <span className="end"><span className={`sla ${g.ok ? 'ok' : 'warn'}`}>{g.now}</span><div className="footnote" style={{ marginTop: 4 }}>{g.ok ? 'adopted' : 'baseline in use'}</div></span>
              </div>
            ))}
          </div>
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Sensor health" sub="Nightly neighbour comparison + monthly rotation to a CAAQMS" icon="Activity" tags={['simulated']}>
          <div className="scroll"><table>
            <thead><tr><th>Node</th><th>Zone</th><th className="n">Uptime</th><th className="n">Drift</th><th>Status</th></tr></thead>
            <tbody>{NODES.slice(0, 9).map((n) => (
              <tr key={n.id}><td className="mono">{n.id}</td><td>{n.zone}</td><td className="n">{n.uptime}%</td><td className="n">{n.drift}%</td>
                <td>{n.drift > 5 ? <span className="sla warn">Recalibrate</span> : n.uptime < 85 ? <span className="sla bad">Check power</span> : <span className="sla ok">Healthy</span>}</td></tr>))}</tbody>
          </table></div>
          <p className="footnote">Gaps are flagged, never silently filled, in any data used for enforcement.</p>
        </Card>
        <Card title="Calibration and data quality" sub="Protocol based on CSTEP guidance" icon="Gauge" tags={['target']}>
          <div style={{ display: 'grid', gap: 14 }}>
            <HBar label="Valid data availability (target ≥ 85%)" value={91} target={85} right="91%" />
            <HBar label="Calibrated PM2.5 error vs reference (target ≤ 20%)" value={14} max={30} target={20} right="14%" color="var(--cyan)" />
            <HBar label="Calibrated PM10 error vs reference (target ≤ 20%)" value={17} max={30} target={20} right="17%" color="var(--cyan)" />
            <HBar label="Nodes co-located at CAAQMS (3–5 required)" value={4} max={5} right="4" color="var(--violet)" />
          </div>
          <div className="row wrap" style={{ gap: 6, marginTop: 14 }}>
            {['15-day side-by-side test', 'Per-make calibration', 'Humidity correction', 'Seasonal recalibration', 'Monthly rotation'].map((x) => <span key={x} className="pill mint"><Icon name="Check" size={13} />{x}</span>)}
          </div>
        </Card>
      </div>
    </>
  );
}
