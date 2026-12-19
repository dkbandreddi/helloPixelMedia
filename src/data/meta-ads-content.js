// Meta Ads Management page: every word is the client's source document ("META ADS MANAGEMENT SERVICES", sections 1-12), verbatim. Components never hold copy.
// Counts: 8 benefits, 8 services, 74 deliverables, 9 stages,
// 6 + 6 comparison points, 9 industries, 8 differentiators, 13 local references, 12 FAQs.
export const META_ADS_CONTENT = {
  meta: {
    title: 'Meta Ads Agency | Facebook & Instagram Ads Management Services – HPM',
    description: 'Looking for a Meta Ads agency? Hello Pixel Media offers Facebook Ads, Instagram Ads, lead generation, retargeting and performance marketing services in Mumbai and Bangalore.',
    // source image alt suggestions, used only where they describe the artwork they sit on (see docs: alt column in the report)
    alts: {
      hero: 'Facebook and Instagram advertising campaign management',
      precision: 'Meta Ads management services by Hello Pixel Media',
      ecosystem: 'Instagram advertising and Facebook Ads campaign optimization',
      tracking: 'Meta Pixel and conversion tracking services',
      retarget: 'E-commerce and retargeting advertising campaigns',
      local: 'Meta Ads agency in Mumbai and Bangalore',
    },
  },

  /* ---- 1 hero ---- */
  hero: {
    eyebrow: 'META ADS MANAGEMENT / FACEBOOK & INSTAGRAM ADVERTISING',
    h1: 'Turn Your Ad Spend Into Meaningful Business Opportunities With Strategic Meta Ads.',
    paragraphs: [
      'Your potential customers are scrolling through Facebook and Instagram every day. Make sure your business reaches the right people at the right moment.',
      'At Hello Pixel Media, we provide professional Meta Ads management services designed to help businesses generate quality leads, increase brand awareness, drive website traffic and support online sales.',
      'We combine advanced audience targeting, creative advertising, conversion tracking and data-driven campaign optimization to build advertising strategies around your business objectives.',
      'From campaign architecture and ad creative development to retargeting and performance analysis, we help your business make every advertising investment more strategic.',
    ],
    ctas: { primary: 'Get a Free Meta Ads Consultation', secondary: "Let's Scale Your Business" },
  },

  /* ---- 2 the precision advantage: introduction + eight benefits ---- */
  precision: {
    id: 'precision-advantage',
    eyebrow: 'Meta Ads Management Services',
    heading: "Advertising Is Not About Reaching Everyone. It's About Reaching the Right Audience.",
    intro: [
      'In today\'s competitive digital marketplace, simply publishing content on social media is not always enough to reach your ideal customers.',
      'Meta Ads provides businesses with advertising opportunities across platforms such as Facebook, Instagram, Messenger and other eligible placements across Meta\'s advertising ecosystem.',
      'Through Meta Ads Manager, businesses can create targeted advertising campaigns based on marketing objectives, audience signals, geographic locations, placements and campaign performance.',
      'However, successful advertising requires more than selecting an audience and boosting a post. It requires a structured approach involving campaign strategy, audience research, creative testing, conversion tracking and continuous optimization.',
      'At Hello Pixel Media, we provide professional Meta Ads management services focused on business growth and measurable advertising outcomes.',
      'Our team combines performance marketing expertise with creative production capabilities to develop advertisements that capture attention, communicate your brand value and encourage meaningful customer actions.',
      'Whether you\'re a startup, local business, e-commerce company, real estate brand or established enterprise, we create Meta advertising strategies aligned with your marketing goals and budget.',
    ],
    benefitsHeading: 'Your Customers Are Scrolling. Your Business Should Be Showing Up.',
    benefitsIntro: [
      'Facebook and Instagram are important digital discovery platforms where people explore brands, products, services and recommendations.',
      'Strategic Meta advertising can help your business reach relevant audiences and create opportunities for customer acquisition.',
    ],
    benefits: [
      { no: '01', title: 'Generate Quality Leads', text: 'Reach potential customers through lead-generation campaigns designed to encourage enquiries, registrations, consultation requests and other business actions.' },
      { no: '02', title: 'Reach Your Ideal Audience', text: 'Use Meta\'s available audience targeting capabilities, geographic targeting, audience signals and campaign optimization to reach relevant potential customers.' },
      { no: '03', title: 'Increase Brand Awareness', text: 'Introduce your business to new audiences through strategically designed image, video, carousel and other eligible advertising formats.' },
      { no: '04', title: 'Drive Website Traffic', text: 'Direct interested audiences to your website, product pages, service pages and landing pages to encourage further engagement.' },
      { no: '05', title: 'Improve E-commerce Sales', text: 'Promote products, showcase collections and create advertising campaigns that support online shopping and purchase conversions.' },
      { no: '06', title: 'Retarget Interested Audiences', text: 'Reconnect with eligible audiences who have previously interacted with your website, social media profiles, content or advertisements.' },
      { no: '07', title: 'Measure Advertising Performance', text: 'Monitor important campaign metrics such as impressions, reach, clicks, cost per result, conversions and return on ad spend where applicable.' },
      { no: '08', title: 'Scale Your Advertising Strategy', text: 'Use campaign insights, creative testing and performance analysis to identify opportunities for improving advertising efficiency and expanding campaigns.' },
    ],
  },

  /* ---- 3 the advertising ecosystem: eight services, 74 deliverables ---- */
  ecosystem: {
    id: 'advertising-ecosystem',
    eyebrow: 'Our Meta Ads Management Services',
    heading: 'Complete Facebook & Instagram Advertising Solutions Under One Roof.',
    intro: [
      'At Hello Pixel Media, we manage Meta advertising campaigns from strategy development to performance optimization.',
      'Our approach combines creative execution, audience research, campaign management and conversion-focused advertising.',
    ],
    items: [
      { no: '01', art: 'facebook', concept: 'The Discovery Network', title: 'Facebook Ads Management',
        lead: 'Reach relevant audiences through strategic Facebook advertising campaigns designed around your business objectives.', listLead: 'Our Facebook Ads management services include:',
        deliverables: ['Facebook advertising strategy', 'Meta Ads Manager campaign setup', 'Campaign objective selection', 'Audience research and targeting', 'Facebook image and video advertisements', 'Lead generation campaigns', 'Website traffic campaigns', 'Brand awareness campaigns', 'Retargeting campaign setup', 'Budget and performance optimization'],
        ideal: 'Local businesses, real estate companies, healthcare and aesthetic clinics, educational institutes, B2B companies and growing brands.' },
      { no: '02', art: 'instagram', concept: 'The Visual Attention Studio', title: 'Instagram Ads Management',
        lead: 'Instagram offers powerful visual advertising opportunities for businesses looking to increase product discovery, brand awareness and customer engagement.', listLead: 'Our Instagram Ads services include:',
        deliverables: ['Instagram advertising strategy', 'Instagram Reels Ads', 'Instagram Stories Ads', 'Instagram Feed Ads', 'Carousel advertising', 'Product promotion campaigns', 'Instagram lead generation', 'Profile and website traffic campaigns', 'Audience targeting', 'Creative testing and optimization'],
        ideal: 'Jewellery brands, salons, aesthetic clinics, fashion brands, restaurants, lifestyle businesses and e-commerce companies.' },
      { no: '03', art: 'leads', concept: 'The Enquiry Architecture', title: 'Lead Generation Campaigns',
        lead: 'Getting attention is only the first step. Our goal is to create advertising campaigns that encourage potential customers to take meaningful action.', listLead: 'Our lead generation services include:',
        deliverables: ['Instant Form campaign setup', 'Website-based lead generation', 'WhatsApp enquiry campaigns', 'Lead funnel strategy', 'Audience segmentation', 'Lead form optimization', 'Conversion-focused ad creatives', 'Lead quality analysis', 'Campaign performance monitoring'],
        ideal: 'Real estate businesses, clinics, salons, consultants, educational institutes and service-based businesses.' },
      { no: '04', art: 'commerce', concept: 'The Commerce Gallery', title: 'E-commerce & Sales Advertising',
        lead: 'For online businesses, effective advertising requires the right combination of product presentation, audience targeting and conversion-focused campaign strategies.', listLead: 'Our e-commerce Meta Ads services include:',
        deliverables: ['Product advertising campaigns', 'Sales objective campaign setup', 'Catalogue advertising support', 'Product feed coordination', 'Dynamic product advertising where eligible', 'Retargeting campaigns', 'Shopping audience strategies', 'Promotional campaign creatives', 'Website conversion optimization recommendations', 'Return on ad spend monitoring'],
        ideal: 'Jewellery brands, fashion labels, beauty brands, electronics retailers and online stores.' },
      { no: '05', art: 'whatsapp', concept: 'The Conversation Gateway', title: 'WhatsApp Advertising & Enquiry Campaigns',
        lead: 'Make it easier for interested customers to connect directly with your business.', extra: 'We develop campaigns that can direct eligible audiences from Facebook and Instagram advertisements to WhatsApp conversations.', listLead: 'Our services include:',
        deliverables: ['Click-to-WhatsApp campaign setup', 'WhatsApp enquiry strategy', 'Audience targeting', 'Promotional ad creatives', 'Customer enquiry funnel planning', 'WhatsApp Business integration support', 'Campaign performance tracking', 'Conversation-focused optimization'],
        ideal: 'Local businesses, real estate companies, salons, clinics, retailers and service providers.' },
      { no: '06', art: 'retarget', concept: 'The Reconnection Loop', title: 'Meta Retargeting & Remarketing',
        lead: 'Not every potential customer makes a purchase or enquiry during their first interaction with your brand.', extra: 'Retargeting helps businesses reconnect with eligible audiences who have previously shown interest.', listLead: 'Our retargeting services include:',
        deliverables: ['Website visitor audience setup', 'Meta Pixel implementation support', 'Custom Audience configuration', 'Instagram and Facebook engagement audiences', 'Video engagement audiences', 'Customer list audience setup, where permitted', 'Retargeting campaign development', 'Audience exclusion strategies', 'Campaign performance monitoring'],
        ideal: 'E-commerce businesses, product brands, service providers and businesses with existing website or social media traffic.' },
      { no: '07', art: 'signal', concept: 'The Signal Intelligence Layer', title: 'Meta Pixel & Conversion Tracking',
        lead: 'Accurate tracking plays an important role in understanding how advertising campaigns contribute to business objectives.', listLead: 'Our tracking and analytics services include:',
        deliverables: ['Meta Pixel setup support', 'Website event configuration', 'Standard event tracking', 'Conversion tracking', 'Custom conversion configuration', 'Conversions API implementation support', 'Event testing and diagnostics', 'Tracking performance verification', 'Campaign attribution analysis'],
        note: 'Implementation depends on website technology, platform compatibility, consent requirements and available access.',
        ideal: 'E-commerce stores, lead-generation websites, service businesses and brands investing in conversion-focused advertising.' },
      { no: '08', art: 'atelier', concept: 'The Creative Performance Atelier', title: 'Ad Creative Strategy & Development',
        lead: 'A well-structured advertising campaign needs creative assets that communicate the right message to the right audience.', extra: 'Unlike agencies that focus only on campaign settings, we combine performance marketing with creative production.', listLead: 'Our creative services include:',
        deliverables: ['Facebook ad creative designing', 'Instagram ad creative designing', 'Promotional video advertisements', 'UGC-style creative concepts', 'Product-focused advertisements', 'Video editing and motion graphics', 'Advertising copywriting', 'Creative variations for A/B testing', 'Campaign-specific visual direction'],
        ideal: 'Businesses looking to improve advertising communication, creative quality and campaign relevance.' },
    ],
  },

  /* ---- 4 the campaign architecture: nine stages ---- */
  campaign: {
    id: 'campaign-architecture',
    eyebrow: 'Our Meta Ads Management Process',
    heading: 'From Campaign Strategy to Continuous Performance Optimization.',
    text: 'Successful Meta advertising requires a structured process that combines research, creative development, technical configuration and ongoing campaign analysis.',
    stages: [
      { no: '01', title: 'Business & Competitor Research', text: 'We understand your products, services, target customers, competitors, pricing and advertising objectives before developing your campaign strategy.' },
      { no: '02', title: 'Advertising Strategy & Funnel Planning', text: 'We define campaign objectives and plan the customer journey across awareness, consideration, lead generation and conversion stages.' },
      { no: '03', title: 'Audience Research & Targeting', text: 'We identify relevant audience segments using available targeting options, geographic requirements, customer insights and audience signals.' },
      { no: '04', title: 'Campaign Architecture & Setup', text: 'We configure campaigns, ad sets, placements, budgets, bidding strategies and optimization settings through Meta Ads Manager.' },
      { no: '05', title: 'Ad Copy & Creative Development', text: 'We create advertising messages, visual concepts, promotional creatives and video advertisements aligned with your campaign objectives.' },
      { no: '06', title: 'Pixel & Conversion Tracking', text: 'We configure appropriate conversion tracking and verify available tracking events to help measure campaign performance.' },
      { no: '07', title: 'Campaign Launch & Monitoring', text: 'Once campaigns are reviewed and approved, we monitor delivery, audience response, spending and advertising performance.' },
      { no: '08', title: 'A/B Testing & Optimization', text: 'We evaluate creative variations, audience segments, placements and campaign performance to identify optimization opportunities.' },
      { no: '09', title: 'Performance Reporting & Scaling', text: 'We provide campaign performance insights and identify suitable opportunities for budget allocation and campaign expansion.' },
    ],
  },

  /* ---- 5 the performance advantage: Meta vs Google, industries, why HPM, local ---- */
  advantage: {
    id: 'performance-advantage',
    eyebrow: 'Meta Ads vs Google Ads – Which Is Better for Your Business?',
    heading: 'Two Advertising Platforms. Different Customer Acquisition Opportunities.',
    text: 'Meta Ads and Google Ads are both powerful digital advertising platforms, but they connect businesses with potential customers in different ways.',
    meta: { title: 'Meta Ads', points: [
      'Reaches audiences across Facebook, Instagram and other eligible Meta placements.',
      'Helps introduce products and services to relevant audiences.',
      'Uses audience targeting, signals and campaign optimization.',
      'Supports visual storytelling through images, videos, Reels and carousel advertisements.',
      'Suitable for brand awareness, lead generation, product discovery and sales campaigns.',
      'Can reconnect with eligible previous website and social media audiences.',
    ] },
    google: { title: 'Google Ads', points: [
      'Reaches people through Google\'s advertising ecosystem.',
      'Search campaigns can connect businesses with users actively searching for relevant products and services.',
      'Uses keyword targeting and other audience and contextual signals depending on campaign type.',
      'Supports Search, Display, Shopping and YouTube advertising.',
      'Suitable for capturing relevant search demand, product discovery and lead generation.',
      'Offers campaign-level budget and conversion optimization controls.',
    ] },
    approach: { title: 'Our Approach:', paragraphs: [
      'We believe Meta Ads and Google Ads can complement each other within a comprehensive performance marketing strategy.',
      'Meta Ads can help generate demand, introduce your brand and reach relevant audiences, while Google Search Ads can help capture existing search demand.',
      'At Hello Pixel Media, we develop advertising strategies based on your business model, customer journey, industry and marketing objectives.',
    ], googleLink: 'Explore our Google Ads service' },
    industries: {
      eyebrow: 'Industries We Serve', title: 'Meta Advertising Strategies for Different Business Industries.',
      text: 'Every industry has different customer behaviour, purchase decisions and advertising requirements. We create campaign strategies according to your business goals.',
      items: [
        { title: 'Healthcare & Aesthetic Clinics', text: 'Promote eligible services, educational content and consultation opportunities while following applicable healthcare advertising policies and platform restrictions.' },
        { title: 'Real Estate & Property Businesses', text: 'Promote residential and commercial properties, showcase project highlights and generate relevant property enquiries through compliant advertising campaigns.' },
        { title: 'E-commerce & Jewellery Brands', text: 'Promote product collections, showcase designs, advertise offers and support online purchase campaigns.' },
        { title: 'Salons & Beauty Businesses', text: 'Promote salon services, treatment information, special offers and appointment enquiries through Instagram and Facebook advertisements.' },
        { title: 'Restaurants & Cafés', text: 'Showcase menus, food photography, promotional offers and local business campaigns to relevant audiences.' },
        { title: 'Fashion & Lifestyle Brands', text: 'Promote collections, seasonal launches, product advertisements and brand campaigns through visual advertising formats.' },
        { title: 'Education & Training Institutes', text: 'Promote courses, educational programs, admissions and registration opportunities through lead-generation campaigns.' },
        { title: 'B2B & Professional Services', text: 'Build business awareness, promote professional solutions and generate relevant enquiries using suitable Meta advertising strategies.' },
        { title: 'Startups & Growing Businesses', text: 'Introduce new products and services, test audience response and develop structured customer acquisition campaigns.' },
      ],
      // not in the source: a short, accurate illustration note (the tiles are original SVG art, not photographs of clients)
      note: 'Illustrations are decorative artwork, not client campaigns.',
    },
    why: {
      eyebrow: 'Why Choose Hello Pixel Media for Meta Ads Management?', title: 'We Combine Performance Marketing With Creative Intelligence.',
      paragraphs: [
        'At Hello Pixel Media, we understand that successful advertising is not simply about spending more money or increasing the number of clicks.',
        'It requires the right combination of audience research, campaign strategy, compelling creative communication and continuous performance analysis.',
      ],
      items: [
        { title: 'Strategy-Driven Campaign Management', text: 'Every campaign is planned according to your business objectives, target audience, industry and advertising budget.' },
        { title: 'Creative-First Advertising', text: 'We create visually engaging advertisements that communicate your brand message and capture audience attention.' },
        { title: 'Data-Driven Optimization', text: 'We monitor campaign metrics and use performance insights to identify areas for improvement.' },
        { title: 'Audience-Focused Advertising', text: 'We focus on reaching relevant audiences through suitable targeting configurations and campaign optimization.' },
        { title: 'Conversion-Focused Strategy', text: 'We consider the entire customer journey, from the first advertisement to the final enquiry, WhatsApp conversation or website purchase.' },
        { title: 'In-House Creative Production', text: 'Our capabilities include graphic designing, professional photography, videography, scripting, video editing and advertising creative development.' },
        { title: 'Complete Digital Marketing Expertise', text: 'Along with Meta Ads, we provide SEO, Google Ads, social media management, branding and website design and development.' },
        { title: 'Transparent Performance Reporting', text: 'We provide campaign updates and performance insights covering relevant advertising metrics, spending and optimization activities.' },
      ],
      // contextual links added to the differentiator whose copy names the service (copy itself is unchanged)
      links: { 6: [['SEO', '/services/seo'], ['Google Ads', '/services/google-ads'], ['Social Media Marketing', '/services/social-media-marketing'], ['Website Design & Development', '/services/web-development']] },
    },
    local: {
      eyebrow: 'Meta Ads Agency in Mumbai & Bangalore', title: 'Looking for a Professional Meta Ads Agency in Mumbai or Bangalore?',
      paragraphs: [
        'Hello Pixel Media helps businesses grow their digital advertising presence through strategic Facebook Ads management, Instagram Ads management and performance marketing solutions.',
        'Whether you\'re a local business in Mumbai, a growing company in Bangalore or an established brand targeting customers across India, we develop Meta advertising campaigns based on your market and business objectives.',
      ],
      listLead: 'Our services include:',
      list: ['Meta Ads Agency in Mumbai', 'Meta Ads Agency in Bangalore', 'Facebook Ads Management Services', 'Instagram Ads Management Services', 'Facebook Advertising Agency', 'Instagram Advertising Agency', 'Meta Lead Generation Campaigns', 'WhatsApp Advertising Campaigns', 'E-commerce Meta Ads', 'Facebook Retargeting Campaigns', 'Instagram Reels Advertising', 'Meta Pixel & Conversion Tracking', 'Performance Marketing Services'],
      closing: 'Our goal is to help businesses connect with relevant audiences, improve advertising efficiency and create measurable opportunities for digital growth.',
    },
  },

  /* ---- 6 faq ---- */
  faq: {
    id: 'meta-ads-faq', eyebrow: 'FAQ', title: 'Frequently Asked Questions About Meta Ads',
    items: [
      { q: 'What are Meta Ads?', a: 'Meta Ads are paid advertisements managed through Meta Ads Manager. Businesses can use them to promote their products and services across Facebook, Instagram, Messenger and other eligible Meta placements.' },
      { q: 'What is the difference between Facebook Ads and Instagram Ads?', a: 'Facebook Ads and Instagram Ads are both part of Meta\'s advertising ecosystem. Businesses can manage campaigns through Meta Ads Manager and select suitable placements based on their advertising objectives.' },
      { q: 'How much does Meta Ads management cost?', a: 'The cost depends on campaign requirements, advertising objectives, creative production, campaign complexity and management scope. Your advertising budget is separate from the agency\'s management fees. Contact us for a customized proposal.' },
      { q: 'How much should I spend on Meta Ads?', a: 'There is no fixed advertising budget suitable for every business. The required budget depends on your industry, audience size, competition, campaign objectives and expected acquisition costs. We help plan a suitable starting budget based on your requirements.' },
      { q: 'Can Meta Ads generate leads for my business?', a: 'Yes. Meta Ads supports lead-generation campaigns through eligible instant forms, website conversion destinations and messaging campaigns. Actual lead quality depends on targeting, creative messaging, offers and the customer journey.' },
      { q: 'Can Meta Ads help increase online sales?', a: 'Yes. Businesses can use sales-focused campaigns, product catalogues and conversion optimization to support online purchases. Results depend on product demand, pricing, website experience, creative quality and other factors.' },
      { q: 'What is Meta Pixel?', a: 'Meta Pixel is a website tracking tool that helps businesses measure certain website activities and understand advertising performance. It can support conversion measurement and eligible audience creation.' },
      { q: 'What is retargeting in Meta Ads?', a: 'Retargeting involves showing advertisements to eligible audiences who have previously interacted with your website, social media content, advertisements or business. It helps reconnect with people who have already shown interest.' },
      { q: 'How long does it take to see results from Meta Ads?', a: 'Campaigns may start delivering impressions and clicks after approval and launch. However, leads, purchases and campaign performance depend on budget, audience, creative quality, competition and conversion experience.' },
      { q: 'Do Meta Ads guarantee sales or leads?', a: 'No agency can guarantee a specific number of leads or sales. Advertising outcomes depend on market demand, customer behaviour, competition, offer quality, pricing, budget and other factors.' },
      { q: 'Do you provide both Facebook and Instagram Ads management?', a: 'Yes. We manage Facebook and Instagram advertising campaigns through Meta Ads Manager according to your business objectives and suitable advertising placements.' },
      { q: 'Can you manage Meta Ads and Google Ads together?', a: 'Yes. We provide both Meta Ads and Google Ads management services. Combining social media advertising with search advertising can support a more comprehensive customer acquisition strategy.' },
    ],
  },

  /* ---- 7 the conversion gateway ---- */
  gateway: {
    id: 'conversion-gateway', eyebrow: 'Final Call to Action', title: 'Ready to Turn Your Advertising Into Business Opportunities?',
    paragraphs: [
      'Your next customer could be scrolling through Instagram or Facebook right now.',
      'Let\'s build a strategic Meta advertising campaign that combines creative storytelling, audience intelligence and performance optimization to help your business reach the right people.',
    ],
    signoff: 'HELLO PIXEL MEDIA – YOUR PARTNER IN DIGITAL GROWTH.',
    ctas: { primary: 'Start Your Meta Ads Campaign', secondary: 'Talk to Our Performance Marketing Team' },
  },
};
