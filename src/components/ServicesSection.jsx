import CardShowcase from './CardShowcase.jsx';
import { services, servicePath } from '../data/services.js';
import { servicesConfig } from '../scene/servicesConfig.js';

const copy = {
  eyebrow: 'Our services', headline: 'Your Entire Digital World,\nUnder One Roof.', accent: 'Under One Roof.',
  lede: 'Blending fresh ideas, smart strategies and digital innovation to create experiences that make brands more visible, memorable and connected with the right audience.',
};
// the existing service-detail CTA now opens the service's own page (a router link); `internal` marks it for CardShowcase and the gallery
const cta = { label: 'Explore this service', href: servicePath, internal: true };

export default function ServicesSection() {
  return <CardShowcase id="services" items={services} cfg={servicesConfig} copy={copy} cta={cta} noun="service" />;
}
