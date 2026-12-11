import { Card, Icon } from '../components/ui.jsx';

const FLOW = [
  { t: 'Data in', i: 'Database', c: '#38bdf8', items: ['4 CAAQMS (hourly, history)', '20 nodes + 2 mobile kits', 'IMD weather, IITM forecast', 'Dust portal, consents, OCEMS', 'Sweeper GPS, traffic, FIRMS'] },
  { t: 'Ingest + QA', i: 'Filter', c: '#a78bfa', items: ['MQTT / HTTPS ingest', 'Per-make calibration', 'Humidity correction', 'Drift + gap flags', 'Never fill enforcement data'] },
  { t: 'Models', i: 'BrainCircuit', c: '#34d399', items: ['Increment anomaly', 'Source ranking', '24–72 h forecast', 'Baseline rule (fallback)', 'Weekly retrain on labels'] },
  { t: 'Alert engine', i: 'BellRing', c: '#fbbf24', items: ['Rule + SLA clocks', 'Routing by department', 'Auto-escalation', 'Daily caps, tiers', 'Audit log per alert'] },
  { t: 'Apps', i: 'LayoutDashboard', c: '#f472b6', items: ['Command centre', 'Field officer app', 'Department desks', 'Site self-check portal', 'Citizen app + WhatsApp'] },
];
const STACK = [
  ['Frontend', 'React + Vite, role-based routes, design tokens, PWA for officers'],
  ['API', 'FastAPI (Python), OpenAPI contract, JWT with role scopes'],
  ['Data', 'PostgreSQL + PostGIS + TimescaleDB on a UPPCB-owned cloud account'],
  ['Models', 'scikit-learn / LightGBM, MLflow registry: every alert stores its model version'],
  ['Messaging', 'WhatsApp Business API + SMS gateway, Hindi and English templates'],
  ['Ops', 'Docker, one tenant config per city, open data formats + data escrow'],
];

export default function Architecture() {
  return (
    <>
      <Card title="How data becomes action" sub="Business-level architecture. Every box is open-source or a commodity service." icon="Workflow">
        <div className="flow">
          {FLOW.map((f, k) => (
            <div key={f.t} className="fbox" style={{ borderColor: f.c + '66' }}>
              <b style={{ color: f.c }}><Icon name={f.i} size={16} /> {f.t}</b>
              <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
              {k < FLOW.length - 1 && <span aria-hidden="true" style={{ position: 'absolute', right: -14, top: '45%', color: 'var(--ink3)' }}>›</span>}
            </div>
          ))}
        </div>
        <div className="callout" style={{ marginTop: 12, fontSize: 13 }}><Icon name="RefreshCw" />Feedback loop: officer verdicts in the field app flow back as training labels. The system gets more precise the more it is used.</div>
      </Card>
      <div className="grid g2">
        <Card title="Reference stack" icon="Layers"><div className="scroll"><table><tbody>{STACK.map(([k, v]) => <tr key={k}><td style={{ width: 110 }} className="muted">{k}</td><td>{v}</td></tr>)}</tbody></table></div></Card>
        <Card title="Governance built in" icon="ShieldCheck">
          <div className="list">
            {[['Database', 'UPPCB owns the data', 'Held on its own cloud account; vendors get scoped access'], ['UserCheck', 'Role-based access', 'Each stakeholder sees only the decisions they own'], ['EyeOff', 'Privacy by design', 'Sensors collect no personal data; complaints anonymised under the DPDP Act'], ['Unlock', 'No lock-in', 'Open formats, data escrow, swap any vendor'], ['FileLock2', 'Defensible', 'Tamper-evident evidence trail; AI never the basis for a penalty']].map(([i, t, x]) => (
              <div key={t} className="item"><span className="ii" style={{ background: 'color-mix(in srgb,var(--mint) 9%,transparent)', color: 'var(--acc-ink)' }}><Icon name={i} /></span><span><span className="tt">{t}</span><span className="sub" style={{ display: 'block' }}>{x}</span></span></div>
            ))}
          </div>
        </Card>
      </div>
      <Card title="This prototype's own structure" sub="The same structure a production front end would use" icon="FolderTree">
        <pre style={{ margin: 0, fontFamily: 'var(--mono)', fontSize: 12.5, color: 'var(--t-ok)', whiteSpace: 'pre-wrap' }}>{`src/
├─ store/AppStore.jsx      # single source of truth: alerts, SLA clock, reducer actions
├─ data/seed.js            # sourced figures, assumptions, simulated readings (tagged)
├─ roles.js                # role → views map (RBAC), add a stakeholder in one line
├─ components/             # Card, Kpi, Tag, Sla, charts, NoidaMap, Mascot, Tour, Palette
└─ views/                  # one file per desk: CommandCenter, FieldApp, DustCrew,
                           # WarRoom, SitePortal, Citizen, StateScale, Simulator, ...`}</pre>
      </Card>
    </>
  );
}
