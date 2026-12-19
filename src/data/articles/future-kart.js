import { pho, h2, p, ul, tag, take, note, table, dia } from './blocks.js';
import { LISTING } from './listing.js';

// Case study 3. Source: blogs.docx (Future Kart Solutions section). Future Kart's operational services and HPM's creative services are kept apart throughout:
// HPM made content about the services; HPM does not run marketplaces, issue e-invoices or reconcile payments.
export default {
  id: 'future-kart', slug: LISTING['future-kart'].slug, category: LISTING['future-kart'].category, creative: LISTING['future-kart'].creative,
  title: 'How Future Kart Solutions Helps Brands Scale Their E-commerce Business Across Online Marketplaces',
  subtitle: 'How strategic brand storytelling by Hello Pixel Media presents Future Kart Solutions\u2019 e-commerce management, marketplace operations and business support services.',
  excerpt: 'Marketplace operations, e-invoicing and payment reconciliation are not easy to explain in a reel. This is how that complexity was turned into clear B2B content.',
  seoTitle: 'B2B Brand Storytelling: Future Kart Solutions Case Study | HPM',
  metaDescription: 'Explore how Hello Pixel Media communicated Future Kart Solutions\u2019 marketplace management and business support services through educational content, reels and visual storytelling.',
  media: 'futurekart', services: ['social-media-marketing', 'video-production', 'web-development', 'meta-ads', 'google-ads', 'seo'],
  keywords: { primary: 'B2B digital marketing', secondary: ['B2B brand storytelling', 'e-commerce business content marketing', 'e-commerce marketing content', 'professional B2B video production', 'marketplace management brand communication', 'digital marketing for service-based businesses'] },
  cta: { title: 'Looking to build a stronger digital presence for your business?', text: 'We help startups, service providers and established companies communicate their value through strategic digital marketing and creative production.' },
  sources: [
    { label: 'GST e-Invoice FAQs, e-Invoice Portal (GST system)', url: 'https://einvoice.gst.gov.in/faqs', note: 'Read via search summary of the official portal, accessed 19 Dec 2026. Used only for the general description of e-invoicing; thresholds and deadlines change, so none are quoted.' },
  ],
  claims: [
    'Future Kart Solutions agreed to be named and to have the project described as written.',
    'Future Kart\u2019s services are described as the source states: marketplace management, multi-platform operations, e-invoicing and payment reconciliation, across Amazon, Flipkart, Blinkit, Swiggy Instamart and Zepto. Confirm each, and confirm Future Kart is comfortable with the platform names appearing.',
    'Marketplace names appear as text only. No platform logo is used and no official partnership, integration or certification is stated. Confirm none is intended.',
    'HPM\u2019s role was content only: educational content, brand awareness videos, reels, editing and graphics, visual storytelling and digital brand communication. HPM does not manage marketplaces, issue e-invoices or reconcile payments.',
    'No sales, growth or financial results are published. Any result needs Future Kart\u2019s approval and a source.',
    'The e-invoicing and reconciliation explanations are general information, not tax or legal advice; confirm Future Kart is comfortable with them sitting beside its name.',
  ],
  body: [
    h2('Project overview: explaining marketplace operations'),
    tag('From the project'),
    p('Selling online is much more than listing products on a marketplace. Businesses need product management, order operations, marketplace coordination, financial tracking and a structured approach to growth. That is where Future Kart Solutions comes in, and it is the company Hello Pixel Media worked with on its digital content and brand communication.'),
    p('Our objective was to communicate Future Kart\u2019s services in a simple, engaging and business-focused way. This article is about that communication work. Future Kart Solutions provides the e-commerce services described below. Hello Pixel Media created the content that explains them.'),
    dia('fk-roles'),
    p('Sections tagged \u201cFrom the project\u201d follow the project as we documented it. Sections tagged \u201cGeneral perspective\u201d are educational context about e-commerce and B2B marketing. They are not extra work done for Future Kart and not claims about its results.'),

    h2('Understanding Future Kart Solutions'),
    tag('From the project'),
    p('Future Kart Solutions helps businesses manage their e-commerce operations across leading online marketplaces and quick-commerce platforms. Its services cover platforms such as:'),
    dia('fk-platforms'),
    p('The company focuses on helping brands streamline their online marketplace operations so they can concentrate on growing their business. Its core service areas are e-commerce marketplace management, e-invoicing and payment reconciliation.'),
    note('Platform names are shown as text to describe where Future Kart works. They do not indicate any partnership with, endorsement by or certification from those platforms, and none of them has reviewed this article.'),

    h2('The challenge of managing several marketplaces'),
    tag('From the project'),
    p('Managing multiple online selling platforms can become challenging for growing businesses. Future Kart supports brands with marketplace operations, helping them manage their online presence across different e-commerce channels, which lets them focus on product development, customer relationships and expansion.'),
    tag('General perspective'),
    p('Each marketplace has its own listing formats, order processes, rules and reporting. Quick-commerce platforms add their own pace and expectations on top of that. A brand selling on several at once is, in effect, running several storefronts with different requirements. Doing that well takes coordination and consistency, which is why many businesses look for specialist support rather than handling every channel themselves.'),

    h2('Multi-platform business operations'),
    tag('From the project'),
    p('Selling across multiple platforms requires coordination and consistent operational management. Future Kart helps businesses navigate different marketplace environments, making it easier to manage their online selling operations.'),

    h2('E-invoicing in plain terms'),
    tag('From the project'),
    p('Financial documentation is an important part of e-commerce operations. Future Kart offers e-invoicing services to support businesses with their invoicing requirements and operational processes.'),
    tag('General perspective'),
    p('In India, e-invoicing under GST means that businesses in a notified class report specified details of certain business-to-business invoices to a government-authorised Invoice Registration Portal. The portal returns an Invoice Reference Number (IRN) and a QR code, and an invoice in scope is treated as valid only with a valid IRN. The business still creates the invoice in its own accounting or billing system; the portal does not generate it. The [official GST e-invoice FAQs](https://einvoice.gst.gov.in/faqs) set out the details.'),
    note('Who must e-invoice, from which turnover threshold and within what reporting window has changed more than once and may change again. This is general information, not tax or legal advice. Businesses should check the current rules with the GST portal or a qualified adviser.'),

    h2('Understanding payment reconciliation'),
    tag('From the project'),
    p('Tracking payments across multiple marketplaces can be complicated. Payment reconciliation helps businesses compare transaction records, identify discrepancies and maintain better financial visibility. It is an important operational function for brands selling through several online channels.'),
    tag('General perspective'),
    p('Put simply, reconciliation is checking that what a marketplace says it paid matches what the business\u2019s own records say it should have been paid. Differences can have many causes: fees, returns, timing, adjustments. Finding and explaining them is routine work for any seller with several channels, and it is easier when records are kept in a consistent way from the start.'),

    h2('How Hello Pixel Media presented the Future Kart brand'),
    tag('From the project'),
    p('Our responsibility was to communicate these services in a way business owners could easily understand. We developed creative content that highlights the importance of professional e-commerce management. The content strategy included:'),
    ul('Educational content: explaining e-commerce challenges and how professional marketplace management can support businesses.', 'Brand awareness videos: showcasing Future Kart\u2019s services and positioning.', 'Creative reel production: turning business-related topics into engaging short-form video.', 'Visual storytelling: professional editing, graphics and creative concepts that make complex operational services easier to understand.', 'Digital brand communication: a consistent presentation across the company\u2019s digital platforms.'),
    p('None of this involved operating Future Kart\u2019s services. It was the work of explaining them clearly.'),

    h2('Simplifying complex business services'),
    tag('General perspective'),
    p('Services such as reconciliation or e-invoicing are hard to show. There is no product to hold up and no dramatic before and after. The usual remedies are the same ones that work for any abstract service. Start with the problem a business owner already recognises, such as payments that do not match or listings that differ between platforms. Use one idea per video. Replace jargon with the term a customer would actually say. Use graphics to show relationships and flow, and keep on-screen text short enough to read in a moment.'),
    note('Illustrations in this article are explanatory diagrams. They are not marketplace dashboards or screens from Future Kart, and the article shows no sales, order or financial figures.'),

    pho('fk-a'),
    h2('Turning operational topics into educational content'),
    tag('General perspective'),
    p('Operational services generate a steady supply of questions, and each question is a potential piece of content. The approach is to listen to what business owners actually ask, then answer one question at a time. These are examples of the kinds of topics a marketplace-support business could explain. They are illustrative, not a list of Future Kart videos:'),
    ul('Why the same product can need different listing details on different platforms.', 'What a payment reconciliation is checking, and why differences appear.', 'What an invoice reference number is, in plain words.', 'What changes for a brand when it adds a second or third sales channel.', 'How a business can keep its brand presentation consistent across channels.'),
    p('Content like this does two things at once. It helps the audience understand a service they may not have thought about, and it shows the provider as someone who understands their day-to-day problems. It also gives a sales conversation something to point to: a prospect who has watched three clear explanations arrives with better questions.'),

    h2('The value of B2B brand communication'),
    tag('From the project'),
    p('B2B brands need a different content strategy compared to consumer-focused businesses. The content must communicate expertise, explain services and build confidence among potential business clients.'),
    tag('General perspective'),
    p('Consumer content often aims for quick appeal. Business buyers usually take longer, involve more people and look for evidence of competence and reliability. Content that is clear, specific and consistent helps them check, at their own pace, whether a provider understands their problem. A reel will rarely close that decision alone. What it can do is make the first conversation easier because the buyer already understands the basics.'),
    table('How B2B and consumer content often differ (general)', ['Aspect', 'Consumer content', 'B2B service content'], [
      ['Decision', 'Often quick and individual', 'Often slower, with several people involved'],
      ['What persuades', 'Appeal, convenience, price', 'Clarity, competence, reliability'],
      ['Typical format', 'Short, emotive, product-led', 'Explanatory, problem-led, consistent over time'],
    ]),

    take('Key takeaways for service-based businesses', 'Explain the problem your customer recognises before describing your service.', 'Keep one idea per video and replace jargon with plain words.', 'Be exact about who does what, especially where a creative partner explains services it does not deliver.', 'Use text labels for platforms unless you have permission to use a logo.', 'Publish results only when they are verified and approved.'),

    h2('Services that relate to this kind of project'),
    p('Future Kart\u2019s operational services are its own. Hello Pixel Media\u2019s creative and marketing services that relate to content like this are:'),
    ul('[Social media marketing](/services/social-media-marketing): planning and publishing educational content and reels.', '[Cinematic video production](/services/video-production): scripting, filming and editing explainers and brand videos.', '[Website design and development](/services/web-development): a clear place to explain services in detail.', '[Meta Ads](/services/meta-ads) and [Google Ads](/services/google-ads): paid reach for relevant audiences.', '[SEO](/services/seo): content that answers the questions business owners search for.'),
    p('For more on how different kinds of businesses can use social channels, read [Why Social Media Marketing Is Important in 2027](/blog/why-social-media-marketing-is-important-2027).'),
  ],
};
