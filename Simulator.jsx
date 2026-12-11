import { useState } from 'react';
import { Card, Kpi, Icon } from '../components/ui.jsx';
import { Donut, HBar } from '../components/charts.jsx';
import NoidaMap from '../components/NoidaMap.jsx';
import { budget } from '../data/seed.js';

const FUND = [
  { k: 'UPPCB / UP Clean Air Mgmt Authority', v: 15.6, c: '#10b981', why: 'Platform + operations' },
  { k: 'CSR “adopt-a-node” (Sch. VII iv)', v: 13.2, c: '#38bdf8', why: 'Sensors + spares' },
  { k: 'NCAP public-awareness line', v: 1.0, c: '#fbbf24', why: 'Public communication' },
];

export default function Simulator() {
  const [price, setPrice] = useState(60000);
  const [roads, setRoads] = useState(3);
  const [csr, setCsr] = useState(true);
  const b = budget(price);
  const drop = Math.round(6 + roads * 3.2 - roads * roads * 0.12);
  return (
    <>
      <div className="grid g21">
        <Card title="Pilot budget simulator" sub="Move the quoted sensor price. Node count flexes, the total stays under ₹30 L." icon="Calculator" tags={['assumption']}>
          <label className="field" htmlFor="price">Quoted price per sensor node: <b className="mono" style={{ color: 'var(--ink)', fontSize: 18 }}>₹{price.toLocaleString('en-IN')}</b></label>
          <input id="price" type="range" min="30000" max="120000" step="5000" value={price} onChange={(e) => setPrice(+e.target.value)} />
          <div className="row" style={{ justifyContent: 'space-between' }}><span className="footnote">₹30k</span><span className="footnote">base ₹60k</span><span className="footnote">₹1.2 L</span></div>
          <div className="grid g3" style={{ marginTop: 14 }}>
            <Kpi label="Nodes that fit" value={b.nodes} sub="+2 spares / mobile kits" acc="var(--cyan)" pct={(b.nodes / 40) * 100} />
            <Kpi label="Pilot total" value={`₹${b.total.toFixed(2)}`} unit="L" sub="incl. 5% contingency" pct={(b.total / 30) * 100} mark={100} acc={b.total <= 30 ? 'var(--mint)' : 'var(--red)'} />
            <Kpi label="Capex share" value={Math.round((b.capex * 1.05 / b.total) * 100)} unit="%" sub={`₹${b.capex.toFixed(2)} L before contingency`} pct={(b.capex * 1.05 / b.total) * 100} acc="var(--violet)" />
          </div>
          <div className="callout" style={{ marginTop: 12, fontSize: 13 }}><Icon name="Info" />Reproduces Solution v2 §8.2: ₹45k → 27 nodes · ₹60k → 20 · ₹80k → 14 · ₹1 L → 11.</div>
        </Card>
        <Card title="Funding mix" sub="₹29.8 L at the base price" icon="PieChart" tags={['assumption']}
          right={<label className="row" style={{ fontSize: 12.5, gap: 6 }}><input type="checkbox" checked={!csr} onChange={() => setCsr(!csr)} style={{ accentColor: 'var(--red)' }} />CSR falls through</label>}>
          <div className="row wrap" style={{ gap: 16, justifyContent: 'center' }}>
            <Donut parts={FUND.map((f) => ({ ...f, v: !csr && f.v === 13.2 ? 0.01 : f.v }))} center={csr ? '₹29.8 L' : '₹16.6 L'} sub={csr ? 'fully funded' : 'funded upfront'} />
            <div style={{ display: 'grid', gap: 8, flex: 1, minWidth: 200 }}>
              {FUND.map((f) => <div key={f.k} className="row" style={{ fontSize: 13, opacity: !csr && f.v === 13.2 ? 0.4 : 1 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: f.c, flex: 'none' }} /><span>{f.k}<span className="footnote" style={{ display: 'block' }}>{f.why}</span></span><b className="mono" style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}>₹{f.v} L</b></div>)}
            </div>
          </div>
          <div className={`callout ${csr ? '' : 'amber'}`} style={{ marginTop: 12, fontSize: 13 }}><Icon name={csr ? 'ShieldCheck' : 'RefreshCw'} />{csr ? 'Year 2+: ₹14.31 L/yr from the Noida Authority, a ring-fenced share of fines and UPCAMP. Floor: ₹8.76 L/yr.' : 'Fallback: lease the sensors as a monthly service. Hardware becomes opex, so the alerts keep running.'}</div>
        </Card>
      </div>
      <div className="grid g21">
        <Card title="What-if: targeted sweeping" sub="Expected drop in local increment if crews go to the top-ranked hotspots (estimated from past verified before/after pairs)" icon="Wand2" tags={['simulated']}>
          <label className="field" htmlFor="roads">Top-ranked road segments treated daily: <b className="mono" style={{ color: 'var(--ink)', fontSize: 18 }}>{roads}</b></label>
          <input id="roads" type="range" min="0" max="10" step="1" value={roads} onChange={(e) => setRoads(+e.target.value)} />
          <div className="grid g2" style={{ marginTop: 12, alignItems: 'center' }}>
            <NoidaMap boost={1 - drop / 100} showZones={false} height={260} />
            <div style={{ display: 'grid', gap: 12 }}>
              <Kpi label="Expected increment drop" value={`−${drop}`} unit="%" sub="Zone A and B hotspots, 2-week average" pct={drop * 2.5} />
              <HBar label="Pilot target band (15–20%)" value={drop} max={40} target={15} right={drop >= 15 ? 'inside target' : 'below target'} color={drop >= 15 ? 'var(--mint)' : 'var(--amber)'} />
              <div className="footnote">An estimate, not a promise. Every live result is checked against not-yet-treated zones.</div>
            </div>
          </div>
        </Card>
        <Card title="Reality checks" icon="Scale" tags={['sourced']}>
          <div style={{ display: 'grid', gap: 14 }}>
            <HBar label="Per node over 3 yrs: ours vs IIT Kanpur network (₹ L)" value={1.22} max={1.5} right="1.22 vs 1.36" target={1.36 / 1.5 * 1.5} color="var(--cyan)" />
            <HBar label="One CAAQMS station vs this whole pilot" value={100} right="₹1–1.5 cr ≈ 3–5×" color="var(--orange)" />
            <HBar label="Share of Noida's avg annual NCAP allocation" value={1.4} max={10} right="≈ 1.4%" />
          </div>
        </Card>
      </div>
    </>
  );
}
