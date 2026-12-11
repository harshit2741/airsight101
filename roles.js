// Role-based access: each stakeholder sees only the desks they own.
// Adding a stakeholder or a city desk is one entry here plus one view file.
export const ROLES = [
  { id: 'uppcb', label: 'UPPCB · AirSight Cell', short: 'UPPCB', icon: 'ShieldCheck', color: '#34d399', views: ['command', 'models', 'simulator', 'architecture'] },
  { id: 'officer', label: 'Field officer', short: 'Officer', icon: 'Smartphone', color: '#38bdf8', views: ['field'] },
  { id: 'authority', label: 'Noida Authority', short: 'Authority', icon: 'Truck', color: '#fb923c', views: ['crew'] },
  { id: 'dm', label: 'DM · GRAP task force', short: 'District', icon: 'Landmark', color: '#a78bfa', views: ['warroom'] },
  { id: 'site', label: 'Builders & industry', short: 'Sites', icon: 'HardHat', color: '#fbbf24', views: ['portal'] },
  { id: 'citizen', label: 'Citizens & RWAs', short: 'Public', icon: 'Users', color: '#f472b6', views: ['public'] },
  { id: 'state', label: 'UPCAMP · State', short: 'State', icon: 'MapPinned', color: '#5eead4', views: ['scale'] },
];

export const VIEWS = {
  command: { label: 'Command centre', icon: 'Radar', eyebrow: 'UPPCB · Regional Office Noida', title: 'Command centre', lede: 'Every hotspot from sensor flag to verified action. One owner, a clock on every alert, and a reason behind every number.', tip: 'Click a pin on the map, then press “Dispatch officer”. Or hit “Simulate spike” to see a new alert arrive.' },
  models: { label: 'Model monitor', icon: 'BrainCircuit', eyebrow: 'UPPCB · Trust', title: 'Model monitor', lede: 'The AI has to beat the simple rule before it is used. If it stops beating it, the system falls back on its own and says so.', tip: 'Flip the switch to Baseline to see the fallback being logged.' },
  simulator: { label: 'Budget & what-if', icon: 'SlidersHorizontal', eyebrow: 'UPPCB · Strategy', title: 'Budget and what-if simulator', lede: 'The ₹30 L ceiling holds at any quoted sensor price, and you can see what targeted sweeping should buy.', tip: 'Drag the sensor price. Then tick “CSR falls through” to see the fallback.' },
  architecture: { label: 'Architecture & scale', icon: 'Workflow', eyebrow: 'UPPCB · Platform', title: 'Architecture', lede: 'Open-source, UPPCB-owned, one codebase for every city.', tip: 'Every box here is open-source or a commodity service: no lock-in.' },
  field: { label: 'Inspection app', icon: 'Smartphone', eyebrow: 'Field officer · mobile', title: 'Inspection app', lede: 'The sensor tells the officer where to look. The officer\'s geo-tagged photo is the evidence, and the verdict teaches the model.', tip: 'Open a task and walk through check-in, photo and verdict. It updates every other desk live.' },
  crew: { label: 'Dust-crew desk', icon: 'Truck', eyebrow: 'Noida Authority · operations', title: 'Dust-crew desk', lede: 'Send today\'s sweepers and sprinklers where the verified increment is highest, then see whether it worked.', tip: 'Assign a crew from the dropdowns: they appear on the map.' },
  warroom: { label: 'Smog war-room', icon: 'CloudFog', eyebrow: 'DM-led GRAP task force', title: 'Smog war-room', lede: 'Act 48–72 hours before an episode: pre-position equipment, warn schools, and track which department is late.', tip: 'Tick checklist items as departments confirm. Escalations appear here automatically.' },
  portal: { label: 'Site self-check', icon: 'HardHat', eyebrow: 'Builders & industries', title: 'Site self-check portal', lede: 'See what the neutral sensors see about your site, answer notices on time, and earn a green-listed tier.', tip: 'Switch between the builder and the factory. Upload any file as proof.' },
  public: { label: 'Air near me', icon: 'Wind', eyebrow: 'Citizens · RWAs · schools', title: 'Air near me', lede: 'Honest, simple and accountable: bands not false precision, forecasts as chances, and a public record of what was done.', tip: 'Pick your sector. File a complaint: it lands in UPPCB\'s queue instantly.' },
  scale: { label: 'State roll-out', icon: 'MapPinned', eyebrow: 'UPCAMP · Uttar Pradesh', title: 'State roll-out', lede: 'Noida proves the loop. Every next city is a config file, not a new build.', tip: 'Click a city to see its tenant config.' },
};

export const roleOf = (view) => ROLES.find((r) => r.views.includes(view)) || ROLES[0];
