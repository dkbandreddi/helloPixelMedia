// Photographic slots for the Blogs listing and article pages: one place to see, replace and audit every photograph.
// Priority for each slot: approved genuine client media > approved genuine HPM media > licensed stock, always labelled illustrative.
// To fill a slot: put the original at assets/blog-photos/<slot>.jpg and run `python3 tools/build_blog_photos.py`; it writes
// public/images/blog/<slot>-{640,1280,1920}.webp and photos.manifest.json (real sizes). Then fill source/license/approval below.
// A slot with no file shows a quiet "photograph to come" panel, never a fake image. `temp` names an existing licensed stock still used until then
// (public/images/cinema, Unsplash License; graded violet, so replace). status: 'pending' | 'stock' (illustrative) | 'hpm' | 'client' (approved).
import manifest from './photos.manifest.json';

const S = (ratio, brief, alt, extra = {}) => ({ ratio, brief, alt, caption: 'Illustrative photograph, not a Hello Pixel Media or client image', status: 'pending', source: '', license: '', approval: 'publication permission not confirmed', origin: '', ...extra });

export const SLOTS = {
  // User-supplied client images (resources/, 2026-12-19). Supplying an image does NOT confirm ownership, publication rights or that Hello Pixel Media produced it:
  // every entry below is 'supplied', permission to be confirmed. `note` replaces the default "Illustrative photograph" label (the images are genuine, not illustrations).
  // 01 OSJ Aesthetic Solutions. osj-lead: a clinic session being photographed for content (crop of "OSJ blog 3.jpeg"); osj-a / osj-b: OSJ's Instagram feed (crops of "OSJ blog 2.jpeg", grid only: no handle, counts or followers).
  'osj-lead': S('5/6', 'Clinic session being filmed', 'A clinician in pink scrubs performing a treatment while a team member photographs it with a camera, behind the scenes at OSJ Aesthetic Solutions', { pos: '50% 40%', origin: 'supplied by the client file set (OSJ blog 3.jpeg)', note: 'Behind the scenes at OSJ Aesthetic Solutions' }),
  'osj-a': S('3/2', 'OSJ Instagram feed', 'The OSJ Aesthetic Solutions Instagram feed: pink and cream treatment explainers, portraits and festive greetings in one consistent visual style', { origin: 'supplied screenshot (OSJ blog 2.jpeg)', note: 'OSJ Aesthetic Solutions on Instagram' }),
  'osj-b': S('1/1', 'OSJ post designs', 'A detail of the OSJ Aesthetic Solutions feed showing a sale announcement, a skin-care quote and seasonal posts in the same pink palette', { origin: 'supplied screenshot (OSJ blog 2.jpeg)', note: 'Post designs from the OSJ feed' }),
  // 02 Steel Group. HPM edited a corporate presentation; it did not film the facilities or the event, and these are not frames from that edit.
  'steel-lead': S('21/9', 'Conference stage', 'A speaker at a lectern on the conference stage with a large presentation screen and sponsor boards, at the 2nd Sandwich Panel Conference in Mumbai', { pos: '50% 50%', origin: 'supplied (IMG_7152.PNG), client association confirmed by the user', note: 'The 2nd Sandwich Panel Conference, Mumbai, 12 November 2025' }),
  'steel-a': S('16/9', 'Conference delegates', 'A group of delegates from India and Kenya posing on stage at the Coil Coating and Sandwich Panel Conference', { origin: 'supplied (Steel group 2.PNG)', note: 'Delegates at the Coil Coating & Sandwich Panel Conference' }),
  'steel-b': S('3/2', 'Presentation on screen', 'The presentation screen on the conference stage showing a title slide', { origin: 'supplied (IMG_7152.PNG, crop)', note: 'A presentation on stage at the conference' }),
  'steel-c': S('1/1', 'Lectern on stage', 'A speaker at a lectern bearing the Steel Group logo on the conference stage, with sponsor boards behind', { pos: '45% 40%', origin: 'supplied (IMG_7152.PNG, crop)', note: 'On stage at the conference' }),
  // 03 Future Kart Solution. fk-lead: its Instagram feed (crop of "future kart 1.jpeg", grid only); fk-a: its logo. HPM did content and brand communication, not marketplace operations.
  'fk-lead': S('3/2', 'Future Kart feed', 'The Future Kart Solution Instagram feed: black and gold educational posts about e-commerce topics in one consistent style', { pos: '50% 50%', origin: 'supplied screenshot (future kart 1.jpeg)', note: 'Future Kart Solution on Instagram' }),
  'fk-b': S('1/1', 'Future Kart post designs', 'A detail of the Future Kart Solution feed showing gold-on-black posts about e-invoicing, account management and product listing', { origin: 'supplied screenshot (future kart 1.jpeg, crop)', note: 'Post designs from the Future Kart feed' }),
  'fk-a': S('4/5', 'Future Kart logo', 'The Future Kart Solution logo in gold on black', { origin: 'supplied logo (future kart.png)', note: 'Future Kart Solution logo' }),
  // 04 Social media marketing 2027
  'smm-lead': S('3/2', 'Content production team', 'A creative team around a table with a ring light, boom microphone, camera and laptops showing a video timeline', { pos: '50% 38%', origin: 'supplied; appears computer-generated' }),
};

const TEMP_DIM = { w: 1280, h: 720 };
// photo(slot) -> { src, srcSet, w, h, ratio, alt, caption, status, pending } for the <Photo> component
export function photo(slot) {
  const d = SLOTS[slot], m = manifest[slot];
  if (m) return { slot, thumb: `/images/blog/${slot}-640.webp`, ...d, status: d.status === 'pending' ? 'supplied' : d.status, license: d.license || 'Supplied by Hello Pixel Media (' + d.origin + '); source and licence to be confirmed before publication', w: m.w, h: m.h, src: `/images/blog/${slot}-${m.widths.includes(1280) ? 1280 : m.widths[m.widths.length - 1]}.webp`, srcSet: m.widths.map((w) => `/images/blog/${slot}-${w}.webp ${w}w`).join(', ') };
  if (d.temp) return { slot, ...d, status: 'stock', ...TEMP_DIM, src: `/images/cinema/${d.temp}.webp`, srcSet: `/images/cinema/${d.temp}-sm.webp 640w, /images/cinema/${d.temp}.webp 1280w`, temporary: true };
  return { slot, ...d, pending: true, w: 1600, h: 1000 };
}
