import CardShowcase from './CardShowcase.jsx';
import { services, servicePath } from '../data/services.js';
import { servicesConfig } from '../scene/servicesConfig.js';

const copy = {
  eyebrow: 'Our services', headline: 'Everything\nyour brand\nneeds to grow.', accent: 'needs to grow.',
  lede: 'From search to screen, we combine creativity, technology and data-driven strategies to bring every aspect of your digital presence under one roof.',
};
// the existing service-detail CTA now opens the service's own page (a router link); `internal` marks it for CardShowcase and the gallery
const cta = { label: 'Explore this service', href: servicePath, internal: true };

export default function ServicesSection() {
  return <CardShowcase id="services" items={services} cfg={servicesConfig} copy={copy} cta={cta} noun="service" />;
}
