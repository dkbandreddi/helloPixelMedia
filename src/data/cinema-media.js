// Every image the Cinematic Video Production page shows, in one place. These are licensed STOCK PHOTOGRAPHS (Unsplash License) used as concept images, graded to the
// site palette by tools/build_cinema_photos.py; see public/images/cinema/CREDITS.md. They are not Hello Pixel Media client work and not footage.
// To swap in approved HPM film stills: replace the files (keep 16:9, 1280x720 plus a 640x360 "-sm") or change `src` below. Nothing else needs editing.
const IMG = (n) => ({ src: `/images/cinema/${n}.webp`, sm: `/images/cinema/${n}-sm.webp`, w: 1280, h: 720 });

export const CINEMA_MEDIA = {
  // the three frames revealed through the lens in the hero: luxury product, architecture, human-centred storytelling
  hero: [
    { ...IMG('product'), kind: 'Product', alt: 'Concept image: a pair of white high-heeled shoes against a red painted wall. Stock photograph, not client work.' },
    { ...IMG('architecture'), kind: 'Architecture', alt: 'Concept image: a steel arch bridge seen from below with warm light behind it. Stock photograph, not client work.' },
    { ...IMG('human'), kind: 'People', alt: 'Concept image: a person with long hair in profile against a golden-hour field. Stock photograph, not client work.' },
  ],
  // the eight production categories (Section 2); `grade` shows the same frame split into an ungraded half and a graded half
  service: {
    brand: { ...IMG('human'), alt: 'Concept image for brand films: a person in profile against a golden-hour field.' },
    product: { ...IMG('product'), alt: 'Concept image for product films: white high-heeled shoes against a red painted wall.' },
    corporate: { ...IMG('corporate'), alt: 'Concept image for corporate films: people in silhouette at tables in front of a large window.' },
    space: { ...IMG('architecture'), alt: 'Concept image for real estate and architectural films: a steel arch bridge seen from below.' },
    documentary: { ...IMG('documentary'), alt: 'Concept image for documentary films: a person holding a vintage twin-lens camera.' },
    event: { ...IMG('event'), alt: 'Concept image for event films: stage light beams over an audience in silhouette.' },
    aerial: { ...IMG('aerial'), caption: 'General landscape image, not aerial footage', alt: 'General landscape concept image, shot from the ground and not drone footage: a hiker looking over a hazy mountain valley.' },
    grade: { ...IMG('aerial'), caption: 'General landscape image, not aerial footage', alt: 'General landscape concept image for colour grading: the same ground-level mountain view shown flat on the left and graded on the right.', grade: true },
  },
};
