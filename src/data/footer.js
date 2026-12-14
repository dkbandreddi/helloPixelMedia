// Footer content. Contact details and verified destinations come from site.js / contact.js; nothing is duplicated here.
// Explore links are homepage sections (each also exists in site.nav, so they reuse the header's own click handler); Expertise links are routes.
import { site, contact } from './contact.js';
import { serviceBySlug, servicePath } from './services.js';

const svc = (slug) => servicePath(serviceBySlug(slug));

export const footerExplore = [
  { label: 'Home', href: '#hero' }, { label: 'About Us', href: '#about' }, { label: 'Our Process', href: '#process' },
  { label: 'Our Clients', href: '#clients' }, { label: 'Testimonials', href: '#reviews' }, { label: 'Blogs', href: '#blogs' },
];

// Each entry points to its dedicated service page ('Digital Marketing' is the category, so it opens the first service in it, SEO; 'All Services' opens the overview).
export const footerExpertise = [
  { label: 'Digital Marketing', href: svc('seo') },
  { label: 'Web Development', href: svc('web-development') },
  { label: 'Mobile App Development', href: svc('mobile-app-development') },
  { label: 'Graphic Design', href: svc('graphic-design') },
  { label: 'Video Production', href: svc('video-production') },
  { label: 'All Services', href: '/services' },
];

// Add { label, href } entries here once the Privacy Policy / Terms of Use pages exist; the bar renders them automatically.
export const footerLegal = [];

const byId = (id) => contact.find((c) => c.id === id);
export const footerSocial = [
  { id: 'instagram', label: 'Hello Pixel Media on Instagram (opens in a new tab)', href: byId('instagram').href },
  { id: 'whatsapp', label: 'Chat with us on WhatsApp (opens in a new tab)', href: byId('whatsapp').href },
  { id: 'email', label: `Email ${site.email}`, href: byId('email').href },
];
export { site };
