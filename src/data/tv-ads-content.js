// TV Commercials & Digital Ads page ("The Broadcast Empire"), original copy. No client document was supplied, so every capability below is PROPOSED until the business
// confirms it (see claims.confirm). Sources actually consulted (search results and summaries, not the primary texts, except where stated):
//  - CCPA "Guidelines for Prevention of Misleading Advertisements and Endorsements for Misleading Advertisements, 2022" (issued 9 Jun 2022 under s.18 Consumer Protection
//    Act 2019): scope covers advertisers, agencies and endorsers; claims must be substantiated; disclaimers must not contradict or hide the claim; surrogate advertising;
//    endorsements. Read through law-firm and legal-news summaries, NOT the Gazette notification.
//  - ASCI "Code for Self-Regulation of Advertising Content in India", Chapter I (truthful and honest representation, substantiation on request) and ASCI influencer
//    disclosure guidelines (material connection must be disclosed). Read through ascionline.in search excerpts, NOT the full PDFs.
//  - Google Ads Help video specs (16:9, 9:16, 1:1, 4:5 for Demand Gen; "include 16:9 in every set") and Meta Ads Guide (4:5 feed, 9:16 stories/reels), both via third-party
//    summaries; the official pages were not read. They are cited as examples of platform guidance that changes, never as a specification.
//  - Copyright Act 1957 ss.17, 38A, 38B (read in part in an earlier session from the Copyright Office PDF; performer rights via secondary summaries).
// NOT reviewed: the Cable Television Networks (Regulation) Act 1995 and Rules 1994 advertising code, broadcaster (Doordarshan, private channel) clearance rules, Cinema
// Advertising Association of India or cinema-chain delivery specs, OTT / CTV platform specs, sector rules (food, health, alcohol, finance, real estate RERA), Meta and
// Google ad policy pages. The copy therefore states principles and says requirements depend on the channel, never a rule number or a specification.
// No price, timeline, ownership, rights, ranking, award, client, campaign, partnership, inventory-access, crew, equipment or studio claim is made anywhere.
const HERO_ALT = 'An original illustration of a six-screen advertising installation on a dark platform: a large flagship television at the centre, with a cinema screen, a connected television, an online video screen, a smartphone and a digital billboard around it, all showing one fictional fragrance campaign called AURA. The campaign is an illustrative concept, not client work, and none of the screens is a live placement.';

