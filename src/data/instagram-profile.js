// Replaceable configuration for the Instagram profile shown on the phone (Stage 1F). Everything is local: no embed, no API, no scraping.
// STATUS: the genuine profile snapshot and the nine real creatives have NOT been supplied yet, so every `placeholder` flag below is true and the
// visuals are frames from the supplied reference videos (public/images/social-video/, client content: publication permission and any link to the real profile are UNCONFIRMED). To go live: set `placeholder:false`, fill `bio`/`avatar`, replace the nine `src` files
// (any 4:5-ish image; they are cropped to 4:5), keep the order = grid order (left to right, top to bottom). Numbers are only shown when `snapshot` is set.
export const INSTAGRAM = {
  url: 'https://www.instagram.com/hellopixelmedia/?hl=en',
  username: 'hellopixelmedia',
  displayName: 'Hello Pixel Media',
  bio: null,                   // string[] (lines) from the real profile, or null while pending
  avatar: null,                // '/images/instagram/avatar.webp' or null (draws the pixel "P" mark)
  snapshot: null,              // { date:'2026-..', posts, followers, following } from a real capture, or null: no numbers are drawn
  placeholder: true,           // true = not the live profile; the screen then carries a small "Illustrative profile preview" note
  grid: [                      // nine creatives, grid order. kind: 'reel' | 'carousel' | undefined shows the Instagram corner indicator
    { src: '/images/social-video/phone-1.webp', alt: 'A beaded necklace held on a display stand', kind: 'reel' },
    { src: '/images/social-video/phone-2.webp', alt: 'A cake turned on a wooden stand' },
    { src: '/images/social-video/phone-3.webp', alt: 'An embroidered kurta held up in a boutique', kind: 'carousel' },
    { src: '/images/social-video/phone-4.webp', alt: 'A gold necklace in a gift box on a red background' },
    { src: '/images/social-video/phone-5.webp', alt: 'A bakery display counter', kind: 'reel' },
    { src: '/images/social-video/phone-6.webp', alt: 'Embroidered garments folded on a shop counter' },
    { src: '/images/social-video/phone-7.webp', alt: 'Embroidered details held in close-up' },
    { src: '/images/social-video/phone-8.webp', alt: 'A branded box and flowers on a bakery table', kind: 'carousel' },
    { src: '/images/social-video/phone-9.webp', alt: 'A gold initial necklace being worn' },
  ],
  final: {
    eyebrow: 'From Content to Connection',
    headline: 'Don\u2019t Just Fill the Feed. Own the Attention.',
    copy: 'Strategy, photography, motion and design. Bringing everything together to create a social media presence worth remembering.',
    secondary: 'Explore Our Instagram',
  },
};
