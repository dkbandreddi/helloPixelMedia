// Google Ads service page: customer-facing copy from "Google ads page content.docx" (client-supplied; the document is the source of truth, wording verbatim).
// Rendered through HERO['google-ads'] in services.js; animation files hold no copy. Stage 1 renders `hero` and `scene` only: every other block is organised
// here for the next stages and is NOT rendered yet. Presentation keys (not document copy): `capabilities` chips (the four phrases of hero.extra), `scene`,
// `comparison.link`, `ctas.secondaryTarget`.
//
// Do not add Performance Max: the document's metadata mentions it, the service copy does not establish it (pending client approval). No results, rates,
// ROAS or guarantees appear anywhere (FAQ Q5 states none can be guaranteed).
export const GOOGLE_ADS_CONTENT = {
  meta: {
    title: 'Google Ads Agency | PPC & Google Ads Management Services – HPM',
    // Own wording from the four confirmed campaign types (the document's description names Performance Max, which is not approved).
    description: 'Hello Pixel Media manages Google Search, Display, Shopping and YouTube Video Ads campaigns to help businesses generate leads, enquiries and online sales.',
    suggestedSlug: 'hellopixelmedia.com/services/google-ads',
    // Reference only; never rendered (no meta-keywords tag).
    keywords: {
  "primary": "Google Ads Agency",
  "secondary": [
    "Google Ads Management Services",
    "Google Ads Company",
    "Google Ads Expert",
    "PPC Advertising Agency",
    "PPC Management Services",
    "Google Search Ads Management",
    "Google Ads Services in Mumbai",
    "Google Ads Agency in Mumbai",
    "Google Ads Services in Bangalore",
    "Google Ads Agency in Bangalore",
    "Lead Generation Through Google Ads",
    "Performance Marketing Agency"
  ]
},
    imageAlt: [
  "Google Ads management services by Hello Pixel Media",
  "Google Search advertising campaign dashboard",
  "PPC advertising and performance marketing strategy",
  "Google Ads campaign optimization and reporting"
],
  },

  // Section 01: hero
  hero: {
    eyebrow: "GOOGLE ADS MANAGEMENT / PERFORMANCE MARKETING",
    h1: "Turn Searches Into Customers With Strategic Google Ads Campaigns.",
    paragraphs: [
  "Your customers are already searching for products and services like yours. Make your business visible when it matters most.",
  "At Hello Pixel Media, we create and manage result-oriented Google Ads campaigns designed to reach the right audience, generate quality leads, increase website traffic and drive online sales."
],
    // Third hero paragraph, verbatim, for the Advertising Solutions intro. The hero shows `capabilities` (its four phrases) instead of the full paragraph.
    extra: "From keyword research and campaign setup to conversion tracking and continuous optimization, we help your business make every advertising decision count.",
    capabilities: ['Keyword research', 'Campaign setup', 'Conversion tracking', 'Continuous optimization'],
    // Secondary CTA scrolls to the Advertising Solutions section (its id). `null` would render it disabled.
    ctas: { primary: 'Get a Free Google Ads Consultation', secondary: 'Explore Our Campaigns', secondaryTarget: 'advertising-solutions' },
  },
  // Illustrative labels drawn in the hero sculpture (a concept, not a campaign simulation or a claim about any business)
  scene: {
    alt: 'Illustration: Search, Display, Shopping and YouTube advertising channels feed a layered glass funnel with Audience, Targeting, Engagement and Conversion stages, which leads to Leads, Calls and Sales. Illustrative only.',
    channels: ['Search', 'Display', 'Shopping', 'YouTube'],
    stages: ['Audience', 'Targeting', 'Engagement', 'Conversion'],
    outcomes: ['Leads', 'Calls', 'Sales'],
  },

  // Section 02 (document sections 2 and 4): introduction + four campaign types, 28 deliverables. Rendered by AdvertisingSolutions.jsx (Stage 2).
  solutions: {
    id: 'advertising-solutions',
    eyebrow: 'OUR ADVERTISING SOLUTIONS',
    heading: 'Four Powerful Channels. One Performance Strategy.', // the brief's H2; `title` below is the document's own subheading, kept for later use
    introShown: [0, 1, 2], // indices of intro.paragraphs rendered above the cards; hero.extra closes the intro; [3] and [4] are shown in the Performance Advantage section (The HPM Advantage)
    labels: ['HIGH-INTENT SEARCH', 'VISUAL REACH', 'PRODUCT DISCOVERY', 'CINEMATIC REACH'], // presentation keys (Stage 2B): one short tag per campaign card, same order as `items`
    intro: { title: "Reach the Right People at the Right Time With Google Advertising.", paragraphs: [
  "In today's competitive digital landscape, simply having a website is not enough. Your business needs to reach potential customers when they are actively looking for what you offer.",
  "Google Ads is an online advertising platform that allows businesses to promote their products and services across Google's advertising network, including Google Search, YouTube, websites, apps and Shopping placements.",
  "With the right campaign strategy, businesses can connect with relevant audiences, increase brand visibility and drive valuable actions such as phone calls, enquiries, bookings and purchases.",
  "At Hello Pixel Media, we provide professional Google Ads management services focused on your business goals. We combine audience research, keyword targeting, compelling ad creatives and performance optimization to build campaigns that are structured around measurable outcomes.",
  "Whether you're a startup, local business, established company or e-commerce brand, we develop advertising strategies that align with your objectives and budget."
] },
    title: "Complete Google Advertising Solutions Under One Roof.", text: "We manage different types of Google advertising campaigns based on your business model, marketing objectives and target audience.",
    items: [
  {
    "no": "01",
    "title": "Google Search Ads",
    "text": "Appear in relevant Google search results when potential customers search for your products or services.",
    "includesLead": "Our Search Ads management includes:",
    "deliverables": [
      "Keyword research and selection",
      "Search intent analysis",
      "Campaign and ad group structuring",
      "Responsive search ad creation",
      "Search term analysis",
      "Negative keyword management",
      "Bid strategy optimization",
      "Conversion tracking"
    ],
    "ideal": "Service businesses, real estate companies, clinics, consultants, local businesses and B2B companies."
  },
  {
    "no": "02",
    "title": "Google Display Ads",
    "text": "Increase brand awareness and reach relevant audiences through visually engaging advertisements across Google's Display Network.",
    "includesLead": "Our Display Ads services include:",
    "deliverables": [
      "Display campaign setup",
      "Audience targeting",
      "Banner ad design coordination",
      "Remarketing campaigns",
      "Placement monitoring",
      "Performance optimization"
    ],
    "ideal": "Brands looking to improve awareness, reach new audiences and reconnect with previous website visitors."
  },
  {
    "no": "03",
    "title": "Google Shopping Ads",
    "text": "Promote your products through product-based advertising placements on Google Shopping and eligible Google surfaces.",
    "includesLead": "Our Shopping Ads services include:",
    "deliverables": [
      "Google Merchant Center setup support",
      "Product feed optimization",
      "Product title optimization",
      "Product description improvement",
      "Product category structuring",
      "Shopping campaign management",
      "Performance monitoring"
    ],
    "ideal": "E-commerce stores, jewellery brands, fashion brands, electronics retailers and online product businesses."
  },
  {
    "no": "04",
    "title": "YouTube Video Ads",
    "text": "Put your brand in front of relevant audiences through video advertising on YouTube.",
    "includesLead": "Our YouTube Ads services include:",
    "deliverables": [
      "Video campaign strategy",
      "Audience research",
      "Video ad format selection",
      "Campaign setup",
      "Audience targeting",
      "Remarketing",
      "Video campaign optimization"
    ],
    "ideal": "Product brands, educational businesses, real estate companies and businesses focused on brand awareness."
  }
],
  },

  // Section 03 (document sections 3, 8, 7): seven business benefits (the brief asks for six cards: decision pending), six differentiators, eight industries. NOT rendered yet.
  advantage: {
    benefits: { title: "Your Customers Are Searching. Make Sure They Find You.", lead: "When someone searches for a product or service on Google, they are often already looking for a solution. Google Ads helps your business appear in relevant advertising placements and connect with potential customers.", items: [
  {
    "no": "01",
    "title": "Reach High-Intent Customers",
    "text": "Target relevant searches from people actively looking for your products or services."
  },
  {
    "no": "02",
    "title": "Generate Quality Business Leads",
    "text": "Drive enquiries, calls, appointment bookings and other meaningful customer actions."
  },
  {
    "no": "03",
    "title": "Get Faster Visibility",
    "text": "Paid campaigns can help your business gain advertising visibility without waiting for organic SEO growth."
  },
  {
    "no": "04",
    "title": "Target Your Ideal Audience",
    "text": "Reach potential customers based on relevant keywords, geographic locations, audience signals and campaign settings."
  },
  {
    "no": "05",
    "title": "Control Your Advertising Budget",
    "text": "Set campaign budgets and manage spending according to your business requirements."
  },
  {
    "no": "06",
    "title": "Measure Campaign Performance",
    "text": "Monitor clicks, impressions, conversions, cost per lead and other important advertising metrics."
  },
  {
    "no": "07",
    "title": "Grow Your Online Sales",
    "text": "Promote your products and direct interested customers to optimized product and landing pages."
  }
] },
    why: { title: "More Than Ads. A Strategy Built Around Your Business.", paragraphs: [
  "At Hello Pixel Media, we understand that advertising is not just about getting clicks. It's about attracting the right audience and creating opportunities that contribute to business growth.",
  "Our approach combines performance marketing, creative strategy and digital expertise."
], items: [
  {
    "title": "Customized Advertising Strategies",
    "text": "We develop campaigns according to your business goals, industry, target audience and advertising budget."
  },
  {
    "title": "Data-Driven Campaign Decisions",
    "text": "We monitor important performance indicators and use campaign insights to identify optimization opportunities."
  },
  {
    "title": "Audience-Focused Targeting",
    "text": "We focus on reaching relevant audiences instead of simply increasing impressions and clicks."
  },
  {
    "title": "Conversion-Focused Approach",
    "text": "We consider the complete customer journey, from the first advertisement to the landing page and final enquiry or purchase."
  },
  {
    "title": "Creative & Marketing Expertise",
    "text": "Our experience across social media, graphic design, photography, videography and website development helps us consider the wider marketing experience."
  },
  {
    "title": "Transparent Performance Reporting",
    "text": "We help you understand campaign performance, advertising activity and areas that need improvement."
  }
] },
    industries: { title: "Google Advertising Strategies for Different Business Industries.", lead: "Every industry has different customers, buying journeys and advertising requirements. We develop campaign strategies based on your business model and target audience.", items: [
  {
    "title": "Healthcare & Aesthetic Clinics",
    "text": "Reach people searching for relevant treatments, consultations and healthcare services while following applicable advertising policies."
  },
  {
    "title": "Real Estate & Property Businesses",
    "text": "Promote residential and commercial properties, generate buyer enquiries and reach relevant property audiences."
  },
  {
    "title": "E-commerce & Jewellery Brands",
    "text": "Drive product discovery, promote online collections and support e-commerce sales through relevant advertising campaigns."
  },
  {
    "title": "Salons & Beauty Businesses",
    "text": "Connect with potential customers searching for salon services, beauty treatments and appointments."
  },
  {
    "title": "Restaurants & Cafés",
    "text": "Promote your business to relevant local audiences and support enquiries, visits and orders."
  },
  {
    "title": "Education & Training Institutes",
    "text": "Promote courses, training programs and educational services to relevant prospective students."
  },
  {
    "title": "B2B & Professional Services",
    "text": "Reach businesses and decision-makers searching for professional solutions and services."
  },
  {
    "title": "Startups & Growing Businesses",
    "text": "Build brand awareness, test customer acquisition strategies and generate initial business enquiries."
  }
] },
  },

  // Section 04: the seven management stages. NOT rendered yet.
  process: { title: "From Campaign Planning to Performance Optimization.", text: "Successful advertising starts with a clear strategy. We follow a structured process to build, manage and improve your Google Ads campaigns.", steps: [
  {
    "no": "01",
    "title": "Business & Competitor Research",
    "text": "We understand your business, services, products, target audience, competition and advertising objectives before planning your campaigns."
  },
  {
    "no": "02",
    "title": "Keyword Research & Audience Planning",
    "text": "We identify relevant search terms, customer intent, geographic targeting opportunities and audience segments to build a focused advertising strategy."
  },
  {
    "no": "03",
    "title": "Campaign Setup & Structuring",
    "text": "We configure your campaigns, ad groups, targeting, budgets, bidding strategies and advertising settings according to your goals."
  },
  {
    "no": "04",
    "title": "Ad Copy & Creative Development",
    "text": "We create relevant ad messaging and coordinate visual assets that communicate your value proposition and encourage users to take action."
  },
  {
    "no": "05",
    "title": "Conversion Tracking Setup",
    "text": "We configure appropriate tracking for important actions such as form submissions, calls, purchases and other business conversions, subject to website and platform compatibility."
  },
  {
    "no": "06",
    "title": "Campaign Monitoring & Optimization",
    "text": "We regularly review campaign performance, search terms, keywords, audience engagement, bidding and budget allocation to identify improvement opportunities."
  },
  {
    "no": "07",
    "title": "Performance Reporting",
    "text": "We provide campaign performance updates covering important metrics, advertising activities and optimization insights."
  }
] },

  // Section 05: ten FAQs; the Google Ads vs SEO comparison belongs with Q10 and links to /services/seo. NOT rendered yet.
  faq: [
  {
    "q": "What are Google Ads?",
    "a": "Google Ads is Google's online advertising platform that allows businesses to promote products and services across Google Search, YouTube, Display placements, Shopping and other eligible advertising channels."
  },
  {
    "q": "How much does Google Ads management cost?",
    "a": "The cost depends on your campaign requirements, advertising objectives, industry and campaign complexity. Your advertising budget is separate from the agency's management fees. Contact us for a customized proposal."
  },
  {
    "q": "How much should I spend on Google Ads?",
    "a": "There is no fixed budget suitable for every business. Your budget depends on keyword competition, target locations, industry, customer acquisition goals and expected conversion costs. We help plan a suitable starting budget based on your requirements."
  },
  {
    "q": "How quickly can Google Ads generate leads?",
    "a": "Your ads may begin generating visibility and clicks once campaigns are approved and serving. However, actual enquiries and conversions depend on search demand, targeting, competition, budget, ad quality and landing page experience."
  },
  {
    "q": "Do Google Ads guarantee sales or leads?",
    "a": "No advertising platform or agency can guarantee a specific number of sales or leads. Campaign performance depends on several factors, including market demand, competition, pricing, website experience and customer behaviour."
  },
  {
    "q": "What is the difference between Google Ads and PPC?",
    "a": "PPC stands for Pay-Per-Click, an advertising model where advertisers generally pay when someone clicks their advertisement. Google Ads is one of the platforms that offers PPC advertising, along with other bidding and campaign models."
  },
  {
    "q": "Can Google Ads help local businesses?",
    "a": "Yes. Google Ads can help local businesses reach potential customers in selected geographic areas through appropriate location targeting and campaign configurations."
  },
  {
    "q": "Do I need a website to run Google Ads?",
    "a": "A relevant landing page or website is recommended for most campaigns, especially when the objective is to generate enquiries or online sales. Certain campaign formats may support other conversion destinations depending on eligibility and setup."
  },
  {
    "q": "Do you provide Google Ads reports?",
    "a": "Yes. We provide performance updates covering relevant campaign metrics such as impressions, clicks, cost, conversions and other available performance indicators."
  },
  {
    "q": "Can you manage both Google Ads and SEO?",
    "a": "Yes. We provide both Google Ads management and SEO services. Combining paid advertising with organic search optimization can support a more comprehensive digital marketing strategy."
  }
],
  comparison: {
  "title": "Paid Advertising and Organic Search. Two Different Growth Strategies.",
  "lead": "Google Ads and Search Engine Optimization both help businesses become visible on Google, but they work differently.",
  "ads": [
    "Paid advertising placements.",
    "Can provide visibility soon after campaigns become eligible and start serving.",
    "Requires an advertising budget.",
    "Allows campaign-level budget and targeting controls.",
    "Traffic from ads generally stops when campaigns stop running."
  ],
  "seo": [
    "Organic search visibility.",
    "Requires ongoing website optimization.",
    "Does not charge per organic click.",
    "Builds long-term search presence.",
    "Results depend on competition, website quality and optimization efforts."
  ],
  "approach": [
    "We believe Google Ads and SEO work best as complementary digital marketing strategies.",
    "Google Ads can help capture immediate advertising opportunities, while SEO builds your organic search presence over time.",
    "At Hello Pixel Media, we can help you integrate both strategies into a broader digital growth plan."
  ],
  "link": {
    "text": "Search Engine Optimization",
    "href": "/services/seo"
  }
},

  // Section 06: final CTA plus the Mumbai / Bangalore / India information. NOT rendered yet. Contact destinations: reuse the existing ones (/#contact, site.js).
  activation: {
    title: "Ready to Turn Your Advertising Budget Into Business Opportunities?", paragraphs: [
  "Your next customer could be searching for your services on Google right now.",
  "Let's build a strategic Google Ads campaign that puts your business in front of relevant audiences and creates opportunities for measurable growth."
], signoff: "HELLO PIXEL MEDIA – YOUR PARTNER IN DIGITAL GROWTH.",
    ctas: { primary: "Start Your Google Ads Campaign", secondary: "Talk to Our Performance Marketing Team" },
    local: { title: "Looking for a Google Ads Agency in Mumbai or Bangalore?", paragraphs: [
  "Hello Pixel Media helps businesses strengthen their online advertising presence through strategic Google Ads management and performance marketing solutions.",
  "Whether you operate a local business in Mumbai, an emerging brand in Bangalore or a company targeting customers across India, we can develop advertising campaigns based on your market and business objectives."
], listLead: "Our advertising solutions include:", list: [
  "Google Ads management in Mumbai",
  "Google Ads management in Bangalore",
  "PPC advertising services",
  "Google Search advertising",
  "Lead generation campaigns",
  "E-commerce advertising",
  "Performance marketing solutions"
], closing: "Our goal is to help businesses connect with relevant customers, improve advertising efficiency and build a stronger digital presence." },
  },
};
