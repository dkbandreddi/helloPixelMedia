// Static explanatory diagrams, as markup and CSS (no script, no images). Each states in its caption that it is an illustration, and none carries a figure or a metric.
const Steps = ({ items, cls = '' }) => (
  <ol className={`bl-steps ${cls}`}>{items.map(([t, d], i) => <li key={t}><span className="bl-n" aria-hidden="true">{i + 1}</span><strong>{t}</strong>{d && <span>{d}</span>}</li>)}</ol>
);
const Lanes = ({ cols }) => (
  <div className="bl-lanes">{cols.map((c) => <div key={c.title} className={c.cls}><p className="bl-lane-t">{c.title}</p><ul>{c.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
);
const Shapes = ({ items }) => ( // frames in their real proportions; the class sets the aspect ratio
  <ul className="bl-shapes">{items.map(([cls, t, d]) => <li key={t}><span className={`bl-shape ${cls}`} aria-hidden="true" /><strong>{t}</strong><span>{d}</span></li>)}</ul>
);

const D = {
  'osj-system': { cap: 'The content system described in the project. Illustrative diagram.', el: <Steps items={[['Plan', 'Monthly calendars, one purpose per post'], ['Produce', 'Concepts, scripting, filming, editing'], ['Educate', 'Treatment topics in plain language'], ['Present', 'Colour, type, layouts and thumbnails kept consistent'], ['Publish and engage', 'Captions, replies and promotional planning']]} /> },
  'osj-reels': { cap: 'Placeholder frames for reel formats. Illustrative only: these are not OSJ content and not completed client work.', el: <Shapes items={[['bl-s916', 'Practitioner explains', 'A short, scripted explanation'], ['bl-s916', 'A question answered', 'One frequently asked question'], ['bl-s916', 'Clinic introduction', 'Who the clinic is and what it does']]} /> },
  'steel-flow': { cap: 'The five stages named in the project, as a general presentation structure. These are not frames from the actual presentation.', el: <Steps cls="bl-film" items={[['Introduction', 'Company background'], ['Profile', 'Business profile and capabilities'], ['Offer', 'Products and services'], ['Position', 'Strengths and positioning'], ['Identity', 'Overall corporate identity']]} /> },
  'steel-route': {
    cap: 'The stated intended audiences. A schematic, not a map of offices, facilities or operations.',
    el: (
      <svg className="bl-route" viewBox="0 0 640 170" role="img" aria-label="Schematic: a presentation connecting two intended audiences, India and Kenya (including Nairobi)." focusable="false">
        <path className="bl-a-line" d="M120 112C240 62 400 62 520 112" fill="none" />
        <circle className="bl-a-node" cx="120" cy="112" r="14" /><circle className="bl-a-node" cx="520" cy="112" r="14" />
        <text x="120" y="152" textAnchor="middle">India</text><text x="520" y="152" textAnchor="middle">Kenya, including Nairobi</text>
        <text x="320" y="40" textAnchor="middle" className="bl-route-c">One presentation, two audiences</text>
      </svg>
    ),
  },
  'fk-roles': { cap: 'Who does what. Future Kart Solutions provides the operational services; Hello Pixel Media provides the creative and marketing work.', el: <Lanes cols={[{ title: 'Future Kart Solutions: its own services', cls: 'bl-lane-a', items: ['E-commerce marketplace management', 'Multi-platform business operations', 'E-invoicing', 'Payment reconciliation'] }, { title: 'Hello Pixel Media: content and communication', cls: 'bl-lane-b', items: ['Educational content', 'Brand awareness videos', 'Creative reel production', 'Editing, graphics and visual storytelling', 'Digital brand communication'] }]} /> },
  'fk-platforms': { cap: 'Platforms named in the project, shown as text only. No platform logo is used, and no partnership or endorsement is implied.', el: <ul className="bl-chips">{['Amazon', 'Flipkart', 'Blinkit', 'Swiggy Instamart', 'Zepto'].map((n) => <li key={n}>{n}</li>)}</ul> },
  'smm-formats': { cap: 'Common frame shapes for business content. Platforms change their specifications, so check the current ones before producing.', el: <Shapes items={[['bl-s916', 'Reel or Short', 'Tall, one idea'], ['bl-s45', 'Carousel slide', 'Step by step'], ['bl-s169', 'Video', 'Longer explanations'], ['bl-s23', 'Pin', 'Tall, made to be saved']]} /> },
  'smm-plan': { cap: 'Planning is a loop. Each round of review feeds the next round of planning.', el: <Steps cls="bl-loop" items={[['Plan'], ['Create'], ['Publish'], ['Engage'], ['Review'], ['Improve']]} /> },
  'smm-measure': { cap: 'Platform numbers describe activity. Business outcomes are recorded by the business. Do not treat the first as the second.', el: <Lanes cols={[{ title: 'Defined by each platform', cls: 'bl-lane-a', items: ['Reach and impressions', 'Engagement', 'Profile visits', 'Clicks'] }, { title: 'Recorded by the business', cls: 'bl-lane-b', items: ['Enquiries and leads', 'Bookings', 'Sales and their source'] }]} /> },
};

export default function Diagram({ id }) {
  const d = D[id]; if (!d) return null;
  return <figure className="bl-dia">{d.el}<figcaption>{d.cap}</figcaption></figure>;
}
