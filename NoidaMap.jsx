import { useMemo, useState } from 'react';
import { OUTLINE, RIVER, ZONES, STATIONS, NODES, HOTSPOTS, ALERT_TYPES } from '../data/seed.js';

const COLORS = ['#00b050', '#92d050', '#e6d200', '#ff9900', '#ff3b30', '#c00000'];
const nb = (v) => (v <= 50 ? 0 : v <= 100 ? 1 : v <= 250 ? 2 : v <= 350 ? 3 : v <= 430 ? 4 : 5);

function heat(x, y, boost = 1, zf) {
  let v = 0.12;
  for (const h of HOTSPOTS) v += h.s * boost * (zf ? Math.max(0.5, Math.min(1.6, zf[h.z] ?? 1)) : 1) * Math.exp(-((x - h.x) ** 2 + (y - h.y) ** 2) / (2 * h.r * h.r));
  return Math.min(5, Math.floor(v * 5.2));
}

// Schematic Noida map: AQI heat field, zones, sensor nodes, CAAQMS stations, alert pins, upwind cone.
export default function NoidaMap({ alerts = [], selected, onSelect, showZones = true, highlight, height = 400, boost = 1, crews = [], zf, nodeVals }) {
  const zkey = zf ? Object.values(zf).map((v) => v.toFixed(2)).join() : '';
  const cells = useMemo(() => {
    const out = [], st = 16;
    for (let x = 30; x < 480; x += st) for (let y = 30; y < 420; y += st) out.push({ x, y, c: heat(x + st / 2, y + st / 2, boost, zf) });
    return out;
  }, [boost, zkey]);
  const [hoverNode, setHoverNode] = useState(null);
  const sel = alerts.find((a) => a.id === selected);
  return (
    <svg viewBox="0 0 500 430" width="100%" style={{ maxHeight: height, display: 'block' }} role="img" aria-label="Schematic map of Noida with pollution heatmap, pilot zones and sensors">
      <defs>
        <clipPath id="noida"><path d={OUTLINE} /></clipPath>
        <filter id="blur"><feGaussianBlur stdDeviation="7" /></filter>
        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="var(--soft)" /></pattern>
      </defs>
      <rect width="500" height="430" fill="url(#grid)" />
      <path d={RIVER} stroke="#38bdf8" strokeOpacity=".35" strokeWidth="9" fill="none" strokeLinecap="round" />
      <text x="16" y="420" fontSize="10" fill="#38bdf8" opacity=".7">Yamuna · Delhi side</text>
      <path d={OUTLINE} fill="var(--panel)" stroke="var(--line2)" strokeWidth="1.5" />
      <g clipPath="url(#noida)" filter="url(#blur)" opacity=".75">
        {cells.map((c, i) => <rect key={i} x={c.x} y={c.y} width="17" height="17" fill={COLORS[c.c]} />)}
      </g>
      <path d={OUTLINE} fill="none" stroke="#5eead4" strokeOpacity=".5" strokeWidth="1.5" />
      <path d="M150 220 L230 250 L400 390" stroke="var(--ink)" strokeOpacity=".35" strokeWidth="3" fill="none" strokeDasharray="1 0" />
      <text x="372" y="404" fontSize="10" fill="var(--ink)" opacity=".6" transform="rotate(42 372 404)">Noida–Gr. Noida Expressway</text>
      {showZones && ZONES.filter((z) => z.path).map((z) => (
        <g key={z.id} opacity={highlight && highlight !== z.id ? 0.35 : 1}>
          <path d={z.path} fill={z.color} fillOpacity=".06" stroke={z.color} strokeWidth="1.8" strokeDasharray="6 4" />
          <rect x={z.lx - 4} y={z.ly - 12} width={(`Zone ${z.id} · ${z.nodes} nodes`).length * 6.3 + 10} height="17" rx="5" fill="var(--bga)" />
          <text x={z.lx} y={z.ly} fontSize="11" fontWeight="600" fill={z.color}>Zone {z.id} · {z.nodes} nodes</text>
        </g>
      ))}
      <g fontSize="10" fill="var(--ink2)"><text x="56" y="128">Background · 3</text></g>
      {sel && sel.type !== 'smog' && sel.type !== 'complaint' && (
        <path d={`M${sel.x} ${sel.y} L${sel.x - 95} ${sel.y - 70} L${sel.x - 55} ${sel.y - 105} Z`} fill="#fbbf24" fillOpacity=".16" stroke="#fbbf24" strokeOpacity=".6" strokeDasharray="4 3" />
      )}
      {NODES.map((n) => (
        <g key={n.id} onMouseEnter={() => setHoverNode(n)} onMouseLeave={() => setHoverNode(null)}>
          <circle cx={n.x} cy={n.y} r="4.6" fill={nodeVals ? COLORS[nb(nodeVals[n.id])] : '#ffffff'} stroke="#0b1f19" strokeWidth="1.6" style={{ transition: 'fill .6s' }} />
        </g>
      ))}
      {STATIONS.map((s) => (
        <g key={s.id}>
          <path d={`M${s.x} ${s.y - 8} l2.4 5 5.4.6-4 3.8 1.1 5.4-4.9-2.7-4.9 2.7 1.1-5.4-4-3.8 5.4-.6z`} fill="#38bdf8" stroke="var(--bg)" strokeWidth="1" />
          <text x={s.x + 9} y={s.y + 4} fontSize="10" fill="var(--t-info)">{s.name}</text>
        </g>
      ))}
      {crews.map((c, i) => <g key={i}><rect x={c.x - 7} y={c.y - 7} width="14" height="14" rx="4" fill="#34d399" stroke="var(--bg)" /><text x={c.x} y={c.y + 4} fontSize="9" textAnchor="middle" fill="var(--on-acc)" fontWeight="700">{c.n}</text></g>)}
      {alerts.filter((a) => a.type !== 'smog').map((a) => {
        const col = ALERT_TYPES[a.type].color, on = a.id === selected;
        const live = ['new', 'dispatched', 'escalated'].includes(a.status);
        return (
          <g key={a.id} className="pin" onClick={() => onSelect && onSelect(a.id)} role="button" aria-label={`Alert ${a.id} at ${a.sector}`}>
            {live && <circle cx={a.x} cy={a.y} r="6" fill="none" stroke={col} strokeWidth="2" className="pulse" />}
            <circle cx={a.x} cy={a.y} r={on ? 9 : 7} fill={a.status === 'actioned' || a.status === 'false' ? 'var(--ink3)' : col} stroke={on ? '#fff' : 'var(--bg)'} strokeWidth="2.5" />
            {on && <g><rect x={a.x + 12} y={a.y - 22} width={a.sector.length * 6.4 + 16} height="20" rx="6" fill="var(--bga)" stroke={col} /><text x={a.x + 20} y={a.y - 8} fontSize="11" fill="var(--ink)" fontWeight="600">{a.sector}</text></g>}
          </g>
        );
      })}
      {hoverNode && <g><rect x={hoverNode.x + 8} y={hoverNode.y + 6} width="168" height="34" rx="6" fill="var(--bga)" stroke="var(--line2)" /><text x={hoverNode.x + 15} y={hoverNode.y + 20} fontSize="10.5" fill="var(--ink)">{hoverNode.id} · Zone {hoverNode.zone}</text><text x={hoverNode.x + 15} y={hoverNode.y + 34} fontSize="10" fill="var(--ink2)">{nodeVals ? `PM10 ${nodeVals[hoverNode.id]} µg/m³ · ` : ''}drift {hoverNode.drift}%</text></g>}
      <g transform="translate(452 54)"><circle r="20" fill="var(--bga)" stroke="var(--line2)" /><path d="M-9 -9 L7 7" stroke="#fbbf24" strokeWidth="3" markerEnd="" /><path d="M7 7 l-8 -1 M7 7 l-1 -8" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" /><text y="34" fontSize="10" textAnchor="middle" fill="var(--t-warn)">NW 6 km/h</text></g>
      <text x="16" y="404" fontSize="9" fill="var(--ink3)">Schematic, not to scale</text>
    </svg>
  );
}

export const MapLegend = () => (
  <div className="legend">
    {['Good', 'Satisf.', 'Moderate', 'Poor', 'V. Poor', 'Severe'].map((l, i) => <span key={l}><i style={{ background: COLORS[i] }} />{l}</span>)}
    <span><i style={{ background: '#ff9900', borderRadius: 9, border: '1.5px solid #0b1f19' }} />Sensor node (live band)</span>
    <span><i style={{ background: '#38bdf8' }} />CAAQMS</span>
    <span><i style={{ background: '#fbbf2455', border: '1px dashed #fbbf24' }} />Upwind search cone</span>
  </div>
);
