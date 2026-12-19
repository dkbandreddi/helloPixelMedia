// AURA: an original, fictional demonstration app ("plan your day"). One design used everywhere on the Mobile App Development page (the exploded hero and the
// closing phone). Decorative and aria-hidden by its parents: no real data, no accounts, no network. Sizes are in cqw (the stage container), so it scales with the stage.
const I = ({ children, ...p }) => <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" {...p}>{children}</svg>;
const TAB = [
  <I key="h"><path d="M4 11l8-7 8 7v9H4z" /></I>,
  <I key="p"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></I>,
  <I key="i"><path d="M4 20V4M4 20h16M8 15l4-4 3 3 5-6" /></I>,
  <I key="u"><circle cx="12" cy="9" r="4" /><path d="M5 20c1-4 4-5 7-5s6 1 7 5" /></I>,
];
const ROWS = [['Design review', '10:30'], ['Plan the launch', '14:00']];

/* L1: the interface */
export const AuraScreen = () => (
  <div className="au">
    <div className="au-status"><b>9:41</b><i /></div>
    <div className="au-head ap-c"><div><span>Tuesday</span><strong>Today</strong></div><i className="au-av" /></div>
    <div className="au-focus ap-c">
      <svg className="au-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" /><circle className="on" cx="24" cy="24" r="19" pathLength="100" strokeDasharray="62 100" /></svg>
      <div><span>Focus session</span><strong>25:00</strong></div><em>Start</em>
    </div>
    <p className="au-lab ap-c">Up next</p>
    {ROWS.map(([t, h]) => <div key={t} className="au-row ap-c"><i /><span>{t}</span><b>{h}</b></div>)}
  </div>
);

/* L2: navigation (the bars, outlined so the layer reads as structure) */
export const AuraNav = () => (
  <div className="au-nav">
    <div className="au-top ap-c"><i /><span>AURA</span><i /></div>
    <div className="au-tabs ap-c">{TAB.map((t, i) => <span key={i} className={i === 0 ? 'on' : ''}>{t}</span>)}</div>
    <i className="au-home ap-c" />
  </div>
);

/* L3: application logic */
export const AuraLogic = () => (
  <div className="au-lg">
    {['Timer', 'Tasks', 'Reminders'].map((t) => <span key={t} className="au-mod ap-c">{t}</span>)}
    <svg viewBox="0 0 100 60" aria-hidden="true" className="ap-c"><path d="M20 8v14M50 8v14M80 8v14M20 22h60M50 22v14" /><rect x="34" y="36" width="32" height="14" rx="3" /></svg>
    <span className="au-mod au-mod--g ap-c">App state</span>
  </div>
);

/* L4: API connectivity (fictional endpoints) */
export const AuraApi = () => (
  <div className="au-api">
    {[['GET', '/tasks'], ['POST', '/sessions'], ['PUT', '/reminders'], ['GET', '/summary']].map(([m, p]) => <p key={p} className="ap-c"><b>{m}</b><span>{p}</span><i /></p>)}
  </div>
);

/* L5: data and cloud */
export const AuraData = () => (
  <div className="au-dt"><svg viewBox="0 0 100 120" aria-hidden="true">
    <g className="ap-c"><path d="M18 28c0-6 14-10 32-10s32 4 32 10v18c0 6-14 10-32 10S18 52 18 46z" /><path d="M18 28c0 6 14 10 32 10s32-4 32-10M18 37c0 6 14 10 32 10s32-4 32-10" /></g>
    <g className="ap-c"><path d="M30 100a12 12 0 0 1 2-23 16 16 0 0 1 30-3 13 13 0 0 1 8 26z" /></g>
    <path className="ap-c" d="M50 56v18" />
  </svg></div>
);

/* L6: security and performance */
export const AuraSec = () => (
  <div className="au-sc"><svg viewBox="0 0 100 120" aria-hidden="true">
    <g className="ap-c"><path d="M50 12l28 10v22c0 20-12 34-28 42-16-8-28-22-28-42V22z" /><rect x="40" y="40" width="20" height="16" rx="3" /><path d="M44 40v-5a6 6 0 0 1 12 0v5" /></g>
    <g className="ap-c"><path d="M22 106a28 28 0 0 1 56 0" /><path d="M50 106l12-14" /></g>
  </svg></div>
);

/* the plate set, shared by the hero (exploded) and the closing phone (assembled only) */
export const PLATES = [
  { k: 'ui', C: AuraScreen }, { k: 'nav', C: AuraNav }, { k: 'logic', C: AuraLogic }, { k: 'api', C: AuraApi }, { k: 'data', C: AuraData }, { k: 'sec', C: AuraSec },
];
