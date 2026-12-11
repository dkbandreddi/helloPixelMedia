import SectionHeader from './SectionHeader.jsx';
import LogoLoop from './reactbits/LogoLoop.jsx';
import { clients } from '../data/clients.js';

const tile = c => ({
  node: <span className="logo-tile"><img src={c.src} width={c.width} height={c.height} alt={c.name} loading="lazy" decoding="async" /></span>,
  title: c.name,
});
const half = Math.ceil(clients.length / 2);
const rowA = clients.slice(0, half).map(tile);
const rowB = clients.slice(half).map(tile);

// The moving rows are replaced by a static grid (all 24 logos visible) under prefers-reduced-motion.
export default function ClientsSection() {
  return (
    <section className="sec clients" id="clients" aria-labelledby="clients-title">
      <div className="wrap">
        <SectionHeader id="clients-title" label="Our clients" title="Great brands. Meaningful partnerships." />
      </div>
      <div className="clients-loops">
        <LogoLoop logos={rowA} speed={40} direction="left" logoHeight={84} gap={20} fadeOut fadeOutWidth={0.1} ariaLabel="Client logos, first row" />
        <LogoLoop logos={rowB} speed={40} direction="right" logoHeight={84} gap={20} fadeOut fadeOutWidth={0.1} ariaLabel="Client logos, second row" />
      </div>
      <ul className="clients-grid wrap" aria-label="All client logos">
        {clients.map(c => <li key={c.src}><span className="logo-tile"><img src={c.src} width={c.width} height={c.height} alt={c.name} loading="lazy" decoding="async" /></span></li>)}
      </ul>
    </section>
  );
}
