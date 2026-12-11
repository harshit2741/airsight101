import { useState } from 'react';
import { useApp, kpis, pm10Band } from './AppStore.jsx';
import { Spark } from './charts.jsx';
import { Card, Icon, Tag } from './ui.jsx';
import { SECTORS, BANDS, REGISTER } from './seed.js';

export default function Citizen() {
  const { s, d, toast } = useApp();
  const [sec, setSec] = useState('Sector 77');
  const [text, setText] = useState('');
  const [where, setWhere] = useState('Sector 77');
  const [err, setErr] = useState('');
  const [sub, setSub] = useState(false);
  const S = SECTORS.find((x) => x.name === sec);
  const z = ['A', 'B', 'C'].includes(S.zone) ? S.zone : 'BG';
  const live = Math.round(kpis(s).zoneNow[z] * (0.8 + 0.06 * S.band));
  const B = BANDS[pm10Band(live)];
  const reg = [
    ...s.alerts.filter((a) => a.status === 'actioned' && a.raisedAt > 0).map((a) => ({ date: 'Today', site: a.sector, what: a.action, dept: a.action.split('· ')[1] || 'Noida Authority', days: 0.3 })),
    ...REGISTER,
  ];
  const send = (e) => {
    e.preventDefault();
    if (text.trim().length < 8) { setErr('Describe what you see in a few words'); return; }
    d({ type: 'complaint', sector: where, text: text.trim() });
    toast('Complaint received. You\'ll get a WhatsApp update when it\'s checked.');
    setText(''); setErr('');
  };
  return (
    <>
      <div className="grid g21">
        <section className="aqi" style={{ background: B.color, color: B.ink, display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
          <div>
            <div className="row wrap" style={{ gap: 8 }}>
              <select aria-label="Choose your sector" value={sec} onChange={(e) => setSec(e.target.value)} style={{ background: '#ffffff40', border: 0, borderRadius: 10, padding: '8px 10px', fontSize: 16, fontWeight: 600, color: B.ink }}>
                {SECTORS.map((x) => <option key={x.name} style={{ color: '#000' }}>{x.name}</option>)}
              </select>
              <span style={{ fontSize: 12, background: '#00000022', borderRadius: 6, padding: '2px 8px' }}>indicative · calibrated sensor</span>
            </div>
            <div style={{ font: '700 clamp(34px,5vw,54px)/1 var(--disp)', margin: '14px 0 6px' }}>{B.name}</div>
            <div style={{ maxWidth: 360, margin: '4px 0 8px' }}><Spark data={s.series[z].map((v) => Math.round(v * (0.8 + 0.06 * S.band)))} color={B.ink} h={36} min={100} max={560} /></div>
            <div style={{ fontSize: 15 }}>AQI band {B.range} · updates live. We show bands, not exact numbers, because low-cost sensors carry about ±15–20% error.</div>
            <div style={{ marginTop: 12, fontSize: 15, fontWeight: 600 }}>Tomorrow: 70% chance of Very Poor air in the morning.</div>
            <div style={{ fontSize: 14 }}>{pm10Band(live) >= 4 ? 'Keep children indoors before 10 am. Schools have been advised.' : 'Sensitive groups should limit long outdoor exertion.'}</div>
          </div>
          <div className="bandladder" aria-label={`Current band: ${B.name}`}>
            {[...BANDS].reverse().map((b) => <div key={b.name} className={b.name === B.name ? 'on' : ''} style={{ '--bc': b.color }}><i />{b.name}</div>)}
          </div>
        </section>
        <Card title="How often were we right?" sub="Published every month" icon="Target" tags={['simulated']}>
          <div style={{ display: 'grid', gap: 10 }}>
            {[['Forecasts that came true (Very Poor days)', '78%'], ['Alerts confirmed by an officer', '63%'], ['Verified problems acted on within 24 h', '74%'], ['Complaints answered within 48 h', '88%']].map(([l, v]) => (
              <div key={l} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid var(--line)', paddingBottom: 8, fontSize: 14 }}><span className="ink2">{l}</span><b className="mono">{v}</b></div>
            ))}
          </div>
          <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>{BANDS.map((b) => <span key={b.name} style={{ background: b.color, color: b.ink, borderRadius: 6, padding: '2px 8px', fontSize: 11.5, fontWeight: 600 }}>{b.name}</span>)}</div>
        </Card>
      </div>
      <div className="grid g2">
        <Card title="Public action register" sub="A site is named only after an officer verifies it and an order is issued" icon="ScrollText">
          <div className="scroll"><table>
            <thead><tr><th>Date</th><th>Site</th><th>Action</th><th>By</th></tr></thead>
            <tbody>{reg.map((r, i) => <tr key={i}><td className="mono">{r.date}</td><td>{r.site}</td><td>{r.what.split(' · ')[0]}</td><td className="muted">{r.dept}</td></tr>)}</tbody>
          </table></div>
        </Card>
        <Card title="Report pollution" sub="Goes straight into the UPPCB alert queue" icon="MessageSquareWarning">
          <form onSubmit={send} style={{ display: 'grid', gap: 10 }} noValidate>
            <label className="field">Where<select value={where} onChange={(e) => setWhere(e.target.value)}>{SECTORS.map((x) => <option key={x.name}>{x.name}</option>)}</select></label>
            <label className="field">What do you see?<textarea rows="3" value={text} onChange={(e) => { setText(e.target.value); setErr(''); }} placeholder="Debris left uncovered near the Sector 77 park gate" /></label>
            {err && <div className="err">{err}</div>}
            <label className="field">Photo (optional)<input type="file" accept="image/*" /></label>
            <button className="btn primary" type="submit"><Icon name="Send" size={16} />Submit</button>
          </form>
          <div className="row" style={{ marginTop: 12, gap: 10 }}>
            <button className={`btn ${sub ? '' : 'primary'}`} onClick={() => { setSub(!sub); toast(sub ? 'Unsubscribed' : `WhatsApp alerts on for ${sec}`); }}><Icon name="BellRing" size={16} />{sub ? 'Subscribed' : 'Get WhatsApp alerts'}</button>
            <span className="footnote">Hindi and English · 1 message a day at most</span>
          </div>
          {s.complaints.length > 0 && <div className="footnote" style={{ marginTop: 8 }}>Your complaints: {s.complaints.map((c) => c.id).join(', ')} · status: in queue</div>}
        </Card>
      </div>
    </>
  );
}
