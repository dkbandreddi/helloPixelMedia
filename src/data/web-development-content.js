// Website Design & Development service page: copy from "Websited evelopment & design.docx" (client-supplied; the document is the source of truth).
// `hero` + `scene` are the approved Stage 1. `extra` (the hero's remaining source lines) is shown in the gallery introduction. Sections 2-5 below carry the document's copy verbatim;
// presentation-only keys (ids, eyebrows, headings written for the layout, groupings, chips, reference thresholds) are marked `view`.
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
    ctas: { primary: "Let's Create Something Extraordinary", secondary: 'Explore Our Capabilities', secondaryTarget: 'digital-experience-gallery' },
  },
  // The hero sculpture is a conceptual demonstration with a fictional studio identity (AETHER), not a client project.
  scene: {
    alt: 'Illustration: a miniature cinematic website for a fictional studio, shown as five stacked glass layers (a mountain landscape, a crystal, editorial content, navigation details and a glass surface) with a mobile version beside it. Conceptual demonstration only, not a client project.',
  },
  // Section 2: Digital Experience Gallery (view: id, eyebrow, heading; copy: source sections 02 to 04 and 09)
  gallery: {
    id: 'digital-experience-gallery', eyebrow: 'OUR DIGITAL CAPABILITIES', heading: 'Beyond Websites. We Engineer Experiences.',
    intro: {
  "title": "From Creative Concepts to High-End Digital Experiences.",
  "text": "We combine design, technology and development to build websites that reflect the ambition of your brand."
},
    philosophy: {
  "title": "Your Website Should Be an Experience, Not Just Another URL.",
  "paragraphs": [
    "The internet is filled with websites that look and feel the same. Repetitive layouts, predictable interactions and generic templates often fail to communicate what makes a brand different.",
    "We believe your brand deserves better.",
    "At Hello Pixel Media, we approach website development as a combination of creative direction, experience design and engineering.",
    "Every interaction, animation, transition and visual element has a purpose. We think about how visitors experience your brand, how they navigate through information and how every digital touchpoint contributes to the bigger picture.",
    "Our team brings together creative thinking and advanced development expertise to create websites that go beyond conventional design.",
    "We don't just design what people see. We engineer how people experience it."
  ]
},
    approach: {
  "title": "Designed to Impress. Engineered to Perform.",
  "text": "A visually impressive website is only the beginning. What makes a website exceptional is the technology, experience and attention to detail behind it.",
  "items": [
    {
      "title": "Immersive Visual Experiences",
      "text": "We create distinctive digital environments using modern layouts, creative compositions, layered visuals, typography and carefully crafted design elements."
    },
    {
      "title": "Advanced UI/UX Design",
      "text": "We design intuitive interfaces with a focus on usability, visual hierarchy, navigation architecture and user behaviour."
    },
    {
      "title": "Interactive Animations & Motion Design",
      "text": "We bring websites to life through smooth transitions, scroll-triggered animations, animated elements, hover interactions and carefully timed motion effects."
    },
    {
      "title": "Micro-Interactions That Matter",
      "text": "From button interactions to navigation transitions, we use subtle motion and feedback to make the browsing experience feel responsive and engaging."
    },
    {
      "title": "Creative Scrolling Experiences",
      "text": "We use scroll-based storytelling, parallax effects, pinned sections and progressive content reveals where they improve the experience."
    },
    {
      "title": "High-Performance Development",
      "text": "Behind every visual experience is a strong technical foundation. We focus on clean implementation, optimized assets, responsive architecture and efficient website performance."
    }
  ]
},
    items: [
  {
    "no": "01",
    "title": "Custom Website Design",
    "lines": [
      "No two brands are identical. Your website shouldn't be either.",
      "We create custom website designs based on your brand identity, audience, business objectives and creative direction."
    ],
    "lead": "Our design capabilities include:",
    "deliverables": [
      "Custom website layouts",
      "High-fidelity UI design",
      "UX research and planning",
      "Design systems and visual consistency",
      "Creative typography and composition",
      "Responsive interface design",
      "Interactive prototypes",
      "Conversion-focused page architecture"
    ],
    "ideal": "Brands, agencies, startups, corporate businesses and companies seeking a distinctive digital identity.",
    "art": "design",
    "id": "custom-website-design"
  },
  {
    "no": "02",
    "title": "Advanced Website Development",
    "lines": [
      "We transform creative concepts into fully functional digital experiences using modern development practices."
    ],
    "lead": "Our development capabilities include:",
    "deliverables": [
      "Custom front-end development",
      "Responsive web architecture",
      "Component-based development",
      "Interactive interface development",
      "Dynamic content integration",
      "API integrations",
      "Custom functionality",
      "Performance optimization",
      "Cross-browser compatibility",
      "Scalable website architecture"
    ],
    "ideal": "Businesses that want more than standard template-based development.",
    "art": "dev",
    "id": "advanced-website-development"
  },
  {
    "no": "03",
    "title": "Animation & Motion-Driven Websites",
    "lines": [
      "Make your website move with purpose.",
      "We integrate motion design and interactive animations to create engaging browsing experiences without compromising usability."
    ],
    "lead": "Our motion capabilities include:",
    "deliverables": [
      "Scroll-triggered animations",
      "Parallax scrolling effects",
      "GSAP-powered animations where suitable",
      "Framer Motion interactions where suitable",
      "Smooth page transitions",
      "Hover and cursor interactions",
      "Animated typography",
      "Interactive hero sections",
      "Layered visual transitions",
      "Motion-based storytelling"
    ],
    "ideal": "Creative brands, premium businesses, portfolios, agencies and brands looking to create a memorable digital experience.",
    "art": "motion",
    "id": "animation-motion-driven-websites"
  },
  {
    "no": "04",
    "title": "E-commerce Website Development",
    "lines": [
      "We build online shopping experiences that combine product presentation, intuitive navigation and seamless functionality."
    ],
    "lead": "Our e-commerce capabilities include:",
    "deliverables": [
      "Custom storefront design",
      "Shopify development",
      "Product and collection architecture",
      "Interactive product pages",
      "Shopping cart functionality",
      "Payment gateway integration",
      "Product filtering and search",
      "Checkout experience optimization",
      "Mobile-first shopping interfaces",
      "E-commerce SEO foundations"
    ],
    "ideal": "Jewellery brands, fashion labels, beauty brands, D2C businesses and online retailers.",
    "art": "shop",
    "id": "e-commerce-website-development"
  },
  {
    "no": "05",
    "title": "UI/UX Design & Experience Architecture",
    "lines": [
      "Great design is not just about aesthetics. It's about making complex experiences feel simple.",
      "We design interfaces around user behaviour, information architecture and interaction patterns."
    ],
    "lead": "Our UI/UX process includes:",
    "deliverables": [
      "User journey mapping",
      "Information architecture",
      "Wireframing",
      "High-fidelity interface design",
      "Interactive prototyping",
      "Navigation planning",
      "Design system creation",
      "Usability considerations",
      "Conversion journey optimization"
    ],
    "ideal": "Businesses looking to improve user engagement, website usability and digital product experiences.",
    "art": "uxui",
    "id": "ui-ux-design-experience-architecture"
  },
  {
    "no": "06",
    "title": "Website Redesign & Digital Transformation",
    "lines": [
      "Your existing website may have the right information but the wrong experience.",
      "We reimagine outdated digital platforms with modern design, improved architecture and enhanced functionality."
    ],
    "lead": "Our redesign capabilities include:",
    "deliverables": [
      "Website experience audit",
      "UI/UX modernization",
      "Navigation restructuring",
      "Visual identity refinement",
      "Animation integration",
      "Responsive redesign",
      "Front-end performance improvements",
      "Technical SEO considerations",
      "Content migration planning"
    ],
    "ideal": "Established businesses, growing brands and companies looking to upgrade their digital presence.",
    "art": "redesign",
    "id": "website-redesign-digital-transformation"
  },
  {
    "no": "07",
    "title": "Landing Page Design & Development",
    "lines": [
      "Every campaign deserves a landing page that captures attention and encourages action.",
      "We design high-impact landing pages that combine persuasive visual storytelling, clear messaging and conversion-focused user journeys."
    ],
    "lead": "Our landing page capabilities include:",
    "deliverables": [
      "Creative hero sections",
      "Interactive visual elements",
      "Strategic content hierarchy",
      "Lead generation forms",
      "Product and service showcases",
      "Responsive layouts",
      "Conversion tracking integration",
      "Google Ads landing page development"
    ],
    "ideal": "Marketing campaigns, product launches, paid advertising and lead generation.",
    "art": "landing",
    "id": "landing-page-design-development"
  }
],
    industries: {
  "title": "Digital Experiences Across Industries.",
  "text": "We create websites for businesses that want to strengthen their digital identity and offer a better online experience.",
  "items": [
    {
      "title": "Luxury & Premium Brands",
      "text": "Distinctive layouts, refined typography, immersive visuals and interactive brand storytelling."
    },
    {
      "title": "E-commerce & D2C Brands",
      "text": "High-quality product presentation, intuitive shopping journeys and scalable storefront experiences."
    },
    {
      "title": "Real Estate Companies",
      "text": "Modern property showcases, project pages, interactive galleries and enquiry-focused interfaces."
    },
    {
      "title": "Healthcare & Aesthetic Clinics",
      "text": "Professional clinic websites with treatment information, doctor profiles and consultation enquiries."
    },
    {
      "title": "Creative Agencies & Studios",
      "text": "Portfolio-driven websites with motion design, interactive elements and distinctive visual identities."
    },
    {
      "title": "Corporate & Professional Businesses",
      "text": "Modern business websites with structured content, professional presentation and scalable functionality."
    },
    {
      "title": "Startups & Technology Companies",
      "text": "Digital platforms that communicate innovation, products, services and business value."
    }
  ]
},
    illustrativeNote: 'Illustrations are conceptual, not client projects.', // view
  },
  // Section 3: Engineering Blueprint (view: id, eyebrow, heading, the technology order and chips, the four phases, the reference thresholds)
  blueprint: {
    id: 'engineering-blueprint', eyebrow: 'ENGINEERED WITH PURPOSE', heading: 'Creativity Meets Engineering.',
    tech: {
  "title": "Creative Vision. Advanced Engineering.",
  "paragraphs": [
    "A great digital experience needs more than good design. It requires the right technology, development architecture and engineering decisions.",
    "We explore modern tools and technologies to create websites that are visually advanced, functionally reliable and ready to grow."
  ],
  "note": "Technology stacks are selected according to each project's requirements rather than forcing every website into the same framework.",
  "items": [
    {
      "title": "Front-End Development",
      "text": "Modern HTML5, CSS3, JavaScript and component-based development for responsive and interactive web interfaces.",
      "chips": [
        "HTML5",
        "CSS3",
        "JavaScript",
        "Component-based development"
      ],
      "icon": "code"
    },
    {
      "title": "Modern Web Frameworks",
      "text": "React, Next.js and other suitable frameworks for dynamic, component-driven and scalable web applications.",
      "chips": ["React", "Next.js"],
      "icon": "frame"
    },
    {
      "title": "Animation & Interaction",
      "text": "GSAP, Framer Motion and CSS animations for sophisticated motion design and interactive experiences, selected according to project requirements.",
      "chips": ["GSAP", "Framer Motion", "CSS animations"],
      "icon": "motion"
    },
    {
      "title": "CMS & E-commerce",
      "text": "WordPress, Shopify and suitable content management platforms for flexible website and online store management.",
      "chips": [
        "WordPress",
        "Shopify"
      ],
      "icon": "cart"
    },
    {
      "title": "API & Third-Party Integrations",
      "text": "Connect websites with external platforms, payment systems, CRM tools, analytics and other business applications.",
      "chips": [
        "Payment systems",
        "CRM tools",
        "Analytics"
      ],
      "icon": "plug"
    },
    {
      "title": "Performance & Optimization",
      "text": "Efficient asset delivery, optimized media, code optimization, caching strategies and Core Web Vitals considerations.",
      "chips": [
        "Optimized media",
        "Caching strategies",
        "Core Web Vitals"
      ],
      "icon": "gauge"
    }
  ]
},
    process: {
  "title": "Every Pixel Has a Purpose. Every Interaction Has a Reason.",
  "text": "We follow a structured creative and technical workflow to transform ideas into polished digital experiences.",
  "stages": [
    {
      "no": "01",
      "title": "Discovery & Creative Direction",
      "text": "We understand your brand, audience, business objectives and creative expectations. We establish the visual direction and experience goals for your website."
    },
    {
      "no": "02",
      "title": "Research & Experience Architecture",
      "text": "We plan the website structure, user journeys, navigation and information architecture to create a logical and intuitive experience."
    },
    {
      "no": "03",
      "title": "UI/UX Design & Prototyping",
      "text": "We develop wireframes, high-fidelity interfaces and interactive prototypes to establish the design before moving into development."
    },
    {
      "no": "04",
      "title": "Motion & Interaction Planning",
      "text": "We identify where animations, transitions, scroll effects and micro-interactions can enhance the user experience."
    },
    {
      "no": "05",
      "title": "Advanced Development & Engineering",
      "text": "Our developers translate the approved designs into functional interfaces using appropriate technologies, reusable components and structured development practices."
    },
    {
      "no": "06",
      "title": "Performance & Responsiveness",
      "text": "We optimize the website for different screen sizes, improve asset loading and evaluate performance, accessibility and browser compatibility."
    },
    {
      "no": "07",
      "title": "Testing & Quality Assurance",
      "text": "We test navigation, interactions, forms, integrations, responsiveness and functionality before launch."
    },
    {
      "no": "08",
      "title": "Deployment & Launch",
      "text": "After approval, we deploy the website, configure the necessary integrations and complete the agreed handover."
    }
  ],
  "phases": [
    {
      "name": "Discover",
      "stages": [
        0,
        1
      ]
    },
    {
      "name": "Design",
      "stages": [
        2,
        3
      ]
    },
    {
      "name": "Engineer",
      "stages": [
        4,
        5
      ]
    },
    {
      "name": "Deliver",
      "stages": [
        6,
        7
      ]
    }
  ]
},
    performance: {
  "title": "A Website That Looks Incredible Should Feel Incredible Too.",
  "paragraphs": [
    "We don't believe visual creativity should come at the cost of performance.",
    "Our development approach considers the technical factors that influence how a website loads, responds and functions."
  ],
  "items": [
    {
      "title": "Core Web Vitals",
      "text": "We consider Google's Core Web Vitals, including Largest Contentful Paint (LCP), Interaction to Next Paint (INP) and Cumulative Layout Shift (CLS)."
    },
    {
      "title": "Responsive Architecture",
      "text": "We develop layouts that adapt to different devices, resolutions and screen sizes."
    },
    {
      "title": "Optimized Animations",
      "text": "We pay attention to animation performance, using efficient rendering techniques and avoiding unnecessary motion."
    },
    {
      "title": "Image & Asset Optimization",
      "text": "We optimize visual assets and use appropriate image formats and loading strategies."
    },
    {
      "title": "Technical SEO Foundations",
      "text": "We consider semantic HTML, logical heading structures, metadata, crawlability, internal linking and indexability."
    },
    {
      "title": "Accessibility Considerations",
      "text": "We consider keyboard navigation, readable contrast, meaningful labels, alternative text and reduced-motion preferences."
    },
    {
      "title": "Cross-Browser Compatibility",
      "text": "We test supported browsers and devices to provide a consistent experience."
    }
  ],
  "philosophy": "Our philosophy: Beautiful on the outside. Powerful on the inside."
},
    vitals: { label: "Reference thresholds from Google's Core Web Vitals guidance. These are targets for a good experience, not measured results for any website or client.", items: [{ k: 'LCP', v: '2.5 seconds or less' }, { k: 'INP', v: '200 milliseconds or less' }, { k: 'CLS', v: '0.1 or less' }] }, // view
    why: {
  "title": "We Think Like Creatives. We Build Like Engineers.",
  "paragraphs": [
    "There is a difference between putting content on a webpage and creating an experience that represents a brand.",
    "At Hello Pixel Media, we bring creative design, digital strategy and development together."
  ],
  "items": [
    {
      "title": "Creativity Without Templates",
      "text": "We focus on distinctive visual concepts and customized experiences rather than relying on repetitive layouts."
    },
    {
      "title": "Design Meets Development",
      "text": "Our approach connects UI/UX design with technical implementation, ensuring the final website reflects the intended experience."
    },
    {
      "title": "Motion With Meaning",
      "text": "We use animations and interactions to enhance storytelling, navigation and engagement rather than adding effects just for decoration."
    },
    {
      "title": "Modern Development Practices",
      "text": "We explore modern frameworks, reusable components, structured architecture and efficient implementation."
    },
    {
      "title": "Marketing-Driven Thinking",
      "text": "Our expertise in SEO, Google Ads, social media and branding helps us understand how your website supports your complete digital presence."
    },
    {
      "title": "Business-Focused Experiences",
      "text": "A website should communicate your value, build credibility and guide visitors towards meaningful actions."
    },
    {
      "title": "Built Around Your Brand",
      "text": "Your website's visual identity, interactions, functionality and content structure are planned around your business requirements."
    }
  ]
},
  },
  // Section 4: Knowledge Hub (view: id, eyebrow, title)
  faq: { id: 'website-development-faq', eyebrow: 'FREQUENTLY ASKED QUESTIONS', title: 'Everything You Need to Know About Website Design & Development.', items: [
  {
    "q": "What makes Hello Pixel Media different from other website development agencies?",
    "a": "We approach website development through the combination of creative direction, advanced UI/UX, motion design and technical engineering. Rather than relying on repetitive layouts, we focus on creating customized digital experiences that reflect each brand."
  },
  {
    "q": "Do you create custom websites or use templates?",
    "a": "Our approach prioritizes customized website experiences. The development method depends on the project, requirements and selected platform. We can customize suitable CMS platforms or develop custom interfaces where required."
  },
  {
    "q": "Can you create animated and interactive websites?",
    "a": "Yes. We can incorporate scroll-triggered animations, parallax effects, interactive elements, page transitions, micro-interactions and motion-based storytelling depending on the project's requirements."
  },
  {
    "q": "What technologies do you use for website development?",
    "a": "Our technology choices depend on the project. We work with modern web technologies such as HTML, CSS, JavaScript, React, Next.js, alongside suitable animation and integration tools."
  },
  {
    "q": "Do animations affect website loading speed?",
    "a": "Animations can affect performance if they are not implemented carefully. We consider animation complexity, asset optimization and rendering efficiency to balance visual quality with website performance."
  },
  {
    "q": "Will my website be mobile-friendly?",
    "a": "Yes. We design and develop responsive interfaces that adapt to mobile phones, tablets, laptops and desktop screens."
  },
  {
    "q": "Do you provide UI/UX design separately?",
    "a": "Yes. UI/UX design can be provided as a standalone service or as part of a complete website design and development project."
  },
  {
    "q": "Will my website be SEO-friendly?",
    "a": "We consider technical SEO foundations during development, including semantic structure, metadata, responsive design, logical URLs and performance considerations. Ongoing SEO is a separate process required to improve organic search visibility."
  },
  {
    "q": "Can you redesign my existing website with animations?",
    "a": "Yes. We can evaluate your existing website and plan a redesign involving modern UI/UX, interactive elements, animation and improved functionality."
  },
  {
    "q": "How much does custom website development cost?",
    "a": "Pricing depends on design complexity, number of pages, animation requirements, technology stack, functionality and integrations. We provide project-specific quotations after understanding your requirements."
  },
  {
    "q": "How long does it take to build an advanced website?",
    "a": "The timeline depends on project scope, design approvals, content readiness, integrations and development complexity. We establish a project timeline after the discovery and planning stages."
  },
  {
    "q": "Do you provide website maintenance after launch?",
    "a": "Yes. Ongoing maintenance, updates and technical support can be arranged based on the agreed project scope."
  }
] },
  // Section 5: Creation Gateway (copy: source section 12 and 10; view: id, eyebrow)
  creation: {
    id: 'creation-gateway', eyebrow: 'CREATION GATEWAY',
    title: "Ordinary Websites Are Everywhere. Let's Build Something Unforgettable.",
    paragraphs: ['Your brand deserves a digital experience that captures attention, communicates creativity and makes people want to explore.', "Let's push beyond conventional website design and create something that reflects the true potential of your business."],
    signoff: 'Think Different. Design Beyond. Develop Without Limits.', brand: 'HELLO PIXEL MEDIA',
    ctas: { primary: 'Start Your Digital Experience', secondary: "Let's Discuss Your Project" },
    local: {
  "title": "Looking for a Creative Website Design & Development Agency?",
  "paragraphs": [
    "Hello Pixel Media works with businesses looking for modern website design, custom web development and creative digital experiences.",
    "Whether you're building a new business website in Mumbai, launching an e-commerce brand in Bangalore or upgrading an existing digital platform, we develop solutions around your vision."
  ],
  "listLead": "Our services include:",
  "list": [
    "Website design company in Mumbai",
    "Website development company in Mumbai",
    "Website design agency in Bangalore",
    "Website development company in Bangalore",
    "Custom website development",
    "UI/UX design services",
    "Interactive website development",
    "Animation-based website design",
    "Shopify and WordPress development",
    "E-commerce website development"
  ],
  "closing": "We combine creative thinking, modern web technologies and business-focused development to help brands establish a distinctive online presence."
},
  },
};
