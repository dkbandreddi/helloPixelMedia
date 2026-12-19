// Cinematic Video Production page, original copy ("The Cinematic Atelier"). No client document was supplied, so every capability below is PROPOSED until the
// business confirms it (see claims.confirm). Sources actually consulted: Ministry of Civil Aviation backgrounder "Drone Rules, 2021" (PIB, 28 Jan 2022: weight classes,
// airspace map and zones, remote-pilot requirement as it then stood), YouTube Help "Recommended upload encoding settings" (answer 1722171) and "Using copyrighted content
// in your videos" (answer 2797466). No price, timeline, ownership, rights, ranking, award, client, crew-size, equipment or years-of-experience claim is made anywhere.
const HERO_ALT = 'An original illustration of an Obsidian Violet cinema camera with its lens separated into precision optical elements along one axis, and three concept images: a product, a building and a person. The camera is not a real model, and the images are stock photographs, not client work.';

export const CINEMA_CONTENT = {
  meta: {
    title: 'Cinematic Video Production Company in Mumbai & Bangalore | HPM',
    description: 'Hello Pixel Media offers cinematic video production for brands in Mumbai and Bangalore. Explore brand films, cinematography and post-production services.',
    alts: { hero: HERO_ALT, gateway: 'A dimensional lens aperture in Obsidian Violet and champagne, opening on a single concept image. Illustrative artwork.' },
  },

  hero: {
    eyebrow: 'Cinematic Video Production',
    h1: 'We Don’t Just Capture Moments. We Craft Cinematic Experiences.',
    paragraphs: [
      'Hello Pixel Media plans, films and finishes cinematic video for brands and businesses, from the first creative conversation to the final master. Every frame is composed to serve one idea: what you want an audience to understand, feel and remember about your brand.',
      'That takes more than a good camera. It takes a clear story, deliberate cinematography, careful sound and a patient edit, held together by creative direction that keeps the film honest to your brand.',
      'If you are looking for professional video production in Mumbai or Bangalore, we would like to hear what you want to say.',
    ],
    ctas: { primary: 'Let’s Create Your Film', secondary: 'Discuss Your Production' },
    explore: { on: 'Explore the Lens', off: 'Reassemble the Lens' },
    demoNote: 'The camera is an original conceptual design, not a real camera model. The three frames are licensed stock photographs used as concept images, not footage or client work.',
    labels: ['Front element', 'Glass group', 'Aperture', 'Rear group', 'Sensor'],
  },

  /* ---------------- 2: the production house ---------------- */
  house: {
    id: 'production-house',
    eyebrow: 'The Production House',
    heading: 'Complete Cinematic Video Production. From Concept to Final Frame.',
    intro: [
      'Businesses ask for film for very different reasons: to explain who they are, launch a product, show a space, record an event or tell a founder’s story. Each one needs a different eye, a different crew shape and a different finish.',
      'We have organised our work into eight production categories. Open any of them to see what it can include. Which parts you need depends on your brief, and we agree the scope with you before anything is filmed.',
    ],
    items: [
      { no: '01', concept: 'The Brand Story', title: 'Cinematic Brand Films', media: 'brand', ratio: 'wide',
        lead: 'A film that says who you are and why it matters, told with the pacing, light and sound of cinema rather than the rhythm of an advert.',
        uses: 'Brand launches, rebrands, “about us” films, website and campaign anchors.',
        deliverables: ['Discovery session on audience, tone and purpose', 'Creative treatment and narrative outline', 'Script or interview structure', 'Visual references and shot planning', 'Cinematography and on-set creative direction', 'Edit shaped around the story', 'Colour grade and sound mix', 'Master film plus agreed cut-downs'],
        note: 'A brand film is a communication tool. We do not promise reach, views or sales from it.' },
      { no: '02', concept: 'The Product Atelier', title: 'Product & Commercial Films', media: 'product', ratio: 'tall',
        lead: 'Product cinematography that shows how something is made, how it feels and how it fits a life, lit with care down to the reflection in a surface.',
        uses: 'Product launches, e-commerce and retail, packaging stories, lifestyle product films.',
        deliverables: ['Product and brand brief', 'Shot list and lighting plan', 'Controlled studio or on-location set-up', 'Macro and detail cinematography where the product suits it', 'Product demonstration sequences', 'Lifestyle and in-use scenes', 'Motion graphics for features and callouts, where offered', 'Hero film and short product cut-downs'],
        note: 'This is film production. Planning and running advertising campaigns is a separate service, TV & Digital Ads.' },
      { no: '03', concept: 'The Corporate Narrative', title: 'Corporate Video Production', media: 'corporate', ratio: 'tall',
        lead: 'Clear, well-made films for how a company introduces itself, informs its people and speaks with its customers.',
        uses: 'Company introductions, leadership messages, culture films, investor and partner presentations, internal communication.',
        deliverables: ['Message and audience workshop', 'Company introduction film', 'Leadership and expert interviews', 'Workplace and team storytelling', 'Presentation and explainer films', 'Training or internal communication videos, where offered', 'Captions and subtitles', 'Versions for web, events and internal channels'],
        note: 'Interviews are lit and recorded for natural, confident delivery. We do not script people into saying things they would not say.' },
      { no: '04', concept: 'The Architecture of Space', title: 'Real Estate & Architectural Films', media: 'space', ratio: 'wide',
        lead: 'Spaces filmed so you feel their scale, light and flow, whether a home, a hotel, an office or a project still being built.',
        uses: 'Property launches, developers and architects, hospitality and design studios, project showcases.',
        deliverables: ['Site visit and light study', 'Shot planning around time of day', 'Interior and exterior cinematography', 'Smooth, stabilised camera movement', 'Walkthrough films', 'Lifestyle-led property presentations', 'Aerial establishing shots, where permitted', 'Project showcase and short social cuts'],
        note: 'Any aerial shot depends on the rules and permissions described under Aerial & Drone Cinematography.' },
      { no: '05', concept: 'The Human Story', title: 'Documentary & Storytelling Films', media: 'documentary', ratio: 'medium',
        lead: 'Interview-led films that give real people room to speak, shaped into a story an audience can follow and believe.',
        uses: 'Founder stories, community and impact films, craft and heritage stories, behind-the-scenes films.',
        deliverables: ['Research and narrative development', 'Interview planning and question design', 'Interview lighting and sound set-up', 'Observational and behind-the-scenes filming', 'Archive and still-image integration, where rights are in place', 'Story edit and assembly', 'Music and sound design', 'Feature cut and shorter versions'],
        note: 'Documentary work needs consent and trust. Participants are told how their words and images will be used.' },
      { no: '06', concept: 'The Experience Theatre', title: 'Event & Experience Films', media: 'event', ratio: 'medium',
        lead: 'Coverage and highlight films that keep the energy of a day while giving it the structure of a story.',
        uses: 'Conferences, product launches, brand activations, exhibitions, corporate events.',
        deliverables: ['Event brief and running-order review', 'Coverage plan and camera positions', 'Multi-angle filming where the event suits it', 'Speaker, audience and atmosphere coverage', 'Highlight film', 'Short recap cut for social channels', 'Sound capture and clean-up', 'Fast-turnaround options, subject to scope'],
        note: 'We confirm which event types and formats we cover before agreeing a scope.' },
      { no: '07', concept: 'Beyond the Horizon', title: 'Aerial & Drone Cinematography', media: 'aerial', ratio: 'wide',
        lead: 'Aerial perspective for the shots that earn it: a property seen in its setting, a landscape, a venue, a route.',
        uses: 'Property and architecture, hospitality, landscape and location films, large venues.',
        deliverables: ['Aerial feasibility and location review', 'Check of airspace zones and permission needs', 'Flight and shot planning', 'Qualified operator, as required by the rules', 'Aerial establishing and tracking shots', 'Integration with ground footage', 'Colour matching to the rest of the film', 'Alternative plans where flying is not possible'],
        note: 'Drone flying in India is regulated. It depends on the Drone Rules, 2021 (as amended), the airspace zone, any permission needed, registration, the remote pilot’s certification and the conditions on the day. We do not promise a flight until it is confirmed lawful and safe.' },
      { no: '08', concept: 'The Finishing Studio', title: 'Post-Production & Colour Grading', media: 'grade', ratio: 'tall',
        lead: 'Where footage becomes a film: structure, rhythm, colour and sound, finished and delivered for the places it will be seen.',
        uses: 'Films we have shot, and footage you already have that needs a proper edit and finish.',
        deliverables: ['Footage review and organisation', 'Narrative assembly and editing', 'Colour correction and matching', 'Creative colour grade', 'Dialogue clean-up and sound design', 'Licensed music selection and mixing', 'Motion graphics and titles, where offered', 'Captions, subtitles and platform-specific mastering'],
        note: 'We confirm the software and delivery specifications for your project before we begin.' },
    ],
  },

  /* ---------------- 3: the art of filmmaking ---------------- */
  craft: {
    id: 'art-of-filmmaking',
    eyebrow: 'The Art of Filmmaking',
    heading: 'Great Films Are Engineered Through Creativity, Precision and Craft.',
    intro: 'A film that looks effortless has usually been planned with care. This is how we think about the work, what a production can include, and how it moves from first idea to finished film.',

    benefits: {
      title: 'What a Well-Made Film Can Do for a Business',
      text: 'Film cannot guarantee results, and we will not claim it does. Here is where it can genuinely help.',
      items: [
        { title: 'Tell your story in full', text: 'Motion, sound and time let you explain what a page of text cannot: why you exist, how you work and what it feels like to deal with you.' },
        { title: 'Hold attention for longer', text: 'Considered pacing, framing and sound give people a reason to keep watching, which a flat recording rarely does.' },
        { title: 'Look like no one else', text: 'A distinct visual language, in your colours, light and rhythm, makes a brand easier to recognise.' },
        { title: 'Make a product easy to understand', text: 'Showing something working, close up and in context, answers questions before a customer has to ask them.' },
        { title: 'Build credibility', text: 'Quality of craft signals quality of business. People trust what looks cared for.' },
        { title: 'Connect emotionally', text: 'Faces, voices, places and music carry feeling. That is hard to do in a list of features.' },
        { title: 'Work across platforms', text: 'One shoot can be edited into a main film, shorter cuts, vertical versions and stills, planned from the start.' },
        { title: 'Create a lasting brand asset', text: 'Well-made footage stays useful long after a campaign ends, on your website, in sales conversations and at events.' },
      ],
    },

    capabilities: {
      title: 'Production Capabilities',
      text: 'A production is built from seven disciplines. Which of them a project needs depends on the film.',
      groups: [
        { k: 'Creative direction', items: ['Concept development', 'Creative treatments', 'Visual references', 'Story development'] },
        { k: 'Pre-production', items: ['Scripting', 'Storyboarding', 'Location planning', 'Talent coordination, where offered', 'Production scheduling'] },
        { k: 'Cinematography', items: ['Composition', 'Camera movement', 'Lens selection', 'Lighting', 'Visual continuity'] },
        { k: 'Production', items: ['Filming', 'Production coordination', 'On-set creative direction', 'Audio capture where appropriate'] },
        { k: 'Post-production', items: ['Editing', 'Colour correction', 'Colour grading', 'Motion graphics, where offered'] },
        { k: 'Sound', items: ['Dialogue refinement', 'Sound design', 'Appropriately licensed music', 'Voice-over coordination, where offered'] },
        { k: 'Finishing', items: ['Captions and subtitles', 'Platform formatting', 'Mastering', 'Delivery'] },
      ],
      note: 'Cameras, lenses, lights and editing software are chosen to suit each production. Professional cinema-camera systems and tools such as DaVinci Resolve, Adobe Premiere Pro and After Effects are options we may use or recommend, not a list of what we own.',
    },

    process: {
      title: 'The Production Process',
      text: 'Eight stages take a film from a conversation to a finished master. The creative goal agreed in the first stage guides every decision after it.',
      stages: [
        { no: '01', title: 'Creative Discovery', text: 'We learn about your business, your audience and what the film has to do. The result is a short brief that everything else is checked against.' },
        { no: '02', title: 'Concept & Story Development', text: 'We develop the idea, tone and structure, and present a treatment or outline with visual references for your response.' },
        { no: '03', title: 'Pre-Production', text: 'Script or interview plan, storyboards or shot list, locations, talent, schedule and permissions are prepared before the camera is switched on.' },
        { no: '04', title: 'Cinematography & Production', text: 'We film to the plan, with lighting, framing, movement and sound handled for the story, and creative direction on set.' },
        { no: '05', title: 'Editing & Visual Storytelling', text: 'Footage is assembled into a story, with attention to rhythm, performance and what the film can lose.' },
        { no: '06', title: 'Colour Grading & Sound Design', text: 'Colour is matched and graded to a deliberate look. Dialogue, effects and licensed music are mixed to support the picture.' },
        { no: '07', title: 'Review & Refinement', text: 'You review the cut and give feedback. We refine it with you within the review rounds agreed in the scope.' },
        { no: '08', title: 'Mastering & Delivery', text: 'The approved film is mastered and exported in the formats and versions you need, with captions where required.' },
      ],
      note: 'Deliverables, review rounds, timelines and production requirements depend on the scope agreed for each project.',
    },

    industries: {
      title: 'Industries and Use Cases',
      text: 'Cinematic production serves different needs in different sectors. These are the kinds of film we would expect to make, not a list of past clients.',
      items: [
        { title: 'Luxury & Lifestyle Brands', text: 'Slow, tactile films that show materials, craft and atmosphere for brand launches and campaigns.' },
        { title: 'E-commerce & Retail', text: 'Product films and short cut-downs for product pages, launches and seasonal collections.' },
        { title: 'Real Estate & Architecture', text: 'Walkthroughs, project showcase films and architectural cinematography for developers and studios.' },
        { title: 'Healthcare & Wellness', text: 'Calm, respectful films about people, practice and care, made with consent and attention to privacy.' },
        { title: 'Restaurants & Hospitality', text: 'Atmosphere, food and service on film for venues, hotels and experiences.' },
        { title: 'Fashion & Jewellery', text: 'Lookbook-style films where light, movement and detail do the selling.' },
        { title: 'Corporate & Professional Services', text: 'Company introductions, leadership interviews and presentation films for firms whose product is expertise.' },
        { title: 'Education & Institutions', text: 'Campus, programme and community films that show what studying or belonging there is like.' },
        { title: 'Startups & Emerging Brands', text: 'A first film that explains the idea and the people, sized to a realistic scope.' },
      ],
    },

    why: {
      title: 'Why Choose Hello Pixel Media',
      text: 'Seven principles guide how we work. They are commitments to a way of working, not claims about size or awards.',
      items: [
        { title: 'Story first', text: 'We decide what the film is for before we decide how it looks.' },
        { title: 'Planned around your business', text: 'Production planning starts from your audience, channels and budget, not from a template.' },
        { title: 'Craft in the detail', text: 'Composition, light, movement and sound get real attention, because they are what people feel.' },
        { title: 'Creative and marketing under one roof', text: 'Hello Pixel Media also works in social media, advertising and web, so a film can be planned for where it will actually be used.' },
        { title: 'Consistent brand storytelling', text: 'Your film should look and sound like the rest of your brand, and sit comfortably beside it.' },
        { title: 'Thoughtful finishing', text: 'Editing, grade and sound are treated as part of the creative work, not a last step.' },
        { title: 'Delivery that fits the platform', text: 'We prepare versions for the places the film will be seen and the formats those places ask for.' },
      ],
      links: [
        null, null, null,
        [['Social Media Marketing', '/services/social-media-marketing'], ['Website Design & Development', '/services/web-development']],
        [['Meta Ads Management', '/services/meta-ads']], null,
        [['TV & Digital Ads', '/services/tv-commercials-digital-ads'], ['Google Business Profile Management', '/services/google-business-profile-management']],
      ],
    },

    local: {
      eyebrow: 'Mumbai & Bangalore',
      title: 'Cinematic Video Production Company in Mumbai & Bangalore',
      paragraphs: [
        'Hello Pixel Media works with businesses in Mumbai and Bangalore, and across India where a project calls for it. In two cities where brands compete for attention every day, a film made with care can help a business say clearly what it stands for.',
        'We keep the roles of our services separate. Cinematic Video Production is the making of the film: story, cinematography, sound, edit and grade. Social Media Marketing plans and runs the channels where a film can live. TV & Digital Ads plans campaigns and advertising formats. We can connect them when a project needs it, and we will tell you where one ends and the next begins.',
      ],
      links: [['Social Media Marketing', '/services/social-media-marketing'], ['TV & Digital Ads', '/services/tv-commercials-digital-ads'], ['Website Design & Development', '/services/web-development'], ['Meta Ads Management', '/services/meta-ads'], ['Google Business Profile Management', '/services/google-business-profile-management']],
    },
  },

  /* ---------------- 4: the knowledge hub ---------------- */
  faq: {
    id: 'cinematic-video-production-faq',
    eyebrow: 'Knowledge hub',
    title: 'Cinematic Video Production Questions, Answered',
    text: 'Straight answers about commissioning a film, what it costs, what is involved and what you will own at the end.',
    items: [
      { q: 'What is cinematic video production?', a: 'It is the making of video with the craft of film: a clear story, deliberate camera work, controlled lighting, designed sound, and an edit and colour grade that give the film a consistent look. The goal is the same as any business video, to communicate something, but the care taken over each frame is closer to filmmaking than to simple recording.' },
      { q: 'What makes a video cinematic?', a: 'No single thing does. It is the combination of a story with a point of view, composition and lens choices made on purpose, light shaped rather than just available, camera movement that serves the scene, sound that is designed, and colour that is graded to a look. A big camera on its own does not make a film cinematic.' },
      { q: 'How much does professional video production cost?', a: 'It depends on the scope, so we do not publish fixed prices. The main factors are the length and complexity of the film, the number of shoot days and locations, crew size, talent, permits, any aerial work, the amount of post-production, music licensing and the formats you need. Tell us what you want to make and we will outline a scope and a cost against it.' },
      { q: 'How long does it take to produce a cinematic film?', a: 'It varies with the creative and logistical requirements of the project. A short product film is a very different undertaking from a documentary with several interviews. Time is needed for planning, filming, editing, grading, sound and your reviews, and we agree a schedule with you once the scope is clear rather than promising one in advance.' },
      { q: 'What is a cinematic brand film?', a: 'A brand film tells the story of a business, a product or an idea rather than selling a single offer. It usually runs longer than an advert, sets a tone and shows what the brand values, and it can live on your website, at events and across channels. Because it is shaped by a clear narrative, it is often the film the rest of your video content is built around.' },
      { q: 'Do you provide concept development and scripting?', a: 'Yes, as part of a production, developing the concept, a creative treatment and either a script or an interview structure, depending on the kind of film. If you already have a script or a finished concept, we can work from that instead.' },
      { q: 'Do you manage the entire video production process?', a: 'We can. That covers the creative idea, pre-production, filming, editing, colour, sound and delivery under one plan. If you only need part of that, such as editing and grading footage you already have, we can scope it that way.' },
      { q: 'What cameras and equipment are used for production?', a: 'Equipment is chosen for each production. A restrained interview, a product on a tabletop and a moving shot through a building each call for different cameras, lenses and lighting. We agree the approach with you in pre-production, and it is guided by what the film needs rather than by a fixed equipment list.' },
      { q: 'Can you arrange filming locations and talent?', a: 'Location planning and talent coordination are part of pre-production where a project requires them. Locations may need permission from owners or authorities, and anyone appearing on camera should agree to how their image will be used. We plan for this early, and we are clear about what is included in the scope.' },
      { q: 'Do you offer drone cinematography?', a: 'Aerial footage can add real value to property, landscape and venue films, but flying a drone in India is regulated. Under the Drone Rules, 2021 (as amended), drones are grouped by weight, airspace is divided into green, yellow and red zones on an official airspace map, some areas need permission, and commercial flying generally needs a registered drone and a certified remote pilot. Those requirements and the portals that handle them have changed since 2021, so we check the current rules for each location. Aerial shots are only planned where they can be done lawfully and safely, and we confirm that before promising any aerial footage.' },
      { q: 'Do you provide video editing and colour grading?', a: 'Yes. Editing shapes the story, colour correction makes shots match and the colour grade gives the film its look. We can finish films we have shot, and we can also edit and grade footage you already have, subject to its quality and a review of the material.' },
      { q: 'Do you provide music and sound design?', a: 'Sound is part of the craft, covering dialogue clean-up, sound design and the mix. Music must be properly licensed for how the film will be used. Giving credit or finding a track online does not replace a licence, and platforms can still flag a video even when music appears to be cleared, so we keep a clear record of where every track and asset comes from.' },
      { q: 'Can films be delivered in multiple platform formats?', a: 'Yes, formats depend on where the film will be shown. Platforms publish their own recommendations, for example YouTube recommends the MP4 format, H.264 video, AAC audio and BT.709 colour for standard dynamic range uploads. We plan versions, aspect ratios and cut lengths for your channels at the start, so they are shot and framed to work.' },
      { q: 'Who owns the final film and raw footage?', a: 'That is set out in the agreement for each project, so we settle it in writing before filming. Under India’s Copyright Act, 1957 (section 17), a cinematograph film made for valuable consideration at someone’s instance is first owned by that person unless an agreement says otherwise, which is exactly why a clear agreement matters. It should also cover raw footage, how the film may be used, and the rights attached to third-party material such as music and archive footage. This is general information, not legal advice.' },
      { q: 'Do you provide video production services in Mumbai and Bangalore?', a: 'Yes, Hello Pixel Media works with businesses in Mumbai and Bangalore, and across India depending on the project. Tell us where you are filming and what you want to make, and we will confirm how we would approach it.' },
    ],
  },

  /* ---------------- 5: the final frame ---------------- */
  gateway: {
    id: 'final-frame',
    eyebrow: 'Start a project',
    title: 'Every Great Film Begins With a Conversation.',
    signoff: 'Your Vision. Our Craft. Every Frame.',
    paragraphs: [
      'Tell us what you want to say and who needs to hear it. We will talk through the idea, how it could be filmed, and what we think it will take.',
      'We work with businesses in Mumbai, Bangalore and across India.',
    ],
    ctas: { primary: 'Let’s Create Your Film', secondary: 'Discuss Your Production' },
  },

  claims: {
    confirm: [
      'Whether HPM produces cinematic video in-house, with partner crews, or both, and the roles and crew available.',
      'Camera, lens, lighting and audio equipment, owned or hired. The page states none, and says choice is project-dependent.',
      'Each of the eight production categories, and every deliverable listed under them.',
      'Aerial and drone work: who operates, whether HPM or a partner holds registration, operator certification and insurance, and where HPM will fly. The page makes no ownership or certification claim.',
      'Scripting, storyboarding, treatment writing and voice-over coordination.',
      'Talent casting, location scouting and permit handling.',
      'Colour grading, sound design, motion graphics, captions, and the editing and grading software used (DaVinci Resolve, Adobe Premiere Pro and After Effects are named only as possible options).',
      'The music-licensing method (library accounts, commissioned music, client-supplied rights).',
      'Review rounds, turnaround expectations, delivery formats, raw-footage policy and ownership terms. The page promises none of them.',
      'The eight-stage process as HPM’s real workflow, and the seven “why HPM” principles.',
      'Event types supported, and Mumbai, Bangalore and wider India production availability.',
      'That “Let’s Create Your Film” and “Discuss Your Production” are both a plain conversation (they link to the existing contact hub); no free consultation or proposal is promised.',
      'Replacement of every concept stock photograph with approved HPM film stills, and the rights to publish them.',
    ],
    unverified: [
      'Drone rules: read in full from the Ministry of Civil Aviation backgrounder (PIB, Jan 2022). Later changes come from search summaries of official and secondary sources, not from the Gazette or DGCA pages: the Drone (Amendment) Rules 2022 replaced the remote pilot licence with a Remote Pilot Certificate; a DGCA public notice (3 Jul 2025) moved registration, UIN and certificate services from Digital Sky to the eGCA portal, while airspace map and flight permissions stay on Digital Sky (a PIB backgrounder of 17 Feb 2026 is reported to say the same); a draft Civil Drone (Promotion and Regulation) Bill 2025 was released for consultation. The PIB 2026 page, civilaviation.gov.in and Digital Sky returned 403 or an expired certificate, so none could be read directly. Copy therefore states principles only and says requirements are checked for every location. Verify with DGCA before publishing aerial claims.',
      'Copyright: section 17(b) of the Copyright Act, 1957 (first ownership of a commissioned cinematograph film, absent a contrary agreement) was read in the official Copyright Office PDF. Assignment, licensing, moral-rights and music-licensing provisions were not reviewed, and the FAQ gives no legal advice.',
      'YouTube pages (upload settings, using copyrighted content) cover YouTube only. Other platforms (Instagram, LinkedIn, broadcast) have their own specifications that were not reviewed.',
      'No keyword volume or difficulty data was available; keywords were chosen by search-intent reasoning.',
      'The concept images are licensed Unsplash stock photographs (see public/images/cinema/CREDITS.md); the Unsplash licence carries no model or property releases.',
    ],
  },
};
