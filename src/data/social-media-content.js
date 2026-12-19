// Social Media Marketing page: hero copy. The eyebrow, H1, the three paragraphs and the meta description/title are the client's source text (as given in the
// Stage 1 brief; the full source document was not on disk, so only this hero text is used). The five chapters (headline + supporting line) are the brief's
// cinematic copy and are secondary headings, never the H1. Nothing here is a statistic or a claim about results.
export const SOCIAL_CONTENT = {
  meta: {
    title: 'Social Media Marketing Agency in Mumbai & Bangalore | HPM', // proposed; the page stays noindex until published
    description: "Grow your brand with Hello Pixel Media's social media management, Instagram marketing, Reels creation, photography and advertising services in Mumbai and Bangalore.",
  },
  hero: {
    eyebrow: 'SOCIAL MEDIA MARKETING / SOCIAL MEDIA MANAGEMENT',
    h1: 'Build Your Brand. Engage Your Audience. Turn Attention Into Business Growth.',
    paragraphs: [
      'Your customers are spending hours on social media every day. Make sure your brand is part of what they see, remember and engage with.',
      'At Hello Pixel Media, we provide strategic social media marketing services designed to strengthen your brand identity, increase audience engagement, build online visibility and generate meaningful business opportunities.',
      'From content strategy and creative production to social media management, paid advertising and performance analysis, we help businesses transform their social media presence into a powerful digital growth channel.',
    ],
    // shown in the stage (first paragraph) and in the editorial strip after the pinned stage (the other two)
    ctas: { primary: 'Book a Free Consultation', skip: 'Skip the animation' },
  },
  chapters: [
    { id: 'enter', title: 'Everyone Is Scrolling.', line: 'Every day, brands compete for attention in an endless stream of content.' },
    { id: 'travel', title: 'Give Them a Reason to Stop.', line: 'Photography, Reels, design and stories that make your brand stand out.' },
    { id: 'exhibit', title: 'Creativity With a Purpose.', line: 'Every piece of content is part of a larger strategy.' },
    { id: 'converge', title: 'From Content to Connection.', line: 'We bring creativity and social media management together.' },
    { id: 'reveal', title: "Don't Just Be Present. Be Remembered.", line: 'Strategy, creativity, content production and social media management. One complete brand experience.' },
  ],
  instagram: {
    url: 'https://www.instagram.com/hellopixelmedia/?hl=en', username: 'hellopixelmedia', name: 'Hello Pixel Media',
    linkLabel: 'See Hello Pixel Media on Instagram', linkAria: 'Hello Pixel Media on Instagram (opens in a new tab)',
    // PLACEHOLDER: the live bio was not supplied. No follower or post counts are shown on purpose (none were supplied and none may be invented).
    bioPlaceholder: 'Bio placeholder: replace with the live Instagram bio',
  },
  scene: { alt: 'A scroll-driven journey through a tunnel of social media content that opens into a creative exhibition and converges into the Hello Pixel Media Instagram profile on a smartphone.' },
};
