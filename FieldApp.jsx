import { useState } from 'react';
import { useApp, fmt, deadline, left } from '../store/AppStore.jsx';
import { Card, Icon, Sla } from '../components/ui.jsx';
import Mascot from '../components/Mascot.jsx';
import { ALERT_TYPES } from '../data/seed.js';

const SOURCES = ['Uncovered C&D debris', 'No wind-breaking screens', 'Road dust / haul road', 'Open burning', 'DG set / stack', 'Nothing found'];

export default function FieldApp() {
  const { s, d, toast } = useApp();
  const tasks = s.alerts.filter((a) => ['new', 'dispatched', 'escalated'].includes(a.status) && a.type !== 'smog');
  const [open, setOpen] = useState(null);
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState(null);
  const [src, setSrc] = useState('');
  const [err, setErr] = useState('');
  const a = s.alerts.find((x) => x.id === open);
  const start = (id) => { setOpen(id); setStep(0); setPhoto(null); setSrc(''); setErr(''); const t = s.alerts.find((x) => x.id === id); if (t.status === 'new') d({ type: 'dispatch', id }); };
  const onFile = (e) => { const f = e.target.files?.[0]; if (f) { const r = new FileReader(); r.onload = () => setPhoto(r.result); r.readAsDataURL(f); } };
  const fake = () => setPhoto('data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150"><rect width="300" height="150" fill="#8a7a62"/><rect y="95" width="300" height="55" fill="#6b5d48"/><path d="M20 95 L70 40 L120 95Z" fill="#a89878"/><path d="M90 95 L150 30 L210 95Z" fill="#b5a584"/><rect x="220" y="20" width="50" height="75" fill="#c9c2b3"/><rect x="226" y="28" width="10" height="10" fill="#6b7280"/><rect x="244" y="28" width="10" height="10" fill="#6b7280"/><circle cx="150" cy="25" r="40" fill="#e5e0d5" opacity=".35"/><text x="8" y="144" font-family="monospace" font-size="10" fill="#fff">28.5674N 77.3792E · ${fmt(s.t)} IST · JE A. Mishra</text></svg>`));
  const submit = (real) => {
    if (real && !src) { setErr('Pick the source you saw first'); return; }
    d({ type: 'verify', id: a.id, real, source: src, photo: !!photo });
    toast(real ? `${a.id} verified on site. Order desk notified.` : `${a.id} closed as false alarm. Model learns from it.`);
    setStep(3);
  };
  return (
    <div className="grid g12">
      <div className="phone" aria-label="Field officer mobile app">
        <div className="notch"><span>{fmt(s.t)}</span><span>AirSight Field</span><span>5G ▮▮▮</span></div>
        <div className="scr">
          {!a ? (
            <>
              <div className="row"><Mascot size={44} mood="wave" bob={false} /><div><b style={{ fontFamily: 'var(--disp)' }}>Good morning, Ankit</b><div className="footnote">JE · UPPCB RO Noida · {tasks.length} tasks today</div></div></div>
              <div className="footnote">Your inspection queue, sorted by SLA</div>
              {tasks.sort((x, y) => deadline(x) - deadline(y)).map((t) => {
                const T = ALERT_TYPES[t.type];
                return (
                  <button key={t.id} className="item" onClick={() => start(t.id)}>
                    <span className="ii" style={{ background: T.color + '22', color: T.color }}><Icon name={T.icon} /></span>
                    <span><span className="tt" style={{ fontSize: 13 }}>{t.sector}</span><span className="sub" style={{ display: 'block' }}>{T.label}</span></span>
                    <span className="end"><Sla a={t} /></span>
                  </button>
                );
              })}
              {!tasks.length && <div className="callout"><Icon name="PartyPopper" />All clear. No open inspections.</div>}
            </>
          ) : (
            <>
              <button className="btn sm" style={{ justifySelf: 'start' }} onClick={() => setOpen(null)}><Icon name="ChevronLeft" size={14} />Queue</button>
              <div><b style={{ fontFamily: 'var(--disp)', fontSize: 17 }}>{a.sector}</b><div className="footnote">{a.id} · {ALERT_TYPES[a.type].label} · {left(deadline(a) - s.t)} to verify</div></div>
              <div className="step">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
              {step === 0 && (
                <>
                  <div className="card" style={{ padding: 12 }}>
                    <div className="footnote">Head to the top suspect, upwind of the alert</div>
                    <b>{a.suspects[0]?.name || a.sector}</b>
                    <div className="footnote">{a.wind} · +{a.increment} µg/m³ {a.pollutant}</div>
                    <svg viewBox="0 0 280 100" width="100%" style={{ marginTop: 8 }}><rect width="280" height="100" rx="10" fill="var(--panel)" /><path d="M20 80 C80 70 120 30 200 26" stroke="#34d399" strokeWidth="3" fill="none" strokeDasharray="6 5" /><circle cx="20" cy="80" r="6" fill="#38bdf8" /><circle cx="200" cy="26" r="8" fill="#fb923c" /><text x="30" y="92" fontSize="10" fill="var(--ink2)">You · 1.2 km</text><text x="150" y="16" fontSize="10" fill="var(--t-orange)">Suspect site</text></svg>
                  </div>
                  <button className="btn primary" onClick={() => { setStep(1); toast('Geo check-in recorded: inside 100 m of the site'); }}><Icon name="MapPin" size={16} />Check in at site</button>
                </>
              )}
              {step === 1 && (
                <>
                  <div className="photo">{photo ? <img src={photo} alt="Inspection photo" /> : <span><Icon name="Camera" /> Geo-tagged photo (evidence)</span>}</div>
                  <div className="row" style={{ gap: 8 }}>
                    <label className="btn" style={{ flex: 1 }}><Icon name="Upload" size={16} />Upload<input type="file" accept="image/*" hidden onChange={onFile} /></label>
                    <button className="btn" style={{ flex: 1 }} onClick={fake}><Icon name="Camera" size={16} />Demo photo</button>
                  </div>
                  <button className="btn primary" disabled={!photo} onClick={() => setStep(2)}>Continue</button>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="footnote">What did you find?</div>
                  <div className="chipset">{SOURCES.map((x) => <button key={x} className={`chip ${src === x ? 'on' : ''}`} onClick={() => { setSrc(x); setErr(''); }}>{x}</button>)}</div>
                  {err && <div className="err">{err}</div>}
                  <button className="btn primary" onClick={() => submit(true)}><Icon name="CircleCheck" size={16} />Real problem: verify</button>
                  <button className="btn danger" onClick={() => submit(false)}><Icon name="X" size={16} />False alarm</button>
                  <div className="footnote">Your verdict becomes a training label. The photo is the evidence, not the sensor.</div>
                </>
              )}
              {step === 3 && (
                <div style={{ display: 'grid', placeItems: 'center', gap: 10, textAlign: 'center', paddingTop: 30 }}>
                  <Mascot size={90} mood="happy" />
                  <b style={{ fontFamily: 'var(--disp)', fontSize: 18 }}>Submitted</b>
                  <div className="footnote">Evidence locked with timestamp, GPS and model version. Order desk notified.</div>
                  <button className="btn" onClick={() => setOpen(null)}>Back to queue</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <div className="grid" style={{ alignContent: 'start' }}>
        <Card title="Why officers use it" icon="Smartphone">
          <div className="list">
            {[['Route', 'Navigation', 'Inspection opens on the most likely source, with the wind cone, not just the sensor location'], ['Camera', 'Evidence, not opinion', 'Geo-tagged, timestamped photos go to an evidence locker that can\'t be edited'], ['Tags', 'Every verdict trains the model', 'Real problem or false alarm both become labels, so precision rises week by week'], ['WifiOff', 'Works offline', 'Queues submissions on patchy networks and syncs when back online']].map(([i, t, x]) => (
              <div key={t} className="item"><span className="ii" style={{ background: 'color-mix(in srgb,var(--mint) 9%,transparent)', color: 'var(--acc-ink)' }}><Icon name={i} /></span><span><span className="tt">{t}</span><span className="sub" style={{ display: 'block' }}>{x}</span></span></div>
            ))}
          </div>
        </Card>
        <Card title="Evidence ladder" sub="How UPPCB defends an action" icon="Scale">
          <div className="grid g3" style={{ gap: 8 }}>
            {[['1 · Sensor flag', 'prioritises where to look', '#38bdf8'], ['2 · Officer inspection', 'geo-tagged photo = evidence', '#34d399'], ['3 · Statutory measurement', 'stack test / reference station = proof', '#fbbf24']].map(([t, x, c], i) => (
              <div key={t} style={{ border: `1px solid ${c}55`, background: c + '12', borderRadius: 12, padding: 12, marginTop: (2 - i) * 14 }}><b style={{ color: c, fontSize: 13 }}>{t}</b><div className="footnote">{x}</div></div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
