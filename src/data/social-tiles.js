// The 22 content planes of THE INFINITE SCROLL hero. Every image is ORIGINAL CONCEPTUAL PLACEHOLDER ARTWORK drawn by tools/gen-social-art.mjs (parameters in
// tools/social-art-params.mjs). It is not client work and not photography. Replace public/images/social/<id>.webp (same pixel size) with genuine Hello Pixel
// Media content when supplied; nothing else needs to change. `fmt` draws the small Reel / carousel marker, `grid` is the cell (0-8) in the Instagram profile
// grid for the nine tiles that converge on the phone (the same file is used by the plane and by its grid cell).
const P = [480, 640], L = [640, 480], S = [560, 560];
const t = (id, [w, h], label, alt, fmt = null, grid = null) => ({ id, w, h, label, alt, fmt, grid });
const ALL = [
  t('dusk-peaks', P, 'Photography', 'Conceptual artwork: layered mountain ridges at dusk under a low sun', null, 0),
  t('glass-tower', P, 'Architecture', 'Conceptual artwork: a glass tower seen from below in converging perspective', null, 1),
  t('plate-overhead', P, 'Hospitality', 'Conceptual artwork: an overhead plated dish with cutlery on a dark table', null, 2),
  t('fabric-editorial', P, 'Fashion', 'Conceptual artwork: flowing layers of fabric in front of a large disc', null, 3),
  t('poster-stop', P, 'Typography', 'Conceptual artwork: an editorial typographic poster reading Stop, Look, Stay', null, 4),
  t('reel-launch', P, 'Reel', 'Conceptual artwork: a Reel cover with a bold two line title over soft colour', 'reel', 5),
  t('reel-bts', P, 'Behind the scenes', 'Conceptual artwork: a behind the scenes Reel cover in warm tones', 'reel'),
  t('carousel-brand', P, 'Carousel', 'Conceptual artwork: a carousel cover with three fanned cards and a title', 'carousel', 6),
  t('product-pedestal', P, 'Product', 'Conceptual artwork: three bottles on a pedestal against a warm backdrop', null, 7),
  t('cup-latte', P, 'Hospitality', 'Conceptual artwork: an overhead coffee cup with latte foam on a saucer'),
  t('facade-warm', P, 'Architecture', 'Conceptual artwork: a warm toned facade in strong perspective'),
  t('reel-story', P, 'Reel', 'Conceptual artwork: a brand story Reel cover in cool violet tones', 'reel', 8),
  t('skyline-night', L, 'Commercial', 'Conceptual artwork: a city skyline at night with lit windows'),
  t('interior-arches', L, 'Interiors', 'Conceptual artwork: three arched windows throwing warm light across an interior'),
  t('studio-rig', L, 'Behind the scenes', 'Conceptual artwork: a studio softbox, tripod and camera in a light cone'),
  t('green-hills', L, 'Lifestyle', 'Conceptual artwork: rolling green hills in morning light'),
  t('aurora-gradient', L, 'Graphic design', 'Conceptual artwork: soft overlapping colour fields as a graphic design study'),
  t('poster-wide', L, 'Typography', 'Conceptual artwork: a wide typographic poster reading Look Twice'),
  t('product-duo', S, 'Promotion', 'Conceptual artwork: a pair of products on a coloured studio set'),
  t('carousel-strategy', S, 'Carousel', 'Conceptual artwork: a carousel cover with fanned cards in rose tones', 'carousel'),
  t('fabric-lifestyle', S, 'Lifestyle', 'Conceptual artwork: draped fabric layers in sunset colours'),
  t('studio-camera', S, 'Production', 'Conceptual artwork: a cinema camera and light stand in a dark studio'),
];
// SLOT ORDER matters: slots 0-7 left wall, 8-15 right wall, 16-18 ceiling, 19-21 floor of the tunnel, and the nine Instagram-grid tiles are spread across them.
const ORDER = ['dusk-peaks', 'skyline-night', 'plate-overhead', 'studio-rig', 'reel-bts', 'fabric-editorial', 'aurora-gradient', 'product-duo', 'glass-tower', 'interior-arches', 'poster-stop', 'green-hills', 'cup-latte', 'reel-launch', 'poster-wide', 'studio-camera', 'carousel-brand', 'facade-warm', 'product-pedestal', 'carousel-strategy', 'reel-story', 'fabric-lifestyle'];
export const tiles = ORDER.map((id, slot) => ({ ...ALL.find((x) => x.id === id), slot }));
export const gridTiles = tiles.filter((x) => x.grid !== null).sort((a, b) => a.grid - b.grid);
