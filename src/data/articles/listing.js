// How each article is presented on /blog: section number, editorial identity, composition and photograph slots (src/data/articles/photos.js).
// Everything shown here is taken from the article itself; nothing is added that the article does not say. A future article only needs an entry here
// (or none: it falls back to the 'feature' composition with its featured media).
// Lightweight article metadata (no article bodies), so the homepage can import it without pulling the articles. `slug`, `category`, `creative` (the short editorial title),
// `status` and the `home` card fields live here ONCE; the article files and the registry read them from this table.
// layout: 'lead-left' (large photo left, text right) | 'panorama' (wide photo over text, filmstrip) | 'lead-right' (text left, layered photos right) | 'magazine' (photo with text and two lists)
export const LISTING = {
  osj: { n: '01', slug: 'osj-aesthetic-solutions-social-media-marketing', category: 'case-study', creative: 'The Art of Building Trust', status: 'published', home: { category: 'Case Study', desc: 'Building a consistent digital presence through strategic content and professional reels.' }, layout: 'lead-left', client: 'OSJ Aesthetic Solutions', topic: 'Healthcare content', slots: ['osj-lead', 'osj-a', 'osj-b'], tags: ['Social media marketing', 'Educational reels', 'Healthcare content'], cta: 'Explore the Case Study' },
  'steel-group': { n: '02', slug: 'steel-group-corporate-video-storytelling', category: 'case-study', creative: 'Beyond Borders', status: 'published', home: { category: 'Case Study', desc: 'Corporate video editing and visual storytelling for audiences across India and Kenya.' }, layout: 'panorama', client: 'Steel Group', topic: 'India and Kenya', slots: ['steel-lead', 'steel-a', 'steel-c', 'steel-b'], place: 'India & Kenya', tags: ['Corporate video editing', 'Company presentation', 'India and Kenya'], cta: 'Explore the Case Study' },
  'future-kart': { n: '03', slug: 'future-kart-solutions-ecommerce-brand-storytelling', category: 'case-study', creative: 'Simplifying Digital Commerce', status: 'published', home: { category: 'Case Study', desc: 'Making complex e-commerce services accessible through creative B2B communication.' }, layout: 'lead-right', client: 'Future Kart Solutions', topic: 'B2B e-commerce', slots: ['fk-lead', 'fk-a', 'fk-b'], tags: ['Brand storytelling', 'B2B content', 'E-commerce'], cta: 'Explore the Case Study' },
  'smm-2027': {
    n: '04', slug: 'why-social-media-marketing-is-important-2027', category: 'insights', creative: 'The Future of Attention', status: 'published', home: { category: 'Marketing Insights', desc: 'Explore the benefits, challenges and strategies shaping social media marketing.' }, layout: 'magazine', client: 'Social Media Marketing in 2027', topic: 'Marketing Insights', slots: ['smm-lead'], tags: ['Social media marketing', 'Strategy', 'Measurement'], cta: 'Read Full Article',
    // taken from the article's own "Advantages of" table and "Challenges of" subheadings
    pros: ['Wider audience reach', 'Cost flexibility', 'Direct customer communication', 'Brand recognition', 'Business enquiries', 'Content versatility'],
    cons: ['It requires consistency', 'Results are not guaranteed', 'Competition is increasing', 'It takes time and expertise', 'Platforms keep changing', 'Negative feedback is public'],
  },
};
