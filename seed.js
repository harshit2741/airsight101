// Seed data for the prototype.
// SOURCED = from AirSight Solution v2 fact register; TARGET/ASSUMPTION = team design choices;
// SIMULATED = illustrative live readings for the demo (not real measurements).

export const SIM_DATE = '18 Dec 2027';
export const SIM_START = 10 * 60 + 36; // 10:36 IST, in minutes

export const ZONES = [
  { id: 'A', name: '7X belt', sectors: 'Sec 74–80, 116–120', nodes: 7, color: '#34d399', live: 'Oct', why: '2021 hotspot list · NGT OA 509/2025', path: 'M258 160 L352 150 L372 222 L300 246 L250 224 Z', lx: 268, ly: 176 },
  { id: 'B', name: 'Expressway corridor', sectors: 'Sec 125 → 150', nodes: 6, color: '#38bdf8', live: 'Nov', why: 'Expressway + Sec 150 on 2021 list', path: 'M196 238 L252 236 L392 372 L350 398 L212 284 Z', lx: 300, ly: 330 },
  { id: 'C', name: 'Phase-II industrial', sectors: 'Sec 81–89', nodes: 4, color: '#fbbf24', live: 'Dec', why: 'CAQM drive, 8 May 2026', path: 'M378 150 L452 160 L456 238 L388 236 Z', lx: 386, ly: 168 },
  { id: 'BG', name: 'Background edge', sectors: 'Delhi-facing west', nodes: 3, color: 'var(--ink2)', live: 'Oct', why: 'Upwind in NW winds', path: '', lx: 40, ly: 120 },
];

export const OUTLINE = 'M70 60 L210 40 L330 58 L440 110 L470 170 L462 250 L420 300 L400 380 L350 408 L280 360 L200 300 L120 330 L60 290 L48 200 Z';
export const RIVER = 'M60 40 C30 120 50 200 34 300 C28 340 60 360 90 400';

export const STATIONS = [
  { id: 'S1', name: 'Sector 1', x: 132, y: 92 },
  { id: 'S62', name: 'Sector 62', x: 318, y: 96 },
  { id: 'S116', name: 'Sector 116', x: 334, y: 204 },
  { id: 'S125', name: 'Sector 125', x: 214, y: 250 },
];

export const NODES = [
  // zone A (7)
  [272, 178, 'A'], [300, 170, 'A'], [332, 168, 'A'], [352, 196, 'A'], [312, 228, 'A'], [276, 214, 'A'], [292, 198, 'A'],
  // zone B (6)
  [230, 258, 'B'], [262, 286, 'B'], [300, 318, 'B'], [336, 350, 'B'], [356, 384, 'B'], [322, 372, 'B'],
  // zone C (4)
  [396, 176, 'C'], [432, 182, 'C'], [404, 222, 'C'], [440, 226, 'C'],
  // background (3)
  [70, 150, 'BG'], [76, 240, 'BG'], [116, 306, 'BG'],
].map(([x, y, z], i) => ({ id: `N${String(i + 1).padStart(2, '0')}`, x, y, zone: z, drift: [0.4, 1.1, 2.3, 0.8, 5.6, 1.4, 0.9][i % 7], uptime: [98, 96, 93, 99, 81, 95, 97][i % 7] }));

export const HOTSPOTS = [
  { x: 300, y: 196, s: 1.0, r: 46, z: 'A' },
  { x: 350, y: 370, s: 0.8, r: 42, z: 'B' },
  { x: 418, y: 200, s: 0.7, r: 38, z: 'C' },
  { x: 236, y: 262, s: 0.45, r: 50, z: 'B' },
  { x: 180, y: 120, s: 0.25, r: 60, z: 'BG' },
];

export const ALERT_TYPES = {
  dust: { label: 'Construction dust spike', icon: 'HardHat', color: '#fb923c', dept: 'Noida Authority', verifyMins: 240 },
  industry: { label: 'Industrial exceedance', icon: 'Factory', color: '#a78bfa', dept: 'UPPCB', verifyMins: 1440 },
  smog: { label: 'Winter smog forecast', icon: 'CloudFog', color: '#38bdf8', dept: 'DM task force', verifyMins: 360 },
  complaint: { label: 'Citizen complaint', icon: 'MessageSquareWarning', color: '#f472b6', dept: 'UPPCB', verifyMins: 480 },
};

