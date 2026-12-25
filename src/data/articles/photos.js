// Photographic slots for the Blogs listing and article pages: one place to see, replace and audit every photograph.
// Priority for each slot: approved genuine client media > approved genuine HPM media > licensed stock, always labelled illustrative.
// To fill a slot: put the original at assets/blog-photos/<slot>.jpg and run `python3 tools/build_blog_photos.py`; it writes
// public/images/blog/<slot>-{640,1280,1920}.webp and photos.manifest.json (real sizes). Record source, licence and permission in docs/governance/media-rights.md:
// nothing about rights goes in this file, because it ships in the public bundle.
// A slot with no file shows a quiet "photograph to come" panel, never a fake image. `temp` names an existing licensed stock still used until then
// (public/images/cinema, Unsplash License; graded violet, so replace). status: 'pending' | 'stock' | 'illustration' (both illustrative) | 'hpm' | 'client'.
import manifest from './photos.manifest.json';

const S = (ratio, brief, alt, extra = {}) => ({ ratio, brief, alt, caption: 'Illustrative photograph, not a Hello Pixel Media or client image', status: 'pending', ...extra });

export const SLOTS = {
  // Client images below are supplied files; permission is tracked in docs/governance/media-rights.md. `note` replaces the default "Illustrative photograph" label.
  // 01 OSJ Aesthetic Solutions: original illustrations (tools/make_service_art.mjs). The supplied photographs and feed screenshots showed identifiable people and
  // treatments without recorded individual consent, so they were withdrawn (2026-12-24).
  'osj-lead': S('5/6', 'Content filming', 'Illustration of a smartphone on a tripod with a ring light, filming two skincare containers', { status: 'illustration', note: 'Illustrative artwork, not OSJ Aesthetic Solutions content' }),
  'osj-a': S('3/2', 'Educational post themes', 'Illustration of six educational post tiles: Ask first, Skin basics, Sun care, Aftercare, Myth or fact and Content plan', { status: 'illustration', note: 'Illustrative artwork, not OSJ Aesthetic Solutions content' }),
  'osj-b': S('1/1', 'Post designs', 'Illustration of four post designs: Ingredient notes, Questions, Myth or fact and Season care', { status: 'illustration', note: 'Illustrative artwork, not OSJ Aesthetic Solutions content' }),
  // 02 Steel Group. HPM edited a corporate presentation; it did not film the facilities or the event, and these are not frames from that edit.
  'steel-lead': S('21/9', 'Conference stage', 'A speaker at a lectern on the conference stage with a large presentation screen and sponsor boards, at the 2nd Sandwich Panel Conference in Mumbai', { pos: '50% 50%', note: 'The 2nd Sandwich Panel Conference, Mumbai, 12 November 2025' }),
  'steel-a': S('16/9', 'Conference delegates', 'A group of delegates from India and Kenya posing on stage at the Coil Coating and Sandwich Panel Conference', { note: 'Delegates at the Coil Coating & Sandwich Panel Conference' }),
  'steel-b': S('3/2', 'Presentation on screen', 'The presentation screen on the conference stage showing a title slide', { note: 'A presentation on stage at the conference' }),
  'steel-c': S('1/1', 'Lectern on stage', 'A speaker at a lectern bearing the Steel Group logo on the conference stage, with sponsor boards behind', { pos: '45% 40%', note: 'On stage at the conference' }),
  // 03 Future Kart Solution. fk-lead: its Instagram feed (crop of "future kart 1.jpeg", grid only); fk-a: its logo. HPM did content and brand communication, not marketplace operations.
  'fk-lead': S('3/2', 'Future Kart feed', 'The Future Kart Solution Instagram feed: black and gold educational posts about e-commerce topics in one consistent style', { pos: '50% 50%', note: 'Future Kart Solution on Instagram' }),
  'fk-b': S('1/1', 'Future Kart post designs', 'A detail of the Future Kart Solution feed showing gold-on-black posts about e-invoicing, account management and product listing', { note: 'Post designs from the Future Kart feed' }),
  'fk-a': S('4/5', 'Future Kart logo', 'The Future Kart Solution logo in gold on black', { note: 'Future Kart Solution logo' }),
  // 04 Social media marketing 2027
  'smm-lead': S('3/2', 'Content production team', 'A creative team around a table with a ring light, boom microphone, camera and laptops showing a video timeline', { pos: '50% 38%' }),
};

const TEMP_DIM = { w: 1280, h: 720 };
// photo(slot) -> { src, srcSet, w, h, ratio, alt, caption, status, pending } for the <Photo> component
export function photo(slot) {
  const d = SLOTS[slot], m = manifest[slot];
  if (m) return { slot, thumb: `/images/blog/${slot}-640.webp`, ...d, status: d.status === 'pending' ? 'supplied' : d.status, w: m.w, h: m.h, src: `/images/blog/${slot}-${m.widths.includes(1280) ? 1280 : m.widths[m.widths.length - 1]}.webp`, srcSet: m.widths.map((w) => `/images/blog/${slot}-${w}.webp ${w}w`).join(', ') };
  if (d.temp) return { slot, ...d, status: 'stock', ...TEMP_DIM, src: `/images/cinema/${d.temp}.webp`, srcSet: `/images/cinema/${d.temp}-sm.webp 640w, /images/cinema/${d.temp}.webp 1280w`, temporary: true };
  return { slot, ...d, pending: true, w: 1600, h: 1000 };
}
