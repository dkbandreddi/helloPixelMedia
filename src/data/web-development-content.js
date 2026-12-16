// Website Design & Development service page: copy from "Websited evelopment & design.docx" (client-supplied; the document is the source of truth).
// Stage 1 renders `hero` and `scene` only. `extra` holds the hero's remaining source lines for the later stages; it is NOT rendered yet.
// The hero shows the first two source paragraphs; the document's third paragraph and closing line wait for Stage 2.
// Presentation keys (not document copy): `capabilities` chips, `scene`, `ctas.secondaryTarget`.
// Route: the established registry slug is `web-development` (the document suggests /services/website-design-development; the existing route is kept).
export const WEB_DEV_CONTENT = {
  meta: {
    title: 'Creative Website Design & Development Agency | Hello Pixel Media',
    description: 'Looking for a creative website design and development agency? Hello Pixel Media builds custom websites with advanced UI/UX, interactive animations, modern web technologies and high-performance development.',
  },
  hero: {
    eyebrow: 'CREATIVE DIGITAL EXPERIENCES / WEBSITE DESIGN & DEVELOPMENT',
    h1: 'Not Another Website. A Digital Experience That Makes People Stop & Explore.',
    paragraphs: [
      'We believe a website should do more than display information. It should create an experience.',
      'At Hello Pixel Media, we combine creative website design, advanced UI/UX, immersive animations and high-performance development to build digital experiences that make brands stand out.',
    ],
    extra: [
      'From visually striking interfaces to seamless interactions and intelligent functionality, we transform ideas into websites that look extraordinary, feel effortless and work flawlessly.',
      "We don't follow the ordinary. We engineer extraordinary digital experiences.",
    ],
    capabilities: ['Immersive Visuals', 'Advanced UI/UX', 'Motion Design', 'Micro-Interactions', 'Scroll Storytelling', 'Performance'],
    // The secondary CTA will scroll to the Digital Experience Gallery (Stage 2). Until it exists the button renders disabled (null target), with this note.
    ctas: { primary: "Let's Create Something Extraordinary", secondary: 'Explore Our Capabilities', secondaryTarget: null, secondaryNote: 'Available when the Digital Experience Gallery is added' },
  },
  // The hero sculpture is a conceptual demonstration with a fictional studio identity (AETHER), not a client project.
  scene: {
    alt: 'Illustration: a miniature cinematic website for a fictional studio, shown as five stacked glass layers (a mountain landscape, a crystal, editorial content, navigation details and a glass surface) with a mobile version beside it. Conceptual demonstration only, not a client project.',
  },
};