export const SEED_ALERTS = [
  { id: 'AL-2412', type: 'dust', sector: 'Sector 77', zone: 'A', x: 300, y: 192, raisedAt: 7 * 60 + 30, status: 'new', increment: 142, pollutant: 'PM10', ratio: 0.31, wind: 'NW → site, 2.5 h', duration: 2.5, suspects: [{ name: 'Plot 77-B · residential tower', p: 78 }, { name: 'Haul road, Sec 78', p: 14 }, { name: 'Plot 76-C', p: 8 }] },
  { id: 'AL-2409', type: 'industry', sector: 'Sector 84', zone: 'C', x: 420, y: 202, raisedAt: 2 * 60 + 40, status: 'dispatched', increment: 88, pollutant: 'PM2.5', ratio: 0.71, wind: 'E → receptor, 3.4 h', duration: 3.4, suspects: [{ name: 'Unit H-14 · hosiery dyeing', p: 61 }, { name: 'DG set cluster, Sec 84', p: 27 }, { name: 'Open burning (unregistered)', p: 12 }] },
  { id: 'AL-2410', type: 'dust', sector: 'Sector 150', zone: 'B', x: 350, y: 372, raisedAt: 8 * 60 + 5, status: 'verified', increment: 121, pollutant: 'PM10', ratio: 0.28, wind: 'W → site, 2.1 h', duration: 2.1, suspects: [{ name: 'Plot 150-SC · township', p: 83 }, { name: 'Expressway shoulder', p: 17 }], verifiedBy: 'JE R. Verma', source: 'Uncovered C&D debris' },
  { id: 'AL-2405', type: 'dust', sector: 'Sector 118', zone: 'A', x: 330, y: 220, raisedAt: 9 * 60 - 1440, status: 'actioned', increment: 109, pollutant: 'PM10', ratio: 0.33, wind: 'NW → site', duration: 3, suspects: [{ name: 'Plot 118-A', p: 72 }], verifiedBy: 'JE S. Khan', source: 'No wind-breaking screens', action: 'Stop-work notice · Noida Authority' },
  { id: 'AL-2407', type: 'dust', sector: 'Sector 79', zone: 'A', x: 278, y: 212, raisedAt: 3 * 60 + 50, status: 'escalated', increment: 117, pollutant: 'PM10', ratio: 0.36, wind: 'N → site, 2.2 h', duration: 2.2, suspects: [{ name: 'Plot 79-D · commercial', p: 69 }, { name: 'Road dust, Sec 79 main', p: 31 }] },
  { id: 'AL-2411', type: 'smog', sector: 'Zones A + B', zone: 'A', x: 260, y: 260, raisedAt: 9 * 60 + 30, status: 'notified', increment: 0, pollutant: 'AQI', ratio: null, wind: 'Calm, low mixing height', duration: 0, probability: 70, suspects: [] },
];

export const REGISTER = [
  { date: '17 Dec', site: 'Plot 118-A, Sector 118', what: 'Stop-work notice after verified dust spike', dept: 'Noida Authority', days: 0.6 },
  { date: '15 Dec', site: 'Unit G-22, Sector 83', what: 'Show-cause notice; stack test scheduled', dept: 'UPPCB', days: 1.0 },
  { date: '12 Dec', site: 'Sector 75 main road', what: 'Mechanised sweeping + sprinkling, 3 days', dept: 'Noida Authority', days: 0.4 },
  { date: '09 Dec', site: 'Plot 150-TR, Sector 150', what: 'Environmental compensation recommended', dept: 'UPPCB', days: 0.9 },
];

export const SECTORS = [
  { name: 'Sector 77', zone: 'A', band: 4 }, { name: 'Sector 78', zone: 'A', band: 4 }, { name: 'Sector 118', zone: 'A', band: 3 },
  { name: 'Sector 150', zone: 'B', band: 4 }, { name: 'Sector 137', zone: 'B', band: 3 }, { name: 'Sector 128', zone: 'B', band: 3 },
  { name: 'Sector 84', zone: 'C', band: 5 }, { name: 'Sector 88', zone: 'C', band: 4 },
  { name: 'Sector 62', zone: '—', band: 3 }, { name: 'Sector 18', zone: '—', band: 3 }, { name: 'Sector 1', zone: 'BG', band: 3 },
];

export const BANDS = [
  { name: 'Good', range: '0–50', color: '#00b050', ink: '#032b14', mood: 'happy' },
  { name: 'Satisfactory', range: '51–100', color: '#92d050', ink: '#1f3606', mood: 'happy' },
  { name: 'Moderate', range: '101–200', color: '#e6d200', ink: '#3a3300', mood: 'meh' },
  { name: 'Poor', range: '201–300', color: '#ff9900', ink: '#3d2300', mood: 'meh' },
  { name: 'Very Poor', range: '301–400', color: '#ff3b30', ink: '#fff', mood: 'mask' },
  { name: 'Severe', range: '401–500', color: '#c00000', ink: '#fff', mood: 'mask' },
];

