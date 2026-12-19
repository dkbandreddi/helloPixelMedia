// Mobile App Development page: original copy (no client document was supplied). Written from the site's own positioning (about-content.js, web-development-content.js,
// the Meta Ads source: in-house creative production, SEO, Google Ads, Meta Ads, social media, branding, web design and development) and from official platform
// documentation (Apple App Review Guidelines, Google Play target API requirements, OWASP MASVS, Flutter and React Native docs).
// RULES: nothing here claims a completed app, client, rating, award, certification, partnership, team size, years of experience, price, timeline or store approval.
// Every technology is a project-dependent option. App development capabilities are PROPOSED service offerings that the business must confirm (see claims.confirm).
export const MOBILE_APP_CONTENT = {
  meta: {
    title: 'Mobile App Development Company in Mumbai & Bangalore | HPM',
    description: 'Hello Pixel Media offers mobile app development solutions for businesses in Mumbai and Bangalore. Explore custom app design, development and integration services.',
    alts: {
      hero: 'An exploded view of AURA, a conceptual demonstration app, showing its interface, navigation, logic, API, data and security layers assembling into a smartphone',
      gateway: 'The conceptual AURA demonstration app on a smartphone',
    },
  },

  /* ---- 1 the app genesis ---- */
  hero: {
    eyebrow: 'MOBILE APP DESIGN & DEVELOPMENT',
    h1: 'Transform Your Ideas Into Powerful Mobile Experiences.',
    paragraphs: [
      'Hello Pixel Media designs and builds custom mobile applications around what your business needs the app to do, from a first idea to a store-ready release, for iPhone, Android or both.',
      'We start with your objectives and your users, then choose the platform approach that fits: native, cross-platform or a phased plan. Interface, performance and the ability to grow are planned together, not patched in afterwards.',
      'If you are weighing up a mobile app development company in Mumbai or Bangalore, talk to us about the idea first. The scope, technology and timeline follow from it.',
    ],
    ctas: { primary: 'Discuss Your App Idea', secondary: 'Get a Free App Development Consultation' },
    demoNote: 'AURA is a conceptual demonstration app made for this page. It is not a client project.',
    layers: [
      { no: 'L1', name: 'User interface', text: 'Screens, components and visual identity' },
      { no: 'L2', name: 'Navigation and experience', text: 'Flows, gestures and structure' },
      { no: 'L3', name: 'Application logic', text: 'Rules, state and features' },
      { no: 'L4', name: 'API connectivity', text: 'How the app talks to services' },
      { no: 'L5', name: 'Data and cloud', text: 'Storage, hosting and sync' },
      { no: 'L6', name: 'Security and performance', text: 'Protection, speed and stability' },
    ],
  },

  /* ---- 2 the mobile ecosystem ---- */
  ecosystem: {
    id: 'mobile-ecosystem', eyebrow: 'Mobile App Development Services', heading: 'Complete Mobile App Development Solutions Under One Roof.',
    intro: [
      'Businesses ask for mobile apps for very different reasons: a customer-facing store, a booking tool, an internal workflow, a companion to an existing website. Each one needs a different mix of design, platform choice and back-end work.',
      'Below are the eight areas we can take on, alone or combined. Which ones your project needs depends on its goals, its users and its budget, and we will say so plainly if a smaller scope will serve you better.',
    ],
    items: [
      { no: '01', art: 'ios', concept: 'The Apple Experience', title: 'iOS App Development',
        lead: 'Native iPhone and iPad apps that follow Apple\'s interface conventions and use platform capabilities such as notifications, the camera and secure sign-in where your product needs them.',
        deliverables: ['Device and iOS-version support planning for iPhone and iPad', 'Interface design aligned with Apple\'s Human Interface Guidelines', 'Native development in Swift, with SwiftUI or UIKit as the project requires', 'Integration with platform features such as push notifications, camera, location and sign-in, within the agreed scope', 'Accessibility support, including VoiceOver labels and Dynamic Type', 'Performance profiling on real devices', 'TestFlight beta builds for internal and client review', 'App Store listing preparation and submission support'],
        uses: 'Booking and membership apps, loyalty programmes, companion apps for an existing service, customer-facing product apps.' },
      { no: '02', art: 'android', concept: 'The Android Architecture', title: 'Android App Development',
        lead: 'Native Android apps designed for the range of phones and tablets people actually carry, with attention to screen sizes, OS versions and Google Play requirements.',
        deliverables: ['Device, screen-size and Android-version support planning', 'Interface design aligned with Material Design', 'Native development in Kotlin, with Jetpack Compose where it fits', 'Adaptive layouts for phones, tablets and foldables where the project calls for them', 'Handling of runtime permissions and background-work limits', 'Testing across a representative set of devices and OS versions', 'Updates to meet Google Play\'s current target API level requirements', 'Google Play listing preparation, internal testing tracks and submission support'],
        uses: 'Consumer apps for the Android-heavy audiences common in India, field and delivery tools, apps that need hardware features.' },
      { no: '03', art: 'cross', concept: 'One Application. Multiple Platforms.', title: 'Cross-Platform App Development',
        lead: 'One shared codebase for iOS and Android. It can shorten delivery and keep both apps consistent, and it comes with trade-offs that we explain before you commit. Flutter and React Native are the options we would consider, chosen per project.',
        deliverables: ['A written recommendation: native, cross-platform or phased, with the reasoning', 'Shared architecture and design system for both platforms', 'Development in Flutter or React Native, selected for fit with the project and the team that will maintain it', 'Native modules where a platform-specific feature is needed', 'Platform-appropriate navigation, permissions and behaviour on each OS', 'Automated tests for shared business logic', 'Build and release setup for both app stores'],
        uses: 'Startups validating a product on both platforms, business apps with similar flows on iOS and Android, teams working to a tight scope.' },
      { no: '04', art: 'uiux', concept: 'The Experience Studio', title: 'Mobile App UI/UX Design',
        lead: 'Design that is tested on people before it is built: how users move through the app, what each screen asks of them and how it feels on a small display.',
        deliverables: ['Discovery workshop and user-goal mapping', 'User flows and information architecture', 'Low-fidelity wireframes', 'Clickable prototypes in Figma for review and early user feedback', 'Visual design and a reusable component library', 'Interaction and motion guidelines', 'Accessibility review: contrast, touch-target size, screen-reader labels', 'Developer hand-off with specifications and exported assets'],
        uses: 'Any new app, a redesign of an existing app, or design work to be handed to another development team.' },
      { no: '05', art: 'shop', concept: 'The Mobile Commerce Gallery', title: 'E-commerce App Development',
        lead: 'Shopping apps that make products easy to find and the path to purchase short, connected to your existing catalogue where an integration is possible.',
        deliverables: ['Catalogue browsing, search and filters', 'Product detail pages with image galleries', 'Cart, wishlist and checkout flows', 'Payment gateway integration through the provider\'s official SDK', 'Order history, status tracking and notifications', 'Offers, coupons and promotional placements', 'Connection to an existing store or inventory system where an API is available', 'Admin tools for products and orders, if included in scope'],
        uses: 'Retail and jewellery brands, fashion and beauty labels, restaurants with ordering, any business selling products or bookings online.',
        note: 'Payments are processed by the chosen provider. Their compliance requirements apply, and we do not guarantee compliance outcomes.' },
      { no: '06', art: 'business', concept: 'The Business Intelligence Workspace', title: 'Custom Business App Development',
        lead: 'Apps built around a specific process in your business, from customer portals and booking tools to staff workflows and internal dashboards.',
        deliverables: ['Process mapping and requirements definition', 'Customer portals and self-service accounts', 'Booking and scheduling features', 'Forms, approvals and task workflows', 'Role-based access for customers, staff and administrators', 'Dashboards and reports from the app\'s own data', 'Offline behaviour where field use requires it', 'Admin console for managing content and users'],
        uses: 'Clinics and salons managing appointments, real estate teams handling enquiries, education providers, service businesses with field staff.' },
      { no: '07', art: 'api', concept: 'The Connected Architecture', title: 'Backend & API Integration',
        lead: 'The server side most apps depend on: data, accounts, notifications and the connections to other systems. Integrations are scoped after we check compatibility and access.',
        deliverables: ['API design and documentation', 'Database design and data migration planning', 'Authentication, authorization and session handling', 'Cloud hosting setup and environment management', 'Push notification services', 'Third-party integrations, for example payments, maps, messaging or CRM, subject to provider access and terms', 'Admin dashboard for operations', 'Logging, error monitoring and backups'],
        uses: 'Apps that sign users in, store records, send notifications or connect to an existing website, CRM or payment provider.' },
      { no: '08', art: 'evolve', concept: 'The Evolution Engine', title: 'App Maintenance & Optimization',
        lead: 'Mobile platforms change every year. Maintenance keeps an app compatible, stable and improving after launch, under a support scope agreed in writing.',
        deliverables: ['Compatibility updates for new iOS and Android releases', 'Bug fixing and stability improvements', 'Dependency and security updates', 'Crash and performance monitoring', 'Store requirement updates, such as new target API levels or policy changes', 'Feature iterations from user feedback', 'Review of analytics to guide priorities'],
        uses: 'Apps we built, and in some cases apps built elsewhere, after an assessment of the codebase.',
        note: 'Support scope and duration are set in the project agreement.' },
    ],
  },

  /* ---- 3 the engineering lab ---- */
  lab: {
    id: 'engineering-lab', eyebrow: 'Engineering', heading: 'Built With the Right Technology. Designed for Long-Term Growth.',
    intro: 'A good app is the sum of many decisions: which platform, which framework, how data moves and how the app is tested and released. This section sets out how we think about each one.',
    benefits: {
      title: 'What a Well-Planned App Can Do for Your Business',
      text: 'Outcomes depend on the product, the market and how the app is run. These are the practical advantages a good mobile app can support.',
      items: [
        { title: 'A better customer experience', text: 'An app can make the common tasks, such as ordering, booking and tracking, faster than a browser journey on a small screen.' },
        { title: 'Direct customer engagement', text: 'With user consent, notifications and in-app messages give you a channel to reach people who have chosen to install your app.' },
        { title: 'Efficient business processes', text: 'Forms, approvals and scheduling on a phone can replace paper, calls and spreadsheets for staff and customers.' },
        { title: 'Mobile commerce opportunities', text: 'Catalogues, saved details and simple checkout can make buying easier for returning customers.' },
        { title: 'Brand accessibility', text: 'An app on the home screen keeps your brand one tap away, and accessible design extends it to more people.' },
        { title: 'Personalised experiences', text: 'Where it suits the product and privacy rules allow, content and offers can reflect what a user has chosen or done.' },
        { title: 'Useful application insights', text: 'Usage analytics, configured with consent, show which features people use and where they stop, which informs the next release.' },
        { title: 'Room to scale', text: 'A sound architecture lets you add features, users and integrations without rebuilding from scratch.' },
      ],
    },
    tech: {
      title: 'The Technology Ecosystem',
      text: 'These are the technologies we would consider, grouped by the job they do. They are options, not a fixed stack: the right choice depends on your product, your team and the systems you already run.',
      groups: [
        { label: 'Native iOS', items: ['Swift', 'SwiftUI', 'UIKit'] },
        { label: 'Native Android', items: ['Kotlin', 'Jetpack Compose'] },
        { label: 'Cross-platform', items: ['Flutter', 'React Native'] },
        { label: 'Backend', items: ['Node.js', 'Python', 'Other proven stacks as the project requires'] },
        { label: 'Data', items: ['PostgreSQL', 'Firebase', 'MongoDB'] },
        { label: 'Cloud', items: ['AWS', 'Google Cloud', 'Microsoft Azure'] },
        { label: 'Design', items: ['Figma', 'Design systems'] },
        { label: 'Quality', items: ['Automated testing', 'Real-device testing', 'Performance profiling'] },
      ],
      choose: [
        ['Native', 'Apple and Android each provide their own tools, which give the most direct access to platform features and the platform\'s look and feel. It means two codebases.'],
        ['Flutter', 'An open-source framework from Google that draws its own interface from a single Dart codebase and targets mobile, web and desktop.'],
        ['React Native', 'A framework from Meta that renders native interface components from JavaScript, and suits teams already working in React.'],
      ],
    },
    process: {
      title: 'How We Build an App',
      text: 'Eight stages from first conversation to ongoing improvement. The depth of each one scales with the size of the project.',
      stages: [
        { no: '01', title: 'Discovery & Consultation', text: 'We learn about your business, users, existing systems and goals, and agree what success looks like for the app.' },
        { no: '02', title: 'Product Strategy & Planning', text: 'We define scope and priorities, choose the platform approach and the technology, and outline milestones and risks.' },
        { no: '03', title: 'UI/UX Design & Prototyping', text: 'We map the flows, design the screens and build a clickable prototype, so the idea can be tested before engineering begins.' },
        { no: '04', title: 'Application Development', text: 'We build the app in short iterations, with working builds you can review along the way.' },
        { no: '05', title: 'Backend & Integration', text: 'We build the server and APIs and connect payments, messaging and other systems, once access and compatibility are confirmed.' },
        { no: '06', title: 'Testing & Quality Assurance', text: 'We test functionality, performance and security on real devices and across OS versions, and fix what we find.' },
        { no: '07', title: 'App Store Deployment', text: 'We prepare store listings, privacy information and builds for submission to the App Store and Google Play. Each store reviews apps independently, so approval cannot be guaranteed.' },
        { no: '08', title: 'Maintenance & Growth', text: 'After launch we monitor stability, keep the app compatible with new OS releases and plan improvements from real usage.' },
      ],
    },
    industries: {
      title: 'Where Mobile Apps Help',
      text: 'Examples of what an app can do in different sectors. They are illustrations of possible use cases, not past projects.',
      items: [
        { title: 'E-commerce & Retail', text: 'Product catalogues, saved baskets, order tracking and offer notifications for returning customers.' },
        { title: 'Healthcare & Wellness', text: 'Appointment booking, reminders and secure access to a patient\'s own information. Health data is sensitive: privacy law, consent and security have to be designed in from the start.' },
        { title: 'Real Estate', text: 'Property search with maps, saved shortlists, enquiry and site-visit booking.' },
        { title: 'Education & Learning', text: 'Course access, schedules, progress and notices for students, parents and staff.' },
        { title: 'Restaurants & Hospitality', text: 'Menus, table reservations, ordering and loyalty rewards.' },
        { title: 'Beauty & Lifestyle', text: 'Service menus, appointment scheduling, memberships and package tracking.' },
        { title: 'Professional Services & Enterprises', text: 'Client portals, document sharing, approvals and internal tools for distributed teams.' },
        { title: 'Startups & Digital Products', text: 'A focused first version to test a product with real users, built so it can grow.' },
      ],
    },
    why: {
      title: 'Why Hello Pixel Media',
      text: 'We are a creative and digital marketing agency, and that shapes how we approach apps.',
      items: [
        { title: 'Business-first planning', text: 'We begin with what the app must achieve for your business, then work out the features.' },
        { title: 'User-centred design', text: 'We design interfaces around how people use them, and review them with accessibility in mind.' },
        { title: 'Technology chosen for fit', text: 'We recommend a platform approach for your project instead of defaulting to one tool.' },
        { title: 'Performance-conscious builds', text: 'Speed, battery use and stability are considered while the app is built and tested, not only at the end.' },
        { title: 'Design and brand together', text: 'Our in-house creative work in design, photography, video and branding can carry your identity through the app, its store listing and its launch.' },
        { title: 'Joined up with marketing', text: 'We also offer SEO, Google Ads, Meta Ads, social media and website design and development, so an app launch can be planned alongside the rest of your marketing.' },
        { title: 'Clear communication', text: 'You see working builds and plain-language updates throughout the project.' },
      ],
      links: { 5: [['Website Design & Development', '/services/web-development'], ['SEO', '/services/seo'], ['Google Ads', '/services/google-ads'], ['Meta Ads', '/services/meta-ads'], ['Social Media Marketing', '/services/social-media-marketing']] },
    },
    local: {
      eyebrow: 'Mobile App Development Company in Mumbai & Bangalore', title: 'Mobile App Development for Businesses in Mumbai, Bangalore and Across India',
      paragraphs: [
        'Hello Pixel Media works with businesses in Mumbai and Bangalore, and with clients elsewhere in India. Our mobile app development services cover the full path from idea and design to build, store release and support.',
        'Many of the businesses we talk to already have a website and a marketing presence and now want a mobile channel for bookings, ordering or customer accounts. Where it helps, we plan the app together with your website and marketing, so your users meet one consistent brand.',
        'If you are in Mumbai or Bangalore and want to talk face to face or on a call, get in touch and we will arrange it.',
      ],
    },
  },

  /* ---- 4 the knowledge hub ---- */
  faq: {
    id: 'mobile-app-faq', eyebrow: 'FAQ', title: 'Mobile App Development Questions, Answered',
    text: 'Short answers to the questions we hear most. Commercial terms always depend on the agreed project scope and contract.',
    items: [
      { q: 'How much does mobile app development cost?', a: 'It depends on the scope: the number of screens and features, the platforms, how much design and back-end work is involved, the integrations and the testing needed. There is no single price. After an initial discussion we can give a proposal for your specific requirements, and commercial terms are set in the project agreement.' },
      { q: 'How long does it take to develop a mobile app?', a: 'A simple app and a platform with many integrations are very different projects. Timelines depend on the scope, how quickly feedback and content arrive, and the app store review stage. We agree an estimated schedule once the scope is defined, and we do not promise a fixed delivery date before then.' },
      { q: 'Should I develop an app for iOS, Android or both?', a: 'It depends on your audience and your goals. If most of your customers use one platform, starting there can be sensible. If you need both, cross-platform development or a phased release may work. We will look at your users, budget and features and recommend an approach.' },
      { q: 'What is the difference between native and cross-platform app development?', a: 'Native apps are written separately for each platform with Apple\'s and Google\'s own tools (Swift for iOS, Kotlin for Android) and have the most direct access to platform features. Cross-platform frameworks such as Flutter or React Native let one codebase serve both platforms, which can reduce effort and keep the apps consistent. The trade-off is less direct access to some platform-specific features and a dependency on the framework.' },
      { q: 'Do you provide mobile app UI/UX design?', a: 'Yes, design is part of our approach. It covers user flows, wireframes, interactive prototypes and a visual design system, and can be done as part of a full build or on its own for another team to develop.' },
      { q: 'Can you develop an e-commerce mobile application?', a: 'Yes. An e-commerce app typically includes catalogue browsing, search, a cart, checkout, order tracking and notifications. It can be connected to an existing store or inventory system where an API is available. Features are scoped to your business.' },
      { q: 'Can a mobile app integrate with my existing website?', a: 'In many cases, yes. An app can use the same product data, accounts or content through an API, so both stay in step. Whether it is practical depends on how your website is built and which access it offers, which we would check first.' },
      { q: 'Do mobile applications require a backend?', a: 'Not always. A simple app that works only on the device may not need one. Apps that have user accounts, shared data, notifications, payments or content you update will usually need a server, a database and APIs.' },
      { q: 'Can payment gateways be integrated into a mobile app?', a: 'Yes, payment providers offer SDKs and APIs for mobile apps. The provider handles the processing, and its onboarding and compliance requirements apply. Apple and Google also have rules about when digital goods must use their own in-app purchase systems, which we take into account in the design.' },
      { q: 'How do you approach mobile app security?', a: 'We treat security as part of the design: secure sign-in, storing as little sensitive data as possible, encrypting data in transit, protecting the APIs and testing before release. We refer to the OWASP Mobile Application Security Verification Standard as a guide. No app can be guaranteed to be completely secure, and some sectors, such as healthcare and finance, carry specific regulatory duties that must be scoped from the start.' },
      { q: 'Can you help publish apps on the Apple App Store and Google Play?', a: 'Yes. We help prepare the builds, store listings, screenshots and privacy information, and support the submission. Apple and Google each review apps against their own guidelines and requirements, so we cannot guarantee approval, but careful preparation reduces avoidable rejections.' },
      { q: 'Do you provide mobile app maintenance and post-launch support?', a: 'Yes, as an optional service. Apps need regular updates for new iOS and Android versions, bug fixes and security updates. Maintenance scope and duration are agreed in a support agreement and are not open-ended.' },
      { q: 'Who owns the application source code?', a: 'Ownership of the code, designs and other deliverables is set out in the contract for each project. We recommend agreeing this clearly before work starts, and we will discuss the terms with you during the proposal.' },
      { q: 'Can a mobile application be scaled as the business grows?', a: 'Yes, if it is planned for. A modular architecture and a back end that can grow let you add features, users and integrations later. The expected growth is worth discussing early, because it affects early technical decisions.' },
      { q: 'Do you provide mobile app development services in Mumbai and Bangalore?', a: 'Yes. Hello Pixel Media works with businesses in Mumbai and Bangalore and with clients elsewhere in India. Get in touch to discuss your project and arrange a call or meeting.' },
    ],
  },

  /* ---- 5 the launch gateway ---- */
  gateway: {
    id: 'launch-gateway', eyebrow: 'Start a project', title: 'Ready to Build Your Next Mobile Experience?',
    signoff: 'Your Idea. Our Engineering. Your Next Opportunity.',
    paragraphs: [
      'Tell us what you want your app to do and who it is for. We will talk through platforms, scope and next steps, and tell you honestly what we think will work.',
      'We work with businesses in Mumbai and Bangalore and across India.',
    ],
    ctas: { primary: 'Discuss Your App Idea', secondary: 'Talk to Our Development Team' },
  },

  /* what the business has to confirm before this page is approved (also listed in the report) */
  claims: {
    confirm: [
      'That Hello Pixel Media offers (or will offer) native iOS and Android, cross-platform and backend development, as proposed here',
      'Which of Swift, Kotlin, Flutter, React Native, Node.js, Python, PostgreSQL, Firebase, MongoDB, AWS, Google Cloud and Azure it actually works with',
      'App store submission support and TestFlight / Play testing-track support',
      'Maintenance and post-launch support as an offered service, and its terms',
      'Source-code ownership position (the page defers to the contract)',
      'Backend, API and third-party integration offering, including payments',
      'Real-device testing and security testing practices described in the process',
      'Mumbai and Bangalore service positioning wording (existing site uses "Bengaluru" in places)',
    ],
  },
};
