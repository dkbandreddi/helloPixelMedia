// Every image the blog shows, in one place. Featured images are either original SVG artwork (type 'art', drawn in src/components/blog/blog-art.jsx) or licensed STOCK photographs
// already in the site (public/images/cinema, Unsplash License, graded to the palette; see public/images/cinema/CREDITS.md). None is Hello Pixel Media client work, none shows a client,
// patient or presentation, and no client logo is used. To use approved client media: replace an entry's `src` / `sm` (keep 16:9) or switch `type` to 'photo' and set status 'approved'.
// status: 'concept' = illustrative, not client work (label shown on the page) | 'approved' = client-approved genuine media (none yet).
const photo = (name, alt, caption, credit) => ({ type: 'photo', src: `/images/cinema/${name}.webp`, sm: `/images/cinema/${name}-sm.webp`, w: 1280, h: 720, alt, caption, status: 'concept', license: `Unsplash License, ${credit}`, approval: 'not client work; no approval needed' });
const art = (id, alt, caption) => ({ type: 'art', art: id, w: 1600, h: 900, alt, caption, status: 'concept', license: 'Original artwork by Hello Pixel Media', approval: 'not client work; no approval needed' });

export const ARTICLE_MEDIA = {
  featured: {
    osj: art('osj', 'Original abstract artwork: three vertical video frames of different heights in violet and champagne, suggesting short-form clinic content. Illustration, not OSJ content.', 'Illustration: abstract artwork, not OSJ content'),
    steel: photo('architecture', 'Concept image: a steel arch bridge seen from below with warm light behind it. Stock photograph, not Steel Group work.', 'Concept image: stock photograph, not Steel Group work', 'photographer credited in CREDITS.md'),
    futurekart: art('futurekart', 'Original abstract artwork: parcels and connected nodes in violet and champagne, suggesting several online sales channels. Illustration, not Future Kart content.', 'Illustration: abstract artwork, not Future Kart content'),
    smm: art('smm', 'Original abstract artwork: five connected circles around a central frame in violet and champagne, suggesting several social platforms feeding one plan. Illustration.', 'Illustration: abstract artwork'),
  },
  inline: {
  },
};
