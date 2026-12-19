// Tiny constructors for article bodies, so each article reads as prose. Inline links use [label](url): '/path' is an internal route, 'https://' opens in a new tab.
// `tag` labels the next section as 'From the project' (supported by the source document) or 'General perspective' (educational context, not work done for the client).
export const h2 = (text) => ({ t: 'h2', text });
export const h3 = (text) => ({ t: 'h3', text });
export const p = (text) => ({ t: 'p', text });
export const ul = (...items) => ({ t: 'ul', items });
export const ol = (...items) => ({ t: 'ol', items });
export const tag = (text) => ({ t: 'tag', text });
export const quote = (text, cite) => ({ t: 'quote', text, cite });
export const take = (title, ...items) => ({ t: 'take', title, items });
export const note = (text) => ({ t: 'note', text });
export const table = (caption, head, rows) => ({ t: 'table', caption, head, rows });
export const pho = (slot) => ({ t: 'pho', slot }); // a photograph from src/data/articles/photos.js
export const fig = (media, wide) => ({ t: 'fig', media, wide });
export const dia = (id) => ({ t: 'dia', id });
export const faq = (...items) => ({ t: 'faq', items: items.map(([q, a]) => ({ q, a })) });
