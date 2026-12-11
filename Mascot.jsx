// "Vaayu" — AirSight's original mascot: a little cloud-puff sensor with a leaf antenna.
// mood: 'happy' | 'meh' | 'mask' | 'wave'
const BODY = { happy: '#5eead4', meh: '#fcd34d', mask: '#fda4af', wave: '#5eead4' };
const DARK = { happy: '#0f766e', meh: '#a16207', mask: '#be123c', wave: '#0f766e' };

export default function Mascot({ mood = 'happy', size = 72, bob = true }) {
  const c = BODY[mood] || BODY.happy, k = DARK[mood] || DARK.happy;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Vaayu the AirSight mascot, ${mood}`} style={{ animation: bob ? 'bob 3s ease-in-out infinite' : 'none', overflow: 'visible', flex: 'none' }}>
      <ellipse cx="60" cy="112" rx="30" ry="5" fill="#000" opacity=".25" />
      <path d="M60 14 C60 6 66 2 72 4" stroke={k} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M72 4 C82 0 90 6 86 14 C80 16 74 12 72 4Z" fill="#34d399" stroke="#065f46" strokeWidth="1.5" />
      <circle cx="60" cy="16" r="4" fill="#38bdf8" />
      <path d="M26 78 C10 78 8 56 24 52 C22 34 42 24 54 34 C60 18 86 20 88 40 C104 38 112 56 100 68 C108 80 96 92 84 88 L34 88 C26 88 22 84 26 78Z" fill={c} stroke={k} strokeWidth="3" strokeLinejoin="round" />
      <rect x="44" y="84" width="32" height="12" rx="4" fill="var(--panel)" stroke={k} strokeWidth="2" />
      <circle cx="52" cy="90" r="2" fill="#34d399" /><circle cx="60" cy="90" r="2" fill="#34d399" opacity=".6" /><circle cx="68" cy="90" r="2" fill="#34d399" opacity=".3" />
      <g style={{ transformOrigin: '60px 58px', animation: 'blink 5s infinite' }}>
        <ellipse cx="48" cy="58" rx="6" ry="7" fill="#06201a" /><ellipse cx="74" cy="58" rx="6" ry="7" fill="#06201a" />
        <circle cx="50" cy="55" r="2" fill="#fff" /><circle cx="76" cy="55" r="2" fill="#fff" />
      </g>
      <ellipse cx="40" cy="68" rx="5" ry="3" fill="#fb7185" opacity=".45" /><ellipse cx="82" cy="68" rx="5" ry="3" fill="#fb7185" opacity=".45" />
      {mood === 'mask' ? (
        <g><path d="M44 66 Q61 62 78 66 L76 78 Q61 84 46 78Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" /><path d="M44 68 L30 62 M78 68 L92 62" stroke="#64748b" strokeWidth="2" /><path d="M50 71 H72 M51 75 H71" stroke="#94a3b8" strokeWidth="1.5" /></g>
      ) : mood === 'meh' ? (
        <path d="M52 72 Q61 70 70 72" stroke="#06201a" strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M50 69 Q61 80 72 69" stroke="#06201a" strokeWidth="3" fill="#7f1d1d" strokeLinecap="round" />
      )}
      {mood === 'wave' && <path d="M98 50 q10 -8 8 -20" stroke={k} strokeWidth="5" fill="none" strokeLinecap="round" />}
    </svg>
  );
}
