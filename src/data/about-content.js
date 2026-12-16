// About Us page content. EVERYTHING here is editable and TEMPORARY until the client supplies official copy: no dates, awards, qualifications, client numbers or
// invented quotations. To swap a photograph: put a 4:5 portrait (about 900 x 1125 px WebP) in public/images/about/ and change `photo`; the frame reserves 4:5
// before it loads. Names, roles, bios and philosophy lines are plain strings; the flight and reveal animate whatever text is here.
export const ABOUT = {
  meta: {
    title: 'About Hello Pixel Media | Creative Digital Agency',
    description: 'Meet the people behind Hello Pixel Media, a creative digital agency combining design, technology, strategy and digital craftsmanship.',
  },
  hero: {
    eyebrow: 'About Hello Pixel Media',
    h1: 'Beyond the Pixel. Behind Every Extraordinary Experience.',
    text: 'Hello Pixel Media is a creative digital agency that combines design, technology, strategy and digital craftsmanship.',
    cta: { label: 'Meet the Visionaries', target: 'visionaries' },
    fibres: ['Creativity', 'Design', 'Technology', 'Strategy', 'Growth'],
  },
  visionaries: {
    eyebrow: 'THE PEOPLE BEHIND THE PIXELS',
    h2: 'Meet the Visionaries.',
    line: 'Different perspectives. One extraordinary vision.',
    people: [
      { // the first photograph supplied; swap `photo` / `alt` here if the roles are the other way round
        id: 'founder', side: 'left', designation: '01 / FOUNDER', name: 'Riya Bachchan',
        photo: '/images/about/founder.webp', width: 960, height: 1200,
        alt: 'Portrait of Riya Bachchan, founder of Hello Pixel Media, smiling, with long dark hair and a black blazer',
        bio: 'Creative thinking. Purposeful innovation. Turning ideas into digital experiences.',
        philosophy: 'Different perspectives. Shared ambition.',
      },
      {
        id: 'co-founder', side: 'right', designation: '02 / CO-FOUNDER', name: 'Khushal',
        photo: '/images/about/co-founder.webp', width: 871, height: 1089,
        alt: 'Portrait of Khushal, co-founder of Hello Pixel Media, in a black blazer and a patterned white shirt',
        bio: 'Design with intent. Technology with purpose. Building experiences that people remember.',
        philosophy: 'Different perspectives. Shared ambition.',
      },
    ],
  },
  story: {
    eyebrow: 'Our Story',
    h2: 'Every Extraordinary Experience Begins With an Idea.',
    lead: 'From an Idea to an Identity.',
    parts: [
      { id: 'idea', title: 'The Idea', text: 'Every project starts small: a single thought, a pixel of possibility. We look for the idea worth building around.' },
      { id: 'philosophy', title: 'The Philosophy', text: 'Design and technology work best together. We shape strategy, craft and engineering as one continuous effort.' },
      { id: 'purpose', title: 'The Purpose', text: 'We build digital experiences that give brands a clear identity and give people a reason to stay.' },
    ],
  },
  dna: {
    eyebrow: 'The Creative DNA',
    h2: 'Vision, Mission and Values.',
    cards: [
      { id: 'vision', title: 'Our Vision', text: 'To be the creative partner that brands trust to turn ambitious ideas into clear, memorable digital presence.' },
      { id: 'mission', title: 'Our Mission', text: 'To combine design, technology and strategy so every digital experience has clarity, purpose and craft.' },
      { id: 'values', title: 'Our Values', text: 'Creativity with intent. Craft in the details. Honest collaboration. A strong foundation under everything we make.' },
    ],
  },
  closing: {
    h2: "Let's Create Something Extraordinary.",
    line: 'Every great collaboration begins with a conversation.',
    primary: { label: 'Start a Conversation', to: '/#contact' },
    secondary: { label: 'Explore Our Services', to: '/services' },
  },
};
