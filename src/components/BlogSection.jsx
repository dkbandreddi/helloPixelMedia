import CardShowcase from './CardShowcase.jsx';
import { blogs } from '../data/blogs.js';
import { servicesConfig } from '../scene/servicesConfig.js';

// Blogs reuse the Services showcase as is (same Card Swap, gallery and effects); only the content, image framing and link target differ.
const cfg = { ...servicesConfig, images: Object.fromEntries(blogs.map((b) => [b.id, b.frame])) };
const copy = {
  eyebrow: 'Blogs & Case Studies', headline: 'The Digital\nPixel Press.', accent: 'Pixel Press.',
  lede: 'Stay ahead of the digital curve with fresh industry updates, insightful case studies, emerging technologies and evolving trends shaping tomorrow’s digital landscape.',
  more: { label: 'Explore All Blogs', href: '/blog' },
};
const cta = { label: 'Read Article', href: (b) => b.href, internal: true }; // real article routes from the registry

export default function BlogSection() {
  if (!blogs.length) return null; // nothing to show until articles are listed
  return <CardShowcase id="blogs" items={blogs} cfg={cfg} copy={copy} cta={cta} noun="article" sectionClass="blogs" />;
}