export const TV_ADS_CONTENT = {
  meta: {
    title: 'TV Commercial & Digital Ad Production in Mumbai & Bangalore | HPM',
    description: 'Hello Pixel Media creates television commercials, digital video ads and multi-platform advertising films for brands in Mumbai and Bangalore.',
    alts: {
      hero: HERO_ALT,
      gateway: 'One large display on an Obsidian Violet platform showing the fictional AURA fragrance campaign. Illustrative artwork.',
    },
  },

  hero: {
    eyebrow: 'TV Commercials & Digital Advertising',
    h1: 'Create Commercials That Command Attention.',
    paragraphs: [
      'Hello Pixel Media develops and produces television commercials and digital video ads for brands in Mumbai, Bangalore and across India. We work from the idea outward: the message, the audience and the story that makes a thirty-second film worth watching.',
      'One commercial rarely lives on one screen. We plan the main film together with the versions it will need for television, online video, cinema, connected TV, social feeds and digital outdoor, so the campaign looks and sounds like itself wherever it appears.',
    ],
    ctas: { primary: 'Let’s Create Your Campaign', secondary: 'Discuss Your Commercial' },
    key: 'Show one advertising format',
    demoNote: 'AURA is a fictional fragrance campaign made as an illustrative concept. It is not client work, and the screens are not live placements or integrations with any broadcaster or platform.',
    screens: [
      { k: 'flagship', label: 'Flagship commercial', ratio: '16:9', note: 'The original film' },
      { k: 'cinema', label: 'Cinema', ratio: '21:9', note: 'Wide, large-screen cut' },
      { k: 'ctv', label: 'Connected TV', ratio: '16:9', note: 'Streaming-screen version' },
      { k: 'video', label: 'Online video', ratio: '16:9', note: 'YouTube-style edit' },
      { k: 'mobile', label: 'Mobile', ratio: '9:16', note: 'Vertical social cut' },
      { k: 'billboard', label: 'Digital billboard', ratio: '3:1', note: 'Short, bold, readable' },
    ],
  },

  /* ---------------- 2: the advertising studio ---------------- */
  house: {
    id: 'advertising-studio',
    eyebrow: 'The Advertising Studio',
    heading: 'Complete Advertising Production Solutions. Built for Every Screen.',
    intro: [
      'A television spot, a six-second online video and a billboard have one thing in common: someone decided what they should say. They differ in almost everything else, from how long they run to how loudly they have to speak. Businesses usually need a mix of them, made to look like one campaign.',
      'We have grouped our proposed advertising work into eight categories. Open any of them to see what it can include. What you need depends on your brief, and we agree the scope with you before production starts. Creative and production are what we describe here. Buying media space or running campaigns is a different service.',
    ],
    items: [
      { no: '01', concept: 'The Flagship Commercial', title: 'Television Commercial Production', media: 'tvc', ratio: 'wide',
        lead: 'The main commercial, written, filmed and finished to carry one clear idea in the time a television break allows.',
        uses: 'Brand launches, product introductions, seasonal campaigns, and any brand that wants a hero film to anchor the rest.',
        deliverables: ['Brand and audience brief', 'Creative concept and commercial script', 'Storyboard and shot list', 'Casting and location planning, where offered', 'Commercial filming with creative direction on set', 'Editing, colour grade and sound mix', 'Titles, supers and agreed disclaimers', 'Delivery preparation for the broadcaster’s stated requirements, where offered'],
        note: 'We prepare films to the delivery requirements a broadcaster states. We do not promise broadcaster approval or a television slot.' },
      { no: '02', concept: 'The Digital Campaign', title: 'Digital Video Ads', media: 'digital', ratio: 'tall',
        lead: 'Video ads built for online viewing: a clear first few seconds, a product made easy to understand, and edits sized for where they will run.',
        uses: 'Product and brand awareness, offer and launch campaigns, remarketing creatives, website and landing-page video.',
        deliverables: ['Hook-led creative concepts', 'Product-focused ad films', 'Brand awareness films', 'Short-form edits in several lengths', 'Captions and on-screen text', 'Call-to-action end frames', 'Variations for creative testing', 'Platform-specific exports'],
        note: 'We make the creative. Running the campaign is a separate service (Google Ads, Meta Ads), and we do not guarantee views, clicks or sales.' },
      { no: '03', concept: 'The Creative Intelligence Studio', title: 'Advertising Concepts & Creative Strategy', media: 'strategy', ratio: 'tall',
        lead: 'The thinking before the camera: who the advertising is for, what it should make them think, and the one idea that carries it.',
        uses: 'New campaigns, rebrands, product launches, and brands whose advertising has stopped saying anything specific.',
        deliverables: ['Brand and product discovery', 'Audience understanding workshop', 'Campaign message and tone', 'Creative concept routes', 'Commercial scripts', 'Visual treatment and references', 'Storyboards', 'Creative guidelines for consistency across formats'],
        note: 'This is creative strategy. Media planning and buying are separate capabilities that we do not describe here as part of this page.' },
      { no: '04', concept: 'The Big Screen Experience', title: 'Cinema Advertising Films', media: 'cinema', ratio: 'wide',
        lead: 'Films composed for a dark room, a very large picture and loud sound, where composition and sound carry more than text.',
        uses: 'Brands that want a large-format version of a commercial, launches and local campaigns where a cinema audience fits.',
        deliverables: ['Cinema-oriented concept and treatment', 'Wide compositions planned for a large screen', 'Sound design for a theatre environment', 'Cinema cut of the commercial', 'Duration versions as the campaign needs', 'Title and legal card preparation', 'Delivery preparation to the distributor’s stated requirements, where offered'],
        note: 'We do not claim cinema-chain or distributor partnerships, screen placements or in-house cinema mastering. These are to be confirmed.' },
      { no: '05', concept: 'The Connected Screen', title: 'OTT & Connected TV Commercials', media: 'ctv', ratio: 'medium',
        lead: 'Commercials for the screens people watch streaming on, made for a lean-back viewer and a picture that holds up on a large television.',
        uses: 'Brands advertising through streaming and connected-TV platforms, and campaigns that extend a television commercial online.',
        deliverables: ['Streaming-oriented concept', 'Connected TV version of the commercial', 'Duration and cut-down versions', 'Sound mixed for living-room viewing', 'End frame and call to action', 'Subtitles, where offered', 'Delivery preparation to the platform’s published requirements'],
        note: 'We do not have direct access to OTT advertising inventory and do not guarantee placement on any named streaming service.' },
      { no: '06', concept: 'The Mobile Attention Studio', title: 'Social Media Advertising Creatives', media: 'social', ratio: 'medium',
        lead: 'Vertical and feed-ready video made for a thumb in motion: a strong opening, a clear product, a finish that tells people what to do.',
        uses: 'Instagram, Facebook, YouTube Shorts and other social placements, product launches, offers and creative testing.',
        deliverables: ['Vertical video ads', 'Feed-format creatives', 'Hook-led short concepts', 'Product-focused short videos', 'Creator-style and brand-style variations', 'Multiple creative variations', 'Captions and text overlays', 'Platform-specific reframing'],
        note: 'This is creative production. Audience targeting and campaign management belong to the Meta Ads service, and we do not promise performance.' },
      { no: '07', concept: 'The Urban Broadcast', title: 'Digital Outdoor Advertising Creatives', media: 'outdoor', ratio: 'wide',
        lead: 'Creative for screens in public places, where people have seconds, distance and a lot to look at, so one idea must read at a glance.',
        uses: 'Digital billboards, transit and mall screens, retail and venue displays, and launches that need a street presence.',
        deliverables: ['Large-format creative concepts', 'Short-duration visual messaging', 'Motion graphics, where offered', 'Compositions planned for legibility at distance', 'Display-specific file preparation', 'Day and night readability checks', 'Versions for different screen shapes'],
        note: 'We do not own outdoor media, buy placements or promise a location. Specifications come from the display owner.' },
      { no: '08', concept: 'The Adaptation Studio', title: 'Campaign Adaptation & Localization', media: 'adapt', ratio: 'tall',
        lead: 'Taking one finished commercial and making the versions it needs: other lengths, other shapes, other languages and the files to deliver them.',
        uses: 'Multi-platform campaigns, regional rollouts, and brands that need a master film to work in many places.',
        deliverables: ['Duration versions of the master', 'Aspect-ratio reframing', 'Platform-specific editing', 'Subtitles and captions', 'Language adaptation, where offered', 'Voice-over coordination, where offered', 'Regional creative variations', 'Technical delivery preparation and file naming'],
        note: 'Language and voice-over work depends on what is agreed and available for the project. Multilingual production is not promised here.' },
    ],
  },

  /* ---------------- 3: the campaign architecture ---------------- */
  craft: {
    id: 'campaign-architecture',
    eyebrow: 'The Campaign Architecture',
    heading: 'One Creative Vision. Multiple Screens. Consistent Brand Impact.',
    intro: 'A campaign works when the same idea is recognisable on every screen. Here is how we plan the formats, why it helps a business, how a commercial is produced and what to settle before it runs.',

    formats: {
      title: 'One Idea, Reframed for Every Screen',
      text: 'The same fictional AURA campaign, composed again for each shape instead of stretched to fit. The product, the colour and the line stay constant. What changes is where the product sits, how much space the words get and what is left out.',
      items: [
        { k: 'wide', ratio: '16:9', name: 'Landscape', use: 'Television, online video, connected TV' },
        { k: 'pano', ratio: '21:9', name: 'Panoramic', use: 'Cinema and wide displays' },
        { k: 'tall', ratio: '9:16', name: 'Vertical', use: 'Stories, Reels, Shorts, mobile' },
        { k: 'portrait', ratio: '4:5', name: 'Portrait', use: 'Social feed' },
        { k: 'square', ratio: '1:1', name: 'Square', use: 'Feed, carousels, small placements' },
        { k: 'board', ratio: '3:1', name: 'Billboard', use: 'Digital outdoor' },
      ],
      note: 'These are representative shapes, not a specification. Real dimensions, safe areas, durations, codecs and audio levels depend on the broadcaster, platform and placement, and platforms change them, so we confirm the current requirements for each campaign before we deliver.',
    },

    benefits: {
      title: 'What a Well-Made Commercial Can Do for a Business',
      text: 'Eight practical reasons businesses invest in advertising creative. They describe what the work is for. They are not promises of results.',
      items: [
        { title: 'Build awareness', text: 'A memorable commercial gives people a reason to recognise your name the next time they see it.' },
        { title: 'Keep the brand consistent', text: 'One idea, one look and one voice across screens makes each appearance reinforce the last.' },
        { title: 'Explain the product', text: 'Moving pictures and sound can show what a product does, and how it feels to own, faster than a page of copy.' },
        { title: 'Earn attention', text: 'A clear opening and a considered story give an ad a chance in a crowded break or feed.' },
        { title: 'Stand apart', text: 'Distinct art direction makes advertising easier to tell from the category around it.' },
        { title: 'Work on many screens', text: 'Planning the versions at the start costs less than reworking a single film later.' },
        { title: 'Stay flexible', text: 'Modular edits let a campaign test messages, swap offers or refresh a season without refilming.' },
        { title: 'Reuse brand assets', text: 'Footage, graphics and sound can serve later campaigns, where the rights you hold allow it.' },
      ],
      note: 'We do not guarantee reach, conversions, sales or return on advertising spend. These depend on the offer, the media plan, the market and many other things.',
    },

    process: {
      title: 'The Campaign Production Process',
      text: 'Eight stages take a commercial from a conversation to delivered files. What you agree in the first two guides every decision after them.',
      stages: [
        { no: '01', title: 'Brand & Campaign Discovery', text: 'We learn the business objective, the product, the audience and where the advertising will run, and write it down as a short brief.' },
        { no: '02', title: 'Creative Strategy', text: 'We define the single message, the tone and what the audience should think or do, and check it against the brief.' },
        { no: '03', title: 'Concept & Script Development', text: 'We develop concept routes, present a treatment and write the script, with claims that you can support and disclaimers that stay legible.' },
        { no: '04', title: 'Storyboarding & Pre-Production', text: 'Storyboards, casting, locations, music and talent permissions, the schedule and the rights paperwork are settled before filming.' },
        { no: '05', title: 'Commercial Production', text: 'We film to the plan, with lighting, camera, performance and sound handled for the finished spot, and creative direction on set.' },
        { no: '06', title: 'Post-Production', text: 'Editing, colour, graphics, sound design and the mix shape the master commercial, which you review with us.' },
        { no: '07', title: 'Campaign Adaptation', text: 'The approved master is reframed and re-edited into the durations and shapes the campaign needs.' },
        { no: '08', title: 'Quality Control & Delivery', text: 'We check picture, sound, text and files against the stated requirements and deliver the versions you agreed.' },
      ],
      note: 'Scope, timelines, review rounds and deliverables depend on the project requirements we agree. Approvals from a broadcaster, distributor or platform are outside our control.',
    },

    rights: {
      title: 'Claims, Rights and Rules',
      text: 'Advertising is regulated, and a lot of what makes a commercial hard to run is decided before filming. We plan for these points from the first brief.',
      items: [
        { title: 'Claims you can support', text: 'Under the ASCI Code and the Consumer Protection Act’s guidelines on misleading advertisements, claims about objective facts need substantiation, and the advertiser and agency may have to produce it.' },
        { title: 'Disclaimers that can be read', text: 'The CCPA guidelines say a disclaimer must not contradict the claim or hide material information. We plan size, placement and voice-over timing for them.' },
        { title: 'Music, talent and footage', text: 'Music, performers, third-party footage, locations and brand marks each need the right permission for the way the commercial will be used. Performers have rights under the Copyright Act, so we plan written releases.' },
        { title: 'Endorsements and disclosure', text: 'Where an endorser has a material connection with the advertiser, that connection should be disclosed, as ASCI’s influencer guidelines require for influencers.' },
        { title: 'Sectors with extra rules', text: 'Some sectors, such as health, finance, food, alcohol-like products and property, have their own restrictions. We ask early and avoid making claims for them without proper review.' },
        { title: 'Channel and platform requirements', text: 'Broadcasters, cinema distributors and platforms each publish their own requirements and approval processes, and we work to what they state for your campaign.' },
      ],
      note: 'This is practical production guidance, not legal advice. We do not certify that an advertisement complies with any law or code, and legal review of claims and contracts should come from your own advisers.',
    },

    industries: {
      title: 'Industries and Use Cases',
      text: 'Advertising production serves different needs in different sectors. These are the kinds of commercials we would expect to make, not a list of past clients.',
      items: [
        { title: 'Luxury & Jewellery', text: 'Slow, tactile films where light and material do the selling, for launches and festive campaigns.' },
        { title: 'Automotive', text: 'Model and showroom films with strong movement and sound, plus short cut-downs for online video.' },
        { title: 'FMCG & Consumer Brands', text: 'Clear, repeatable commercials for everyday products, with versions for television, social and in-store screens.' },
        { title: 'Real Estate', text: 'Project launch films and short digital ads, with care taken over what a claim about a project can truthfully say.' },
        { title: 'Fashion & Lifestyle', text: 'Seasonal lookbook films and vertical ads that show movement, fabric and mood.' },
        { title: 'Healthcare & Wellness', text: 'Calm, respectful brand films, made within the rules that apply to health advertising, which we review with you first.' },
        { title: 'Hospitality & Travel', text: 'Place, atmosphere and service on film for hotels, destinations and experiences.' },
        { title: 'Technology & Electronics', text: 'Product-led commercials and explainer ads that show how a device or service fits into a day.' },
        { title: 'Education & Institutions', text: 'Admission and programme films that show what studying or belonging there is like, truthfully.' },
      ],
    },

    why: {
      title: 'Why Choose Hello Pixel Media',
      text: 'Seven principles guide how we approach advertising. They describe a way of working, not size, awards or results.',
      items: [
        { title: 'Strategy before spectacle', text: 'We decide what the advertising must say and to whom before deciding how it looks.' },
        { title: 'Cinematic craft', text: 'Light, composition, performance and sound get real attention, because they are what an audience feels in thirty seconds.' },
        { title: 'Brand storytelling', text: 'A commercial should sound like the rest of your brand and make sense beside it.' },
        { title: 'Planned for many screens', text: 'We plan the versions at the start, so adaptation is part of the work and not a rescue.' },
        { title: 'A wider marketing view', text: 'Hello Pixel Media also works in social media, search and web, so creative can be planned for where it will be seen.' },
        { title: 'One visual identity', text: 'Typography, colour and tone stay consistent from the master film to the smallest cut.' },
        { title: 'Thoughtful production planning', text: 'Rights, schedules, approvals and delivery are planned before the camera rolls.' },
      ],
      links: [
        null, [['Cinematic Video Production', '/services/video-production']], null, null,
        [['Social Media Marketing', '/services/social-media-marketing'], ['Google Ads', '/services/google-ads'], ['Meta Ads Management', '/services/meta-ads']],
        [['Website Design & Development', '/services/web-development']], null,
      ],
    },

    local: {
      eyebrow: 'Mumbai & Bangalore',
      title: 'TV Commercial Production & Digital Advertising Services in Mumbai and Bangalore',
      paragraphs: [
        'Hello Pixel Media works with businesses in Mumbai and Bangalore, and across India where a campaign calls for it. In two cities where brands compete for attention every day, a commercial built around one clear idea, and prepared for each screen it will use, helps a business be remembered.',
        'Our services stay distinct. Advertising production, on this page, is the creative and the finished films: concept, script, filming, post-production and adaptation. Cinematic Video Production is filmmaking for brand stories. Social Media Marketing runs content and community. Google Ads and Meta Ads plan and manage paid campaigns on those platforms. We can connect them, and we will tell you which one a task belongs to.',
      ],
      links: [['Cinematic Video Production', '/services/video-production'], ['Social Media Marketing', '/services/social-media-marketing'], ['Google Ads', '/services/google-ads'], ['Meta Ads Management', '/services/meta-ads'], ['Website Design & Development', '/services/web-development']],
    },
  },

  /* ---------------- 4: the knowledge hub ---------------- */
  faq: {
    id: 'tv-commercials-digital-ads-faq',
    eyebrow: 'Knowledge hub',
    title: 'TV Commercials & Digital Ads Questions, Answered',
    text: 'Straight answers about commissioning a commercial, what shapes the cost and timeline, and what we do and do not handle.',
    items: [
      { q: 'What is TV commercial production?', a: 'It is the making of a television advertisement: developing the idea, writing the script, planning, filming, editing, finishing sound and picture, and preparing the files a broadcaster asks for. The aim is a short film that gets one message across clearly to a defined audience. It is production, not airtime, which is bought separately.' },
      { q: 'What is the difference between TV commercials and digital ads?', a: 'A television commercial is made for a broadcast break, usually with a fixed length and a lean-back viewer. A digital ad is made for online or social viewing, where it may be skippable, vertical, silent at first and edited in many variants. Many campaigns need both, and the same idea can serve each, edited for the screen it will be seen on.' },
      { q: 'How much does a television commercial cost to produce?', a: 'It depends on the scope, so we do not publish fixed prices. The main factors are the idea and script, the number of days and locations, cast, crew, music, graphics, post-production and how many versions you need. We give a quotation once we understand the brief. Media costs for showing the commercial are separate from the cost of making it.' },
      { q: 'How long does it take to produce an advertising film?', a: 'It depends on the creative and logistical requirements, so we do not promise a standard timeline. Concept and script, casting and location planning, filming, editing, review rounds and approvals all take time. Tell us your launch date and we will say what is realistic for the scope, and where a decision from you or a third party sets the pace.' },
      { q: 'Do you develop advertising concepts and scripts?', a: 'Yes, concept development and scripting are part of the advertising production we describe, to be confirmed for each project. We begin with a brief on your business, audience and objective, then present concept routes and a script for your response. If you already have a script or concept, we can work from that instead.' },
      { q: 'Do you manage the complete commercial production process?', a: 'We plan to manage the production from brief to delivery: concept, script, storyboard, casting and locations where offered, filming, editing, sound and delivery. Which parts we run and which a partner supplies is agreed in the scope for each project, and we say so plainly.' },
      { q: 'What is the ideal duration for an advertising commercial?', a: 'There is no single ideal. It depends on the campaign objective, the platform and the placement, and on how much the audience needs to see. Television spots, online videos, cinema films and social ads each have their own common lengths and platform rules. We usually plan a master film with shorter versions, then check each platform’s current guidance.' },
      { q: 'Can you prepare commercials for television broadcast?', a: 'We can prepare a commercial for delivery to a broadcaster’s stated technical requirements, where that is part of the agreed scope. Those requirements vary by broadcaster and change over time, so we ask for the current specification and clearance process before we finish. We cannot guarantee that a broadcaster will approve a commercial or give it airtime.' },
      { q: 'Do you create advertisements for OTT and connected TV?', a: 'Yes, we describe OTT and connected-TV commercials as one of our proposed services. We make the creative and prepare it to the platform’s published requirements for the version you plan to run. We do not have direct access to streaming advertising inventory, and we do not guarantee placement on any named service.' },
      { q: 'Can you produce YouTube and social media video ads?', a: 'Yes. We make video ads in the shapes these platforms use, such as landscape, vertical and square, with a strong opening and captions. Platforms publish their own recommendations, which change, so we check them for each campaign. We produce the creative. Setting up and running the campaign is a separate service, which we offer under Google Ads and Meta Ads.' },
      { q: 'Do you produce cinema advertising films?', a: 'Cinema films are one of the proposed formats, composed for a large screen and a theatre sound environment. Cinema delivery requirements are set by the distributor or exhibitor, and we have not confirmed in-house cinema mastering or any cinema-chain partnership. Ask us about your plan and we will say clearly what we can and cannot deliver.' },
      { q: 'Can one commercial be adapted for multiple platforms?', a: 'Yes, and it is usually the sensible way to work. A master film can be re-edited into shorter durations and reframed for landscape, vertical, square and wide screens. We plan the versions at the start so filming covers them, and each is composed again rather than simply stretched.' },
      { q: 'Can you produce advertisements in multiple languages?', a: 'Language adaptation, subtitles and voice-over coordination are part of the adaptation service where offered, and they depend on the languages and talent agreed for the project. We do not claim multilingual production for every language. Tell us the languages you need and we will confirm what we can deliver.' },
      { q: 'Do you handle advertising placement and media buying?', a: 'No. Commercial production is separate from media planning and buying. We create and prepare the advertising. For paid campaigns on Google and Meta, Hello Pixel Media offers separate advertising management services, and we do not claim to secure television, cinema, OTT or outdoor inventory.' },
      { q: 'Do you produce TV commercials in Mumbai and Bangalore?', a: 'Yes, Hello Pixel Media works with businesses in Mumbai and Bangalore, and across India depending on the project. Tell us where you are filming and where the commercial will run, and we will explain how we would approach it. Usage rights, music, talent and approvals are agreed in writing for each project.' },
    ],
  },

  /* ---------------- 5: the broadcast gateway ---------------- */
  gateway: {
    id: 'broadcast-gateway',
    eyebrow: 'Start a campaign',
    title: 'Your Brand Deserves More Than Just Screen Time.',
    signoff: 'Your Brand. Your Message. Every Screen.',
    paragraphs: [
      'Tell us what you are advertising, who needs to hear it and where it will run. We will talk through the idea, the formats it needs and what we think it will take.',
      'We work with businesses in Mumbai, Bangalore and across India.',
    ],
    ctas: { primary: 'Let’s Create Your Campaign', secondary: 'Talk to Our Creative Team' },
  },

  claims: {
    confirm: [
      'Whether HPM produces commercials in-house, with partner crews, or both, and the roles and crew available (director, DOP, producers, editors, sound).',
      'Each of the eight advertising categories and every deliverable listed under them.',
      'Camera, lens, lighting, sound and post-production equipment and software. The page states none and says choice is project-dependent.',
      'Studio or production-facility access. The page claims none.',
      'Broadcast-ready delivery: which broadcaster specifications, file formats and QC HPM can actually prepare, and whether HPM can arrange clearances. The page promises no approval or airtime.',
      'Cinema advertising: mastering capability, distributor or exhibitor relationships and screen placements. None are claimed.',
      'OTT and connected-TV delivery preparation. No inventory access or platform partnership is claimed.',
      'Digital outdoor creative and display-specific file preparation. No media ownership or buying is claimed.',
      'Language adaptation, subtitles and voice-over: which languages and talent are available. Multilingual production is not claimed.',
      'Casting, talent coordination, location scouting, permits and music licensing methods.',
      'The eight-stage process as HPM’s real workflow, and the seven “why HPM” principles.',
      'That HPM does not buy media and that media planning and buying are separate (the page says so), and any relationship with media-buying partners.',
      'Mumbai, Bangalore and wider India production availability.',
      'That “Let’s Create Your Campaign”, “Discuss Your Commercial” and “Talk to Our Creative Team” are all a plain conversation (they link to the existing contact hub); no free consultation or proposal is promised.',
      'Replacement of the fictional AURA campaign art with approved HPM commercial stills or footage, and the right to publish them.',
    ],
    unverified: [
      'Regulation: the CCPA 2022 guidelines, the ASCI Code and ASCI influencer guidelines were read through search summaries and excerpts, not the Gazette notification or the full PDFs. The copy states principles and says rules and approvals depend on the channel, sector and campaign. It gives no clause numbers.',
      'Not reviewed: the Cable Television Networks Act 1995 and Rules 1994 advertising code, broadcaster clearance rules, cinema distributor and exhibitor requirements, OTT and CTV platform specifications, sector-specific rules (health, food, finance, property, alcohol-like products) and the Google and Meta ad policy pages. Nothing in the copy depends on them beyond saying they exist and differ.',
      'Platform formats: the 16:9, 9:16, 1:1 and 4:5 shapes in the format illustration match third-party summaries of Google and Meta guidance, not the official pages. They are shown as representative shapes, with no durations, codecs or file sizes.',
      'Copyright: performer rights (Copyright Act 1957 ss. 38A and 38B) and first-ownership of commissioned films (s. 17) were read in part earlier or via secondary summaries. The page gives no legal conclusion and recommends the client’s own legal review.',
      'No keyword volume or difficulty data was available, so keywords were chosen by search-intent reasoning. Primary: TV commercial production, TV advertisement production, digital ad production, advertising film production; local: the same with Mumbai and Bangalore; secondary: YouTube ad production, OTT advertising production, cinema advertising films, digital billboard creatives.',
      'The AURA campaign, its bottle, brand name and artwork are original fictional illustrations. No third-party brand or photograph is used. All six screens show illustrative concept art, not footage.',
    ],
  },
};
