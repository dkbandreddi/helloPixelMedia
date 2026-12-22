// Footer content. Contact details and verified destinations come from site.js / contact.js; nothing is duplicated here.
// Explore links are homepage sections (each also exists in site.nav, so they reuse the header's own click handler); Expertise links are routes.
import { site, contact } from './contact.js';
import { services, servicePath } from './services.js';

export const footerExplore = [
  { label: 'Home', href: '#hero' }, { label: 'About Us', href: '/about' }, { label: 'Our Process', href: '#process' },
  { label: 'Our Clients', href: '#clients' }, { label: 'Testimonials', href: '#reviews' }, { label: 'Blogs', href: '/blog' },
];

// One link per service, in registry order and with the registry titles (src/data/services.js is the only place the order and names live).
export const footerExpertise = services.map((s) => ({ label: s.title, href: servicePath(s) }));

// Add { label, href } entries here once the Privacy Policy / Terms of Use pages exist; the bar renders them automatically.
export const footerLegal = [];

const byId = (id) => contact.find((c) => c.id === id);
export const footerSocial = [
  { id: 'instagram', label: 'Hello Pixel Media on Instagram (opens in a new tab)', href: byId('instagram').href },
  ...(site.facebook ? [{ id: 'facebook', label: 'Hello Pixel Media on Facebook (opens in a new tab)', href: site.facebook }] : []),
  ...(site.linkedin ? [{ id: 'linkedin', label: 'Hello Pixel Media on LinkedIn (opens in a new tab)', href: site.linkedin }] : []),
  { id: 'whatsapp', label: 'Chat with us on WhatsApp (opens in a new tab)', href: byId('whatsapp').href },
  { id: 'email', label: `Email ${site.email}`, href: byId('email').href },
];
export { site };
