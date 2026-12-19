// Homepage blog cards. Built from the lightweight article metadata (articles/listing.js + photos.js), so the homepage never imports article bodies, and it
// can never link to a page that does not exist. Drafts appear only while LIST_DRAFTS is true (articles/config.js). An article without a photograph is left out.
import { LISTING } from './articles/listing.js';
import { LIST_DRAFTS } from './articles/config.js';
import { photo } from './articles/photos.js';

const focal = (pos = '50% 50%') => { const [x, y] = pos.split(' ').map((v) => parseFloat(v)); return { x, y, zoom: 1 }; };

export const blogs = Object.entries(LISTING)
  .filter(([, L]) => (LIST_DRAFTS || L.status === 'published') && !photo(L.slots[0]).pending)
  .map(([id, L]) => {
    const p = photo(L.slots[0]);
    return {
      id, slug: L.slug, href: `/blog/${L.slug}`, category: L.home.category, client: L.client, title: L.creative, blurb: L.home.desc, text: L.home.desc,
      image: p.thumb ?? p.src, imageSet: p.thumb ? p.srcSet : undefined, imageAlt: p.alt, frame: focal(p.pos),
    };
  });
