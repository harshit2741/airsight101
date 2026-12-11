import { useState } from 'react';
import { Card, Kpi, Icon } from '../components/ui.jsx';
import { CITIES, UP_OUTLINE } from '../data/seed.js';

const PC = { Pilot: '#34d399', 'Phase 2': '#38bdf8', 'Phase 3': '#fbbf24' };
const STD = ['Data format (open schema)', 'Calibration protocol', 'Alert types + response deadlines', 'Model code + adoption gates', 'GeM procurement template', 'Evaluation design'];
const LOC = ['Source mix (dust vs industry vs burning)', 'Sensor density', 'Responding agency (Nagar Nigam vs Development Authority)', 'Language of public messages'];

export default function StateScale() {
  const [sel, setSel] = useState('Lucknow');
  const c = CITIES.find((x) => x.name === sel);
  return (
    <>
      <div className="grid g4">
        <Kpi label="UPCAMP programme" tag="sourced" icon="Landmark" value="$299.66" unit="M" sub="World Bank · airshed monitoring across 75 districts" acc="var(--violet)" />
        <Kpi label="Cities by FY29-30" icon="MapPinned" value="7" sub="Pilot → Phase 2 → Phase 3" pct={7 / 17 * 100} />
        <Kpi label="Nodes planned" tag="assumption" icon="Radio" value={CITIES.reduce((a, x) => a + x.nodes, 0)} sub="Density adapted per city" pct={60} acc="var(--cyan)" />
        <Kpi label="Tenant config" icon="Boxes" value="1 codebase" sub="Each city is a config file, not a fork" acc="var(--amber)" />
      </div>
      <div className="grid g21">
        <Card title="Roll-out across Uttar Pradesh" sub="Click a city · schematic map" icon="Map">
          <svg viewBox="0 0 540 340" width="100%" role="img" aria-label="Schematic map of Uttar Pradesh with phased city roll-out">
            <path d={UP_OUTLINE} fill="var(--panel)" stroke="var(--line2)" strokeWidth="2" />
            <path d="M120 60 C200 120 300 200 420 280" stroke="#38bdf8" strokeOpacity=".25" strokeWidth="6" fill="none" />
            <text x="300" y="214" fontSize="10" fill="#38bdf8" opacity=".6">Ganga</text>
            {CITIES.map((x) => (
              <g key={x.name} className="pin" onClick={() => setSel(x.name)} role="button" aria-label={x.name}>
                {x.name === sel && <circle cx={x.x} cy={x.y} r="16" fill={PC[x.phase]} opacity=".2" />}
                <circle cx={x.x} cy={x.y} r={x.phase === 'Pilot' ? 9 : 7} fill={PC[x.phase]} stroke="var(--bg)" strokeWidth="2" />
                <text x={x.x + (x.name === 'Ghaziabad' ? -12 : 12)} y={x.y + (x.name === 'Ghaziabad' ? -10 : x.name === 'Greater Noida' ? 14 : 4)} fontSize="12" fill="var(--ink)" textAnchor={x.name === 'Ghaziabad' ? 'end' : 'start'} fontWeight={x.name === sel ? 700 : 400}>{x.name}</text>
              </g>
            ))}
          </svg>
          <div className="legend">{Object.entries(PC).map(([k, v]) => <span key={k}><i style={{ background: v, borderRadius: 9 }} />{k}</span>)}</div>
        </Card>
        <Card title={c.name} sub={`${c.phase} · ${c.fy}`} icon="Building" right={<span className="pill" style={{ borderColor: PC[c.phase], color: PC[c.phase] }}>{c.status}</span>}>
          <div style={{ display: 'grid', gap: 10, fontSize: 14 }}>
            <div className="row"><span className="muted">Why this city</span><span style={{ marginLeft: 'auto', textAlign: 'right' }}>{c.why}</span></div>
            <div className="row"><span className="muted">Responding agency</span><span style={{ marginLeft: 'auto' }}>{c.depts}</span></div>
            <div className="row"><span className="muted">Planned nodes</span><span className="mono" style={{ marginLeft: 'auto' }}>{c.nodes}</span></div>
            <div className="row"><span className="muted">Go-live gate</span><span style={{ marginLeft: 'auto', textAlign: 'right' }}>{c.phase === 'Pilot' ? 'Mar 2028 evaluation' : c.phase === 'Phase 2' ? 'Noida meets its pilot targets' : 'Phase 2 SLAs met'}</span></div>
          </div>
          <pre style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 10, padding: 12, fontSize: 12, fontFamily: 'var(--mono)', color: 'var(--t-ok)', marginTop: 12 }}>{`# cities/${c.name.toLowerCase().replace(/ /g, '-')}.yaml
tenant: ${c.name.toLowerCase().replace(/ /g, '-')}
phase: "${c.phase}"
nodes: ${c.nodes}
responders: [${c.depts.split(' + ').map((x) => `"${x}"`).join(', ')}]
alerts: { dust: 4h, industry: 24h, smog: same-day }
language: [hi, en]
inherits: airsight-core@1.x`}</pre>
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Kept the same everywhere" icon="Lock"><div className="list">{STD.map((x) => <div key={x} className="row" style={{ fontSize: 14 }}><Icon name="Check" size={16} style={{ color: 'var(--acc-ink)' }} />{x}</div>)}</div></Card>
        <Card title="Adapted per city" icon="SlidersHorizontal"><div className="list">{LOC.map((x) => <div key={x} className="row" style={{ fontSize: 14 }}><Icon name="Settings2" size={16} style={{ color: 'var(--amber)' }} />{x}</div>)}</div></Card>
      </div>
      <Card title="City comparison" sub="Same metrics everywhere, so cities can be ranked fairly" icon="Table">
        <div className="scroll"><table>
          <thead><tr><th>City</th><th>Phase</th><th>Year</th><th>Status</th><th className="n">Nodes</th><th>Responders</th></tr></thead>
          <tbody>{CITIES.map((x) => <tr key={x.name} onClick={() => setSel(x.name)} style={{ cursor: 'pointer', background: x.name === sel ? 'color-mix(in srgb,var(--mint) 7%,transparent)' : undefined }}><td>{x.name}</td><td style={{ color: PC[x.phase] }}>{x.phase}</td><td className="mono">{x.fy}</td><td>{x.status}</td><td className="n">{x.nodes}</td><td className="muted">{x.depts}</td></tr>)}</tbody>
        </table></div>
      </Card>
    </>
  );
}
