import { site } from '../data/site.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div><b>Hello Pixel Media</b><p>{site.locations.join(' | ')}</p></div>
        <div>
          {site.phones.map(p => <a key={p.href} href={p.href}>{p.label}</a>)}
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <div><a href={site.instagram} target="_blank" rel="noreferrer">Instagram @hellopixelmedia</a></div>
      </div>
    </footer>
  );
}
