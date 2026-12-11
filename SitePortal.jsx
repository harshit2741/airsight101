import { useState } from 'react';
import { useApp } from '../store/AppStore.jsx';
import { Card, Kpi, Icon, Seg } from '../components/ui.jsx';
import { LineChart, Ring } from '../components/charts.jsx';
import { SITES, HOURS } from '../data/seed.js';

export default function SitePortal() {
  const { s, d, toast } = useApp();
  const [id, setId] = useState('p77b');
  const site = SITES.find((x) => x.id === id);
  const gap = Math.max(...site.own.map((v, i) => site.down[i] - v));
  return (
    <>
      <div className="row wrap" style={{ gap: 10 }}>
        <span className="footnote">Signed in as</span>
        <Seg value={id} onChange={setId} options={SITES.map((x) => [x.id, `${x.kind}: ${x.name.split('·')[0].trim()}`])} />
        <span className="pill">{site.reg}</span>
      </div>
      <div className="grid g4">
        <Kpi label="Open notices" icon="FileWarning" value={site.notices.filter((n) => n.status === 'open').length} sub="Respond before the deadline" acc="var(--orange)" pct={50} />
        <Kpi label="Feed gap vs neutral node" tag="simulated" icon="GitCompareArrows" value={`+${gap}`} unit="µg/m³" sub="Downwind AirSight node minus your own sensor" acc="var(--amber)" pct={Math.min(100, gap / 2)} />
        <Kpi label="Days without a verified alert" icon="CalendarCheck" value={site.green} unit="/ 30" sub="30 days earns a green-listed tier" pct={(site.green / 30) * 100} />
        <Kpi label="Sensor feed uptime" icon="Wifi" value="96" unit="%" sub="Dust-portal API condition: ≥ 90%" pct={96} mark={90} />
      </div>
      <div className="grid g21">
        <Card title="Your sensor vs AirSight's neutral pair" sub="If your feed reads lower than the downwind node, the gap is flagged for audit" icon="Radar" tags={['simulated']}>
          <LineChart labels={HOURS.map((h) => `${h}:00`)} unit="" series={[{ name: 'Upwind neutral node', data: site.up, color: 'var(--ink3)', dash: true }, { name: 'Your site sensor', data: site.own, color: '#38bdf8' }, { name: 'Downwind neutral node', data: site.down, color: '#fb923c', area: true }]} height={240} />
        </Card>
        <Card title="Green-list progress" sub="Compliance is rewarded, not only punished" icon="BadgeCheck">
          <div style={{ display: 'grid', placeItems: 'center', gap: 6 }}>
            <Ring pct={Math.round((site.green / 30) * 100)} size={130} label={`${site.green}d`} />
            <div className="footnote" style={{ textAlign: 'center' }}>Green-listed sites get fewer routine inspections and a public “verified compliant” badge.</div>
          </div>
          <div className="list" style={{ marginTop: 12 }}>
            {['Cover all debris and aggregate', 'Wind-breaking screens on all faces', 'Wheel-wash at gate', 'Keep sensor feed online ≥ 90%'].map((t, i) => (
              <div key={t} className="row" style={{ fontSize: 13 }}><Icon name={i < 2 && id === 'p77b' ? 'CircleDashed' : 'CircleCheck'} size={16} style={{ color: i < 2 && id === 'p77b' ? 'var(--t-warn)' : 'var(--t-ok)' }} />{t}</div>
            ))}
          </div>
        </Card>
      </div>
      <Card title="Notices and responses" sub="Upload proof of fixes. An officer re-checks within 24 h." icon="Inbox">
        <div className="list">
          {site.notices.map((n) => (
            <div key={n.id} className="item">
              <span className="ii" style={{ background: n.status === 'open' ? '#fb923c22' : 'var(--track)', color: n.status === 'open' ? 'var(--t-orange)' : 'var(--ink3)' }}><Icon name="FileWarning" /></span>
              <span><span className="tt">{n.id} · {n.t}</span><span className="sub" style={{ display: 'block' }}>{s.proofs[n.id] ? `Proof uploaded: ${s.proofs[n.id]} · re-inspection booked` : n.status === 'open' ? `Respond within ${n.due} h` : 'Closed'}</span></span>
              <span className="end">
                {n.status === 'open' && !s.proofs[n.id] ? (
                  <label className="btn sm"><Icon name="Upload" size={14} />Upload proof<input type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { d({ type: 'proof', id: n.id, name: f.name }); toast('Proof received. Re-inspection booked.'); } }} /></label>
                ) : <span className={`sla ${s.proofs[n.id] ? 'info' : 'done'}`}>{s.proofs[n.id] ? 'Under review' : 'Closed'}</span>}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}
