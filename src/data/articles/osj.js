import { pho, h2, p, ul, ol, tag, quote, take, note, table, dia } from './blocks.js';
import { LISTING } from './listing.js';

// Case study 1. Source: blogs.docx (OSJ section). Project facts are only those in that document; everything under a 'General perspective' tag is editorial context.
export default {
  id: 'osj', slug: LISTING['osj'].slug, category: LISTING['osj'].category, creative: LISTING['osj'].creative,
  title: "How Hello Pixel Media Transformed OSJ Aesthetic Solutions' Social Media Presence Through Strategic Digital Marketing",
  subtitle: 'From aesthetic treatments to digital brand authority: how strategic content creation, social media management and creative storytelling shaped a clearer online presence for a skin, hair and laser clinic.',
  excerpt: 'A skin, hair and laser clinic has a lot to explain. This is how structured content, educational reels and a consistent visual identity were used to explain it.',
  seoTitle: 'Social Media Marketing for Aesthetic Clinics: OSJ Case Study | HPM',
  metaDescription: 'Explore how Hello Pixel Media worked with OSJ Aesthetic Solutions on strategic social media management, educational reels and consistent digital brand communication.',
  media: 'osj', services: ['social-media-marketing', 'video-production', 'meta-ads', 'google-ads', 'seo', 'web-development', 'google-business-profile-management'],
  keywords: { primary: 'social media marketing for aesthetic clinics', secondary: ['healthcare digital marketing', 'clinic social media management', 'aesthetic clinic marketing', 'professional reel production for clinics', 'healthcare content creation', 'educational video production'] },
  cta: { title: "Looking to grow your clinic's digital presence?", text: 'Whether you run an aesthetic clinic, a dermatology centre, a salon or another healthcare brand, we can talk through what to communicate, to whom, and in which formats.' },
  sources: [],
  body: [
    h2('Project overview: social media for a skin, hair and laser clinic'),
    tag('From the project'),
    p('OSJ Aesthetic Solutions is a skin, hair and laser aesthetic clinic with more than one clinic location. Hello Pixel Media worked with OSJ on its social media presence: a structured content approach, creative concepts, scripting, filming, editing and publishing, all kept to one consistent visual direction across Instagram and other digital platforms.'),
    p('In the aesthetic industry, exceptional treatments and professional expertise are only part of what builds a brand. Potential patients also look for a clear online presence, helpful information and signs that the people behind a clinic can be trusted. Our aim was not simply to post content, but to build a consistent, engaging and informative presence that reflects the clinic\u2019s expertise and services.'),
    quote('Our goal was not simply to post content but to build a consistent, engaging and informative social media presence that reflects the clinic\u2019s expertise and services.', 'Hello Pixel Media'),
    p('How to read this article: sections tagged \u201cFrom the project\u201d describe the collaboration as we have documented it. Sections tagged \u201cGeneral perspective\u201d are broader editorial observations about aesthetic and healthcare marketing. They are not additional work carried out for OSJ, and they are not claims about OSJ\u2019s results.'),

    h2('Understanding OSJ Aesthetic Solutions'),
    tag('From the project'),
    p('OSJ offers professional skin, hair and aesthetic treatments. The ones named in our project notes are:'),
    ul('HIFU skin tightening and lifting', 'HydraFacial and advanced facial treatments', 'Carbon Laser and Q-Switch Laser', 'PRP and GFC treatments', 'Microneedling and MNRF', 'Laser Hair Reduction', 'Skin rejuvenation and other aesthetic solutions'),
    p('With several clinic locations and a wide range of treatments, communicating the brand\u2019s expertise clearly was an important part of the strategy.'),
    tag('General perspective'),
    p('A list like this is a communication challenge as much as a clinical one. Each treatment has its own vocabulary, its own questions and its own audience. Names such as HIFU, PRP or MNRF mean little to someone who has not met them before, and no single post can explain all of them. A clinic with this range needs a content system rather than a handful of campaigns.'),
    note('This article does not describe what any treatment does, who it suits or what it can achieve. Those are questions for a qualified practitioner at a consultation, and the clinic\u2019s own content is where they should be answered.'),

    h2('Why aesthetic clinics struggle to communicate online'),
    tag('General perspective'),
    p('People rarely choose an aesthetic clinic on impulse. They research, compare, look for reviews and watch videos, and they often arrive with half-formed ideas picked up from elsewhere. Several things make this category hard to communicate:'),
    ul('Terminology that is clinical, abbreviated or easily confused with something similar.', 'Misconceptions that circulate widely and need patient, plain-language correction.', 'A need for trust before enquiry: the audience is deciding whether to put their appearance and health in someone\u2019s hands.', 'Rules and professional norms on how health services may be advertised, which differ from ordinary retail marketing.'),
    p('Advertising of health and aesthetic services is regulated in India, and the details change. Clinics should confirm the current requirements with their professional body and legal adviser. We have not reviewed those rules for this article, so nothing here is regulatory guidance.'),

    pho('osj-a'),
    h2('Strategic social media management: content with a job to do'),
    tag('From the project'),
    p('We developed a structured content approach to maintain a consistent brand identity across Instagram and other digital platforms. That included monthly content calendars and creative planning, and every piece of content was designed with a specific purpose: brand awareness, audience engagement or treatment education.'),
    tag('General perspective'),
    p('Giving each post one job is a simple discipline with a large effect. It stops a calendar from turning into a list of whatever was available that week, and it makes review easier, because a post can be judged against what it was meant to do. The table shows how the three purposes named above might look in practice. The formats are illustrative examples, not a list of OSJ posts.'),
    table('Three purposes for clinic content (illustrative examples)', ['Purpose', 'Question it answers', 'Example format'], [
      ['Brand awareness', 'Who is this clinic and what does it do?', 'A short clinic introduction or a walk-through of the space'],
      ['Audience engagement', 'Is this a place I can ask questions?', 'A frequently-asked-questions reel or a comment-led reply'],
      ['Treatment education', 'What is this, in plain words?', 'A short explainer with a practitioner speaking to camera'],
    ]),
    dia('osj-system'),

    h2('Building trust through educational content'),
    tag('From the project'),
    p('Aesthetic treatments often involve questions, concerns and misconceptions. We focused on creating content that helps audiences understand different procedures, their purposes and the importance of professional consultation. This helped position OSJ as a brand that prioritises awareness, expertise and informed treatment decisions.'),
    tag('General perspective'),
    p('Good educational content in a health setting tends to share a few habits. It explains what something is before saying anything about why someone might want it. It stays away from promises. It is honest about the limits of a short video, and it points the viewer toward a consultation instead of pretending to replace one. When a clinic does this consistently, the content becomes a record of how the clinic thinks, which is a form of trust that a single promotional post cannot supply.'),

    h2('Professional reel production for a clinic'),
    tag('From the project'),
    p('Video plays an important role in the aesthetic industry. Our team worked on creative concepts, scripting, filming, professional editing and publishing, so that treatment information could be communicated in an easy-to-understand format. The reel work focused on:'),
    ul('Educational treatment videos', 'Doctor-led informational content', 'Frequently asked questions', 'Treatment awareness reels', 'Clinic introductions and brand-building videos', 'Creative promotional campaigns'),
    tag('General perspective'),
    p('A reel is short, so the thinking happens before the camera comes out. A workable production sequence for any clinic looks something like this:'),
    ol('Concept: one question or idea per reel.', 'Script: plain language, reviewed by the person who will say it.', 'Filming: clean sound and consistent lighting matter more than elaborate setups.', 'Editing: captions, pacing and a recognisable look.', 'Publishing: a caption that makes sense on its own, at a time that fits the plan.'),
    dia('osj-reels'),

    h2('Doctor-led storytelling'),
    tag('From the project'),
    p('Doctor-led informational content was one of the formats we worked on for OSJ.'),
    tag('General perspective'),
    p('In a clinical setting, who is speaking matters. A practitioner explaining their own field gives viewers a clearer sense of whom they would meet, and it gives the clinic a way to show expertise through explanation instead of assertion. It also raises practical points that are easy to overlook: the practitioner\u2019s consent to appear, review of the script by the person speaking, and a check against the clinic\u2019s professional and advertising obligations before publication.'),
    p('Patient images are a separate matter. They need explicit, documented consent, and before-and-after comparisons need particular care because lighting, angle and timing can mislead. This article uses no patient photographs.'),

    h2('A consistent visual identity'),
    tag('From the project'),
    p('A professional social media presence requires more than attractive posts. We maintained a consistent visual direction through colour combinations, typography, creative layouts, thumbnails and video editing styles to strengthen brand recognition.'),
    tag('General perspective'),
    p('Consistency is what lets a viewer recognise a clinic\u2019s content before reading the name. It also makes a feed feel considered rather than assembled, which matters to an audience that is judging professionalism. A small set of repeating decisions does most of the work: a palette, a type style, a thumbnail layout and an editing rhythm.'),

    h2('Social media optimisation and brand visibility'),
    tag('From the project'),
    p('Beyond content creation, our approach included social media optimisation, SEO-focused captions, audience engagement strategies and promotional planning to strengthen the brand\u2019s online visibility.'),
    tag('General perspective'),
    p('Visibility is partly a writing problem. Captions and profile text written in the words people actually use help readers understand a post and help platforms understand what it is about. Replying to comments, answering questions and planning when promotional content appears all belong to the same effort. For clinics that also run paid campaigns or maintain a Google Business Profile, the same plain-language approach carries across channels.'),

    pho('osj-b'),
    h2('The value of structured digital communication'),
    tag('From the project'),
    p('Our collaboration with OSJ reflects our approach to digital marketing: understand the business first, develop a creative strategy, and execute content that communicates its value. We helped shape the clinic\u2019s digital presence into a more structured, informative and professionally presented brand experience.'),
    note('This article does not report follower growth, reach, enquiries or patient numbers. We have not published figures for this project. If verified results become available with OSJ\u2019s approval, they will be added with their source and time period.'),

    take('Key takeaways for aesthetic and healthcare businesses', 'Give every post one job: awareness, engagement or education.', 'Explain before you promote, and point to a consultation instead of replacing one.', 'Let qualified practitioners speak for their own field, with their consent.', 'Keep a small set of visual decisions constant so the brand is recognisable.', 'Treat regulation, consent and patient privacy as part of the plan, not an afterthought.'),

    h2('Services that relate to this kind of project'),
    p('Not every clinic needs everything, and the right mix depends on goals. These services connect most directly to the work described above:'),
    ul('[Social media marketing](/services/social-media-marketing): planning, content and publishing across platforms.', '[Cinematic video production](/services/video-production): scripted, filmed and edited video, including reels.', '[Meta Ads](/services/meta-ads) and [Google Ads](/services/google-ads): paid campaigns to reach relevant audiences.', '[SEO](/services/seo) and content strategy: search-focused writing and structure.', '[Website design and development](/services/web-development): a clear home for the clinic\u2019s information.', '[Google Business Profile management](/services/google-business-profile-management): accurate local listings for clinics with several locations.'),
    p('For a broader view of how social media fits a marketing plan, see [Why Social Media Marketing Is Important in 2027](/blog/why-social-media-marketing-is-important-2027).'),
  ],
};
