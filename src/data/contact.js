// Contact Hub content. Every value comes from src/data/site.js; nothing is invented.
// WhatsApp uses the first listed phone: chosen by the owner, not independently verified as a WhatsApp Business number (see report).
import { site } from './site.js';

const waPhone = site.phones[0];
const waDigits = waPhone.href.replace(/\D/g, '');

export const contact = [
  { id: 'call', title: 'Call Us', text: 'Speak with our team directly.', phones: site.phones },
  { id: 'email', title: 'Email', text: 'Send us a message anytime.', detail: site.email, href: `mailto:${site.email}`, label: `Email ${site.email}` },
  { id: 'whatsapp', title: 'WhatsApp', text: 'Chat with us instantly.', detail: waPhone.label, external: true, label: `Chat with us on WhatsApp, ${waPhone.label}`,
    href: `https://wa.me/${waDigits}?text=${encodeURIComponent('Hello Pixel Media, I would like to talk about a project.')}` },
  { id: 'instagram', title: 'Instagram', text: 'Explore our work and send us a DM.', href: site.instagram, external: true, label: 'Hello Pixel Media on Instagram' },
];
export const handle = '@hellopixelmedia';
export const portfolio = ['graphic-design', 'videography', 'web-development'].map((n) => `/images/services/${n}.webp`);
export { site };