// increment trend (µg/m³ PM10 local increment), weekly, SIMULATED
export const TREND = {
  weeks: ['Oct 4', 'Oct 11', 'Oct 18', 'Oct 25', 'Nov 1', 'Nov 8', 'Nov 15', 'Nov 22', 'Nov 29', 'Dec 6', 'Dec 13'],
  treated: [96, 94, 90, 86, 83, 80, 78, 77, 75, 76, 74],
  control: [92, 95, 97, 99, 101, 100, 103, 104, 102, 105, 103],
};

export const MODEL = {
  weeks: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12'],
  ai: [41, 45, 48, 52, 55, 57, 58, 60, 61, 62, 63, 63],
  base: [44, 45, 44, 46, 45, 47, 46, 46, 45, 47, 46, 46],
  labels: [12, 31, 55, 82, 110, 146, 181, 214, 252, 290, 331, 368],
};

// 72 h forecast probability of AQI > 300, by zone, 6-h blocks (SIMULATED)
export const FORECAST = {
  blocks: ['Sat 12', 'Sat 18', 'Sun 00', 'Sun 06', 'Sun 12', 'Sun 18', 'Mon 00', 'Mon 06', 'Mon 12', 'Mon 18', 'Tue 00', 'Tue 06'],
  A: [32, 48, 66, 74, 58, 62, 71, 70, 52, 44, 38, 30],
  B: [28, 44, 61, 70, 55, 60, 68, 66, 49, 40, 33, 27],
  C: [36, 52, 64, 69, 50, 54, 63, 61, 45, 39, 35, 31],
};

export const CHECKLIST = [
  { id: 'c1', t: 'Pre-position 6 water sprinklers on top-5 forecast hotspots', dept: 'Noida Authority', due: 'Sat 18:00' },
  { id: 'c2', t: 'Night mechanised sweeping, Sec 77–79 & 150 arterials', dept: 'Noida Authority', due: 'Sat 23:00' },
  { id: 'c3', t: 'Junction diversion plan for Sec 18, 37 & Expressway ramps', dept: 'Traffic police', due: 'Sun 06:00' },
  { id: 'c4', t: 'Advisory to 42 schools & 118 RWAs (WhatsApp + SMS)', dept: 'District admin', due: 'Sat 16:00' },
  { id: 'c5', t: 'Night inspection squad for Phase-II DG sets', dept: 'UPPCB', due: 'Sat 22:00' },
  { id: 'c6', t: 'Brief CAQM on zone forecast (GRAP stays with CAQM)', dept: 'UPPCB', due: 'Sat 14:00' },
];

export const DEPTS = [
  { name: 'Noida Authority', verified: 86, acted: 74, open: 3 },
  { name: 'UPPCB RO', verified: 91, acted: 78, open: 2 },
  { name: 'Traffic police', verified: 0, acted: 64, open: 1 },
  { name: 'District admin', verified: 0, acted: 88, open: 0 },
];

export const ROADS = [
  { id: 'r1', name: 'Sec 77–78 main road', zone: 'A', inc: 142, pop: 41, score: 94 },
  { id: 'r2', name: 'Sec 150 approach road', zone: 'B', inc: 121, pop: 22, score: 82 },
  { id: 'r3', name: 'Sec 79 service lane', zone: 'A', inc: 117, pop: 33, score: 80 },
  { id: 'r4', name: 'Sec 84–85 industrial link', zone: 'C', inc: 96, pop: 12, score: 63 },
  { id: 'r5', name: 'Expressway U-turn, Sec 137', zone: 'B', inc: 88, pop: 18, score: 59 },
  { id: 'r6', name: 'Sec 116 market road', zone: 'A', inc: 71, pop: 37, score: 55 },
];
export const CREWS = ['Crew 1 · MRSM', 'Crew 2 · Sprinkler', 'Crew 3 · Anti-smog gun', 'Crew 4 · Manual'];

export const SITES = [
  { id: 'p77b', name: 'Plot 77-B · residential tower', kind: 'Builder', reg: 'Dust portal ID NDA/C&D/0412', own: [180, 190, 210, 240, 280, 300, 265, 230], up: [160, 165, 170, 175, 178, 182, 180, 176], down: [205, 230, 280, 330, 390, 420, 360, 300], green: 12,
    notices: [{ id: 'NT-881', t: 'Dust spike verified · cover debris, install screens', due: 22, status: 'open' }, { id: 'NT-842', t: 'Sensor feed offline 6 h on 12 Dec', due: 0, status: 'closed' }] },
  { id: 'h14', name: 'Unit H-14 · hosiery dyeing, Sec 84', kind: 'Industry', reg: 'CTO UPPCB/NOI/2219 · OCEMS linked', own: [90, 95, 92, 98, 104, 110, 108, 100], up: [70, 72, 74, 76, 75, 77, 76, 74], down: [92, 118, 150, 172, 160, 140, 122, 110], green: 4,
    notices: [{ id: 'NT-879', t: 'Night PM2.5 spike downwind · inspection scheduled', due: 18, status: 'open' }] },
];
export const HOURS = ['06', '08', '10', '12', '14', '16', '18', '20'];

