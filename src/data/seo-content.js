// SEO service page: ALL customer-facing copy, from "SEO content page.docx" (client-supplied; the document is the source of truth). Wording is verbatim.
// Components render this through HERO.seo in services.js; animation files hold no copy. To change the page text, edit this file only.
//
// Fields that are NOT document copy and are only presentation keys: `icon` (24x24 SVG path for an orbit module), `art` / `sym` (which sculpture / symbol
// to draw), `label` (the short word under a Search Journey milestone, carried over from the earlier build; not in the document).
//
// Business commitments in this copy that the client should confirm before launch (flagged, not changed):
//   - "Get a Free SEO Consultation" (hero CTA): implies a free consultation is offered.
//   - FAQ Q7 "Do you provide monthly SEO reports? Yes.": commits to reporting; the page's "Transparent Reporting" card says the same.
//   - Every service and deliverable under `services` (39 items) is a capability claim: confirm each is offered.
//   - "SEO Company in Mumbai / SEO Agency in Bangalore" keywords (metadata): confirm both locations are served for SEO.
export const SEO_CONTENT = {
  meta: {
    title: 'SEO Services | Search Engine Optimization Agency – Hello Pixel Media',
    description: "Grow your online visibility with Hello Pixel Media's SEO services. From technical SEO and keyword research to local SEO and content optimization, we help businesses build organic search presence.",
    // The public URL is /services/seo (approved canonical route; no aliases).
    suggestedSlug: 'hellopixelmedia.com/services/seo',
    // Reference only. Not rendered anywhere (no meta-keywords tag, no hidden text): the page copy itself carries the terms.
    keywords: {
      primary: 'SEO Services',
      secondary: ['Search Engine Optimization Agency', 'SEO Company in Mumbai', 'SEO Services in Mumbai', 'Local SEO Services', 'Technical SEO Services', 'On-Page SEO Services', 'Off-Page SEO Services', 'SEO Agency in Bangalore'],
    },
  },

  // Section 1: hero (the H1 stays the service title)
  hero: {
    eyebrow: 'DIGITAL MARKETING / SEARCH ENGINE OPTIMIZATION',
    headline: 'Get Found. Get Clicked. Grow Your Business.',
    paragraphs: [
      'Your potential customers are already searching for what you offer. Make sure they find you first.',
      'At Hello Pixel Media, we build strategic SEO solutions that improve your search visibility, attract relevant organic traffic, and turn your website into a powerful business growth channel.',
    ],
    ctas: { primary: 'Get a Free SEO Consultation', secondary: 'Explore Our Approach' },
  },
  // Illustrative labels drawn inside the hero animation (not claims about any real business)
  scene: {
    alt: 'Illustration: a glass search bar above four floating search results, with the Your Brand result rising to the top, surrounded by Keywords, Content, Technical SEO and Authority nodes. Illustrative only.',
    query: 'Find the right business...',
    results: [{ title: 'Trusted Local Experts', url: 'example.com' }, { title: 'Industry Guide', url: 'example.org' }, { title: 'Top Rated Services', url: 'example.net' }],
    brand: { title: 'Your Brand', url: 'yourbrand.com' },
    nodes: ['Keywords', 'Content', 'Technical SEO', 'Authority'],
  },

  // Section 2 (document sections 2 and 4): "What is SEO?" introduction, then the six services with their deliverables, shown by the Intelligence Orbit
  services: {
    eyebrow: 'WHAT WE DO',
    title: 'Complete SEO Solutions. One Growth Partner.',
    text: 'From technical improvements to content strategies, we cover every essential aspect of search engine optimization.',
    intro: {
      title: 'Your Customers Are Searching. Is Your Business Showing Up?',
      paragraphs: [
        "Having a website is just the beginning. If your business doesn't appear when potential customers search on Google, you're missing valuable opportunities.",
        "Search Engine Optimization (SEO) is the process of improving your website's visibility on search engines like Google. It involves optimizing your website structure, content, keywords, technical performance and overall online presence to help your business reach the right audience.",
        'At Hello Pixel Media, we go beyond adding keywords. We create data-driven SEO strategies designed to build long-term visibility, attract quality visitors and support sustainable business growth.',
      ],
    },
    alt: 'Illustration: a glass sphere with a glowing crystal and two thin rings, circled by six small glass orbs, each joined to it by a glowing optical fibre. The six services are listed below as buttons.',
    modules: [
      { title: 'On-Page SEO', icon: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
        text: 'We optimize individual website pages to improve their relevance, structure and search engine understanding.',
        items: ['Keyword research and placement', 'Meta title and description optimization', 'Heading structure optimization', 'Image alt-text optimization', 'Internal linking strategy', 'URL structure optimization', 'Content optimization'] },
      { title: 'Technical SEO', icon: 'M8 7l-4 5 4 5M16 7l4 5-4 5M13.5 5l-3 14',
        text: 'A website needs a strong technical foundation to perform effectively in search results.',
        items: ['Website health audits', 'Website speed optimization', 'Mobile-friendliness improvements', 'XML sitemap setup', 'Robots.txt optimization', 'Broken link identification', 'Crawlability and indexability checks', 'Core Web Vitals improvements'] },
      { title: 'Off-Page SEO', icon: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
        text: "Build your website's authority and strengthen its online presence through relevant external signals.",
        items: ['Quality backlink strategy', 'Link-building opportunities', 'Business directory listings', 'Brand mentions', 'Website authority development', 'Competitor backlink analysis'] },
      { title: 'Local SEO', icon: 'M12 21s-6-5.2-6-10a6 6 0 0 1 12 0c0 4.8-6 10-6 10zM12 8.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
        text: 'Make your business easier to discover by customers searching for services in your area.',
        items: ['Google Business Profile optimization', 'Local keyword research', 'Location-based landing pages', 'Business information consistency', 'Local citation building', 'Review management strategy'] },
      { title: 'SEO Content Strategy', icon: 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',
        text: 'Create content that answers customer questions and targets relevant search opportunities.',
        items: ['SEO blog writing', 'Website content optimization', 'Keyword-focused landing pages', 'Competitor content analysis', 'Content gap identification', 'Search intent optimization'] },
      { title: 'E-commerce SEO', icon: 'M3 4h2.4l2.1 10.5h10.2l2-7.5H6.4M9.6 19.4a1.1 1.1 0 1 0 .01 0M17 19.4a1.1 1.1 0 1 0 .01 0',
        text: 'Help online stores improve their organic search visibility and product discoverability.',
        items: ['Product page optimization', 'Category page optimization', 'Product title and description optimization', 'Image SEO', 'E-commerce technical SEO', 'Search-friendly website structure'] },
    ],
  },

  // Section 3 (document section 3): six business benefits. `art` names the sculpture in src/service-animations/seo-sculptures.jsx
  benefits: {
    eyebrow: 'WHY SEO MATTERS',
    title: "Don't Just Have a Website. Make It Discoverable.",
    text: 'Your website should work as more than an online brochure. It should help potential customers discover your business, understand your services and take action.',
    cards: [
      { art: 'visibility', title: 'Increase Online Visibility', text: "Improve your website's chances of appearing in relevant Google searches when customers look for your products or services." },
      { art: 'traffic', title: 'Attract Relevant Traffic', text: 'Reach people who are actively searching for solutions your business provides.' },
      { art: 'credibility', title: 'Build Brand Credibility', text: 'A well-optimized website with useful content and a strong online presence helps establish trust with potential customers.' },
      { art: 'leads', title: 'Generate Quality Leads', text: 'Connect your website traffic with meaningful actions such as enquiries, calls, bookings and purchases.' },
      { art: 'growth', title: 'Build Long-Term Growth', text: 'Unlike campaigns that depend entirely on continuous ad spend, SEO can build an organic traffic channel over time.' },
      { art: 'ahead', title: 'Stay Ahead of Competitors', text: 'Improve your search presence and compete for visibility in your industry.' },
    ],
  },

  // Section 4 (document section 5): five process stages. `sym` picks the milestone symbol in src/service-animations/seo-journey.jsx
  process: {
    eyebrow: 'HOW WE WORK',
    title: 'A Smarter Strategy. A Structured Approach.',
    text: 'We follow a systematic SEO process to identify opportunities, improve website performance and build sustainable search visibility.',
    stages: [
      { sym: 'audit', title: 'Website SEO Audit', label: 'Understand', text: 'We analyze your existing website to identify technical issues, content gaps, optimization opportunities and areas that need improvement.' },
      { sym: 'research', title: 'Keyword Research', label: 'Discover', text: 'We identify relevant keywords based on your industry, services, audience and search intent.' },
      { sym: 'strategy', title: 'SEO Strategy & Planning', label: 'Plan', text: 'We create a customized roadmap covering on-page, off-page, technical and content SEO.' },
      { sym: 'optimize', title: 'Implementation & Optimization', label: 'Implement', text: 'We implement recommended improvements across your website and continuously refine its search performance.' },
      { sym: 'monitor', title: 'Monitoring & Reporting', label: 'Measure', text: 'We track keyword visibility, organic traffic, technical health and other important performance indicators.' },
    ],
  },

  // Section 5 (document section 6)
  why: {
    eyebrow: 'WHY HELLO PIXEL MEDIA',
    title: "We Don't Just Optimize Websites. We Build Digital Growth Strategies.",
    paragraphs: [
      'At Hello Pixel Media, we believe that successful digital marketing comes from combining creativity, technology and strategy.',
      'Our approach to SEO focuses on understanding your business, identifying the right opportunities and building a search strategy that supports your long-term goals.',
    ],
    subheading: 'What makes our approach different?',
    cards: [
      { sym: 'target', title: 'Strategy Before Execution', text: 'Every SEO campaign starts with understanding your business and audience.' },
      { sym: 'wave', title: 'Data-Driven Decisions', text: 'We use search insights and performance data to guide optimization.' },
      { sym: 'layers', title: 'Complete Digital Expertise', text: 'SEO works alongside our expertise in website development, content creation, social media and performance marketing.' },
      { sym: 'sliders', title: 'Customized Solutions', text: 'Every business gets a strategy based on its industry, competition and objectives.' },
      { sym: 'bubbles', title: 'Transparent Reporting', text: 'Understand what is being optimized and how your website is progressing.' },
    ],
  },

  // Section 6 (document section 9)
  faq: {
    eyebrow: 'FAQ',
    title: 'Everything You Need to Know About SEO.',
    items: [
      { q: 'How long does SEO take to show results?', a: "SEO is a long-term strategy. Depending on your website's condition, industry competition, keywords and optimization efforts, noticeable improvements may take several months. There is no guaranteed ranking timeline." },
      { q: 'Can you guarantee first-page Google rankings?', a: 'No ethical SEO agency can guarantee specific Google rankings. We focus on implementing proven optimization practices, improving search visibility and tracking measurable progress.' },
      { q: 'Is SEO necessary for a small business?', a: 'Yes. SEO can help small businesses reach relevant local and online audiences, improve discoverability and compete in their market.' },
      { q: 'What is the difference between on-page and off-page SEO?', a: "On-page SEO focuses on optimizing your website's content and structure. Off-page SEO focuses on external signals such as backlinks, brand mentions and website authority." },
      { q: 'Do you provide local SEO services?', a: 'Yes. We help businesses improve their local search presence through Google Business Profile optimization, local keyword targeting and location-based SEO strategies.' },
      { q: 'Do I need a new website for SEO?', a: 'Not necessarily. We first audit your existing website to identify opportunities. If its structure or technical limitations require major improvements, we can recommend website redesign or development.' },
      { q: 'Do you provide monthly SEO reports?', a: 'Yes. Reporting can include keyword performance, organic traffic, website health, completed activities and other relevant SEO metrics.' },
      { q: 'Is SEO a one-time process?', a: 'No. Search trends, competitors, algorithms and customer behaviour change continuously. Regular monitoring and optimization are important for maintaining and improving performance.' },
    ],
  },

  // Section 7: related services. Not in the document: kept from the earlier build (instruction: retain). Titles, slugs, images and URLs come from the registry.
  related: {
    eyebrow: 'Go beyond search',
    title: 'Better Together.',
    text: 'Build a more connected digital strategy with services that complement your organic search efforts.',
    items: [
      { id: 'google-ads', text: 'Complement organic visibility with targeted paid campaigns.' },
      { id: 'web-development', text: 'Build a stronger technical foundation for search.' },
      { id: 'google-business-profile', text: 'Strengthen your local digital presence.' },
    ],
  },

  // Section 8 (document section 10)
  contact: {
    eyebrow: "Let's Talk Growth",
    title: 'Your Next Customer Could Be Searching for You Right Now.',
    paragraphs: [
      "Don't let your competitors take the visibility your business deserves.",
      "Let's build an SEO strategy that helps your business get discovered, attract the right audience and grow its digital presence.",
    ],
    tagline: "Let's Make Your Brand Search-Worthy.",
    ctas: { primary: 'Get Started With SEO', secondary: 'Contact Our Team' },
  },

  // DEFERRED: kept here in full, deliberately NOT rendered (no component reads these keys). See docs/ROUTING.md.
  deferred: {
    industries: { // document section 7, "SEO That Works Across Industries."
      eyebrow: 'INDUSTRIES',
      title: 'SEO That Works Across Industries.',
      text: "Whether you're building a new brand or growing an established business, SEO can help you reach people actively looking for your services.",
      items: [
        { name: 'Healthcare & Aesthetic Clinics', text: 'Improve visibility for treatments, services and location-based searches.' },
        { name: 'Real Estate Businesses', text: 'Target property-related searches and local property buyers.' },
        { name: 'E-commerce & Jewellery Brands', text: 'Improve product discoverability and category visibility.' },
        { name: 'Restaurants & Cafés', text: 'Reach customers searching for dining options nearby.' },
        { name: 'Salons & Beauty Businesses', text: 'Attract people looking for beauty and grooming services.' },
        { name: 'Professional Service Providers', text: 'Help potential clients discover your expertise.' },
        { name: 'Startups & Growing Brands', text: 'Build a stronger online foundation from the beginning.' },
      ],
    },
    seoVsPaid: { // document section 8, "Organic Visibility Meets Paid Reach."
      eyebrow: 'EDUCATIONAL SECTION',
      title: 'Organic Visibility Meets Paid Reach.',
      text: 'SEO and paid advertising serve different purposes, but together they can create a stronger digital marketing strategy.',
      columns: ['SEO', 'Paid Advertising'],
      rows: [
        ['Builds organic search visibility', 'Provides paid search visibility'],
        ['Long-term growth strategy', 'Campaign-based traffic'],
        ['No payment per organic click', 'Advertising cost per click or impression'],
        ['Requires consistent optimization', 'Requires campaign and budget management'],
        ['Builds organic search presence', 'Helps reach targeted audiences quickly'],
      ],
      recommendation: "Our recommendation: Don't treat SEO and paid advertising as competitors. Use SEO to build long-term organic visibility and paid advertising to capture additional opportunities.",
    },
  },
};
