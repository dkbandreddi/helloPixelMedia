import CardShowcase from './CardShowcase.jsx';
import { services } from '../data/services.js';
import { servicesConfig } from '../scene/servicesConfig.js';

const copy = {
  eyebrow: 'Our services', headline: 'Everything\nyour brand\nneeds to grow.', accent: 'needs to grow.',
  lede: 'From search to screen, we combine creativity, technology and data-driven strategies to bring every aspect of your digital presence under one roof.',
};
const cta = { label: 'Discuss this service', href: () => '#contact' };

export default function ServicesSection() {
  return <CardShowcase id="services" items={services} cfg={servicesConfig} copy={copy} cta={cta} noun="service" />;
}