export const CITIES = [
  { name: 'Noida', phase: 'Pilot', fy: 'FY27-28', x: 118, y: 88, status: 'Live', nodes: 20, depts: 'Noida Authority', why: 'Proof site' },
  { name: 'Ghaziabad', phase: 'Phase 2', fy: 'FY28-29', x: 110, y: 74, status: 'Planned', nodes: 24, depts: 'Nagar Nigam + GDA', why: '#1 most polluted, winter 2025-26 (CREA)' },
  { name: 'Greater Noida', phase: 'Phase 2', fy: 'FY28-29', x: 128, y: 100, status: 'Planned', nodes: 16, depts: 'GNIDA', why: 'Same CAQM/GRAP rules' },
  { name: 'Agra', phase: 'Phase 3', fy: 'FY29-30', x: 112, y: 160, status: 'Scoping', nodes: 18, depts: 'Nagar Nigam + ADA', why: 'Large non-attainment city' },
  { name: 'Lucknow', phase: 'Phase 3', fy: 'FY29-30', x: 290, y: 190, status: 'Scoping', nodes: 26, depts: 'Nagar Nigam + LDA', why: 'State capital' },
  { name: 'Kanpur', phase: 'Phase 3', fy: 'FY29-30', x: 252, y: 224, status: 'Scoping', nodes: 24, depts: 'Nagar Nigam + KDA', why: 'IIT Kanpur source study (2022)' },
  { name: 'Varanasi', phase: 'Phase 3', fy: 'FY29-30', x: 408, y: 268, status: 'Scoping', nodes: 16, depts: 'Nagar Nigam + VDA', why: 'Dense old-city exposure' },
];
export const UP_OUTLINE = 'M70 40 L140 20 L200 60 L260 70 L330 120 L420 150 L500 190 L520 250 L470 300 L400 300 L350 330 L300 290 L240 280 L190 300 L150 260 L120 200 L90 180 L60 120 Z';

// Budget model reproduces Solution v2 §8.1–8.2 exactly.
export function budget(price) {
  const p = price / 1e5; // ₹ L per node
  const fixedRec = 11.68 - 0.594; // recurring excl. SIM
  const total = (n) => 1.05 * ((n + 2) * p + 3.5 + (n + 2) * 0.027 + fixedRec);
  let n = 0;
  while (total(n + 1) <= 30) n++;
  return { nodes: n, total: total(n), capex: (n + 2) * p + 3.5, recurring: (n + 2) * 0.027 + fixedRec };
}

// live engine parameters (SIMULATED)
export const ZONE_BASE = { A: 250, B: 225, C: 215, BG: 170 };
export const SPAWN_SITES = [
  { type: 'dust', sector: 'Sector 75', zone: 'A', x: 262, y: 170, wind: 'NW → site, 2.2 h', suspects: [{ name: 'Plot 75-A · group housing', p: 66 }, { name: 'Sec 75 market road dust', p: 34 }] },
  { type: 'dust', sector: 'Sector 119', zone: 'A', x: 344, y: 222, wind: 'N → site, 2.6 h', suspects: [{ name: 'Plot 119-C · commercial', p: 74 }, { name: 'Haul road, Sec 119', p: 26 }] },
  { type: 'dust', sector: 'Sector 137', zone: 'B', x: 300, y: 318, wind: 'W → site, 2.0 h', suspects: [{ name: 'Metro corridor works', p: 58 }, { name: 'Expressway shoulder', p: 42 }] },
  { type: 'dust', sector: 'Sector 143', zone: 'B', x: 326, y: 352, wind: 'NW → site, 2.4 h', suspects: [{ name: 'Plot 143-B · IT park', p: 81 }, { name: 'Plot 144-A', p: 19 }] },
  { type: 'industry', sector: 'Sector 88', zone: 'C', x: 436, y: 222, wind: 'E → receptor, 3.1 h', suspects: [{ name: 'Unit K-07 · boiler', p: 63 }, { name: 'DG set cluster, Sec 88', p: 37 }] },
  { type: 'industry', sector: 'Sector 81', zone: 'C', x: 392, y: 178, wind: 'SE → receptor, 3.6 h', suspects: [{ name: 'Unit B-31 · foundry', p: 70 }, { name: 'Open burning (unregistered)', p: 30 }] },
];
