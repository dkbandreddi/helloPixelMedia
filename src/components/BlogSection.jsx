import CardShowcase from './CardShowcase.jsx';
import { blogs } from '../data/blogs.js';
import { servicesConfig } from '../scene/servicesConfig.js';

// Blogs reuse the Services showcase as is (same Card Swap, gallery and effects); only the content, image framing and link target differ.
const cfg = { ...servicesConfig, images: Object.fromEntries(blogs.map((b) => [b.id, { x: 50, y: 50, zoom: 1 }])) };
const copy = {
  eyebrow: 'Insights & ideas', headline: 'Ideas that inspire.\nInsights that drive growth.', accent: 'Insights that drive growth.',
  lede: 'Explore the latest in digital marketing, creativity, technology and brand strategy.',
};
const cta = { label: 'Read Article', href: (b) => `/blog/${b.slug}` }; // article pages come later; the slug is the future URL

export default function BlogSection() {
  return <CardShowcase id="blogs" items={blogs} cfg={cfg} copy={copy} cta={cta} noun="article" sectionClass="blogs" />;
}
