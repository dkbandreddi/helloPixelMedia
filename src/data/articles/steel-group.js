import { pho, h2, p, ul, ol, tag, quote, take, note, table, fig, dia } from './blocks.js';
import { LISTING } from './listing.js';

// Case study 2. Source: blogs.docx (Steel Group section). The source establishes a corporate presentation, professional editing and storytelling for audiences in India and Kenya.
// It does not say HPM filmed any facility, so this article never implies that.
export default {
  id: 'steel-group', slug: LISTING['steel-group'].slug, category: LISTING['steel-group'].category, creative: LISTING['steel-group'].creative,
  title: 'How Hello Pixel Media Helped Steel Group Showcase Its Corporate Identity Across India and Kenya',
  subtitle: 'Professional video editing and corporate storytelling that turned business information into a clear company presentation for audiences in India and Kenya.',
  excerpt: 'A company presentation has to be understood by people who may never visit the company. Here is how editing and structure were used to make one for audiences in India and Kenya.',
  seoTitle: 'Corporate Video Editing: Steel Group India & Kenya Case Study | HPM',
  metaDescription: 'Discover how Hello Pixel Media used professional video editing and corporate storytelling to develop a polished Steel Group presentation for audiences in India and Kenya.',
  media: 'steel', services: ['video-production', 'tv-commercials-digital-ads', 'social-media-marketing', 'web-development'],
  keywords: { primary: 'corporate video editing services', secondary: ['company profile video production', 'corporate presentation video', 'industrial corporate storytelling', 'professional corporate video editing', 'manufacturing company profile videos'] },
  cta: { title: 'Need a professional corporate video or company presentation?', text: 'We help businesses turn their ideas, products and company profiles into clear visual communication. Tell us who the audience is and where they are.' },
  sources: [],
  claims: [
    'Steel Group agreed to be named and to have the project described as written.',
    'HPM\u2019s role was the presentation\u2019s structure and editing (sequencing, transitions, typography, footage arrangement). Confirm who supplied the footage and who shot it; this article does not say HPM filmed any facility.',
    'The presentation was intended for audiences in India and Kenya, including Nairobi. Confirm whether the Kenya audience may be named, and whether the presentation was actually shown there.',
    'No company facts (products, capacity, locations, ownership, partners) are stated. Confirm which, if any, may be added.',
    'No outcomes (enquiries, contracts, expansion) are stated. Any outcome needs Steel Group\u2019s approval and a source.',
    'Frames from the real presentation: none are used. Obtain approval before any real frame, logo or screen is shown.',
  ],
  body: [
    h2('Project overview: a corporate presentation for two markets'),
    tag('From the project'),
    p('Hello Pixel Media worked on a corporate presentation project for Steel Group, helping the brand communicate its business identity through professional video editing and visual storytelling. The objective was a polished presentation that could showcase the company\u2019s profile and business capabilities to audiences across India and Kenya, including Nairobi.'),
    quote('A company presentation is more than a collection of images, statistics and information. It is an opportunity to communicate credibility, experience, capabilities and vision.', 'Hello Pixel Media'),
    p('This is an editing and storytelling project. The scope of our work was the structure, sequencing and finish of the presentation. This article does not describe filming at any Steel Group site, and it does not state any company facts beyond those above. Sections tagged \u201cFrom the project\u201d describe the collaboration; sections tagged \u201cGeneral perspective\u201d are editorial context.'),

    h2('Why corporate visual communication matters'),
    tag('General perspective'),
    p('In competitive industrial sectors, buyers, partners and stakeholders often form a first impression before any meeting takes place. A company profile video or presentation is frequently the thing that is passed around: forwarded by email, played at a meeting, or opened by someone who has never met the team. It has to work without a presenter in the room to explain it.'),
    p('That changes what \u201cgood\u201d means. A presentation that depends on a speaker\u2019s commentary is a set of notes. One that can be understood on its own, in the right order, at a comfortable pace, is a communication tool. Whether presenting to potential clients, business partners or international stakeholders, visual communication plays an important role in creating a professional impression.'),

    h2('Understanding the project requirements'),
    tag('From the project'),
    p('Steel Group needed a presentation that reflected its corporate identity while making its information easy to understand and visually engaging. For companies in industrial and manufacturing sectors, the presentation can become an important communication and business development tool.'),
    tag('General perspective'),
    p('Briefs for corporate presentations tend to raise the same early questions. Who is the audience, and what do they already know? Where will it be shown: a meeting room, a shared link, a trade event? How long can it be before attention drops? And which information is essential versus merely available? Answering these first keeps the edit from becoming a tour of everything the company has.'),

    h2('Structuring the company presentation'),
    tag('From the project'),
    p('We organised the presentation so the company\u2019s information flowed logically. A well-structured presentation helps an audience understand:'),
    ul('Company background and introduction', 'Business profile and capabilities', 'Products and services', 'Company strengths and positioning', 'Overall corporate identity'),
    dia('steel-flow'),
    tag('General perspective'),
    p('Order carries meaning. Starting with who the company is, then what it does, then what it offers, then why that matters gives a viewer a mental map before the detail arrives. The same material in a different order can feel like a pile of facts. The diagram above shows the five stages named in the project as a general structure, not as frames from the actual presentation.'),

    h2('Professional video editing'),
    tag('From the project'),
    p('Our editing focused on a polished, cohesive viewing experience. We worked on visual sequencing, transitions, typography, footage arrangement and overall presentation flow to maintain a professional corporate appearance.'),
    tag('General perspective'),
    p('Each of those decisions is small, and together they decide whether a presentation feels trustworthy:'),
    table('What each editing decision contributes (general)', ['Decision', 'What it affects'], [
      ['Visual sequencing', 'Whether the story builds or jumps'],
      ['Transitions', 'Pace and continuity between topics; restraint reads as professional'],
      ['Typography', 'Legibility, hierarchy and consistency of every on-screen fact'],
      ['Footage arrangement', 'Which images support which statement, and for how long'],
      ['Overall flow', 'Whether the whole thing can be watched in one sitting'],
    ]),
    pho('steel-b'),

    h2('Corporate visual storytelling'),
    tag('From the project'),
    p('Instead of simply displaying information, we focused on making the presentation visually engaging. The objective was to combine business information with visual elements that communicate the company\u2019s identity and capabilities effectively.'),
    tag('General perspective'),
    p('Storytelling in a corporate setting does not mean drama. It means choosing what to emphasise, connecting one fact to the next and keeping a consistent tone. Industrial businesses often have a great deal of detail that matters to specialists. A story gives non-specialists a way in without removing that detail for those who want it.'),

    h2('Typography and visual consistency'),
    tag('General perspective'),
    p('Typography is easy to treat as decoration, but in a presentation it is part of the information. Consistent sizes, weights and placements teach the viewer where to look. Titles that always sit in the same place, figures that always look the same way and captions that stay readable at the back of a room all reduce the effort needed to follow the content. For an audience that may be reading in a second or third language, that clarity matters even more.'),

    pho('steel-a'),
    h2('Communicating across India and Kenya'),
    tag('From the project'),
    p('The presentation was intended to showcase Steel Group across different business environments, including India and Kenya. We understood the importance of maintaining a professional and consistent brand presentation that could communicate effectively to diverse audiences.'),
    dia('steel-route'),
    tag('General perspective'),
    p('Presenting to audiences in more than one country raises practical questions. Is the language plain enough to be understood by people who use English as a second language? Are on-screen words large and brief enough to read quickly? Do examples and references make sense outside one market? Are units, formats and names unambiguous? None of this requires a different company; it requires a presentation that does not assume shared context.'),
    note('The diagram shows only the stated intended audiences. It is not a map of offices, facilities or operations, and it should not be read as one.'),

    h2('Business applications of corporate presentations'),
    tag('General perspective'),
    p('Professional corporate videos can help businesses present their company profile more effectively, communicate business capabilities, improve brand perception, support meetings and presentations, create a consistent corporate identity and make complex business information easier to understand. A finished presentation can also be adapted. A shorter cut may suit a website or social channels; a longer one may suit a meeting or a trade event. Whether to do that depends on the audience and on what the client has approved.'),

    h2('A short checklist for commissioning a corporate presentation'),
    tag('General perspective'),
    p('Whatever the industry, a few decisions made at the start make the edit faster and the result clearer:'),
    ol('Name the audience and where they will watch: a meeting, a shared link, an event screen.', 'Agree the three or four things a viewer must remember when it ends.', 'Gather and approve the facts, figures and footage before editing begins, and say who owns each.', 'Decide the languages and on-screen text conventions, including units and names.', 'Plan the versions needed: a full presentation, a shorter cut, a version for sharing.', 'Agree who approves the final cut, and how changes are requested.'),
    p('This is general advice, not a description of how this particular project was run.'),

    take('Key takeaways for industrial and manufacturing businesses', 'Decide who the audience is and where they will watch before editing anything.', 'Put information in an order that builds understanding, not in the order it was collected.', 'Treat typography and transitions as part of the information.', 'Write and design for viewers who were not in the room.', 'Keep claims about capacity, partners and results out unless they can be sourced and approved.'),

    h2('Our philosophy and related services'),
    tag('From the project'),
    p('We believe every business deserves professional visual communication. From corporate presentations and company profile videos to promotional films and brand storytelling, our focus is on content that reflects the professionalism of the business. This is the kind of work that sits within these services:'),
    ul('[Cinematic video production](/services/video-production): corporate and company profile films, editing and post-production.', '[TV commercials and digital ads](/services/tv-commercials-digital-ads): promotional films prepared for broadcast and online platforms.', '[Social media marketing](/services/social-media-marketing): cut-down and platform-ready versions of company stories.', '[Website design and development](/services/web-development): a place for the presentation to live alongside the company\u2019s information.'),
    p('To see how a different kind of business approached communication, read the [OSJ Aesthetic Solutions case study](/blog/osj-aesthetic-solutions-social-media-marketing).'),
  ],
};
