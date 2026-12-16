// Presentation data for Google Ads sections 03 to 06 (ids, eyebrows, headings, the seven-to-six benefit mapping). The page copy itself stays in
// google-ads-content.js (the client's document); nothing here is new claim text, only how the source is grouped and labelled.
export const ADS_VIEW = {
  advantage: {
    id: 'performance-advantage',
    eyebrow: 'THE PERFORMANCE ADVANTAGE',
    heading: 'Six Dimensions of Growth.',
    // card heading, and the indexes of the source benefits it carries (benefits 01 "Reach High-Intent Customers" and 04 "Target Your Ideal Audience" share one card)
    cards: [
      { title: 'Precision Targeting', from: [0, 3] },
      { title: 'Quality Leads', from: [1] },
      { title: 'Faster Visibility', from: [2] },
      { title: 'Budget Control', from: [4] },
      { title: 'Measurable Performance', from: [5] },
      { title: 'Sales & Conversions', from: [6] },
    ],
    whyEyebrow: 'THE HPM ADVANTAGE',
    whyHeading: 'More Than Campaign Management.',
    industriesHeading: 'Built Around Your Business.',
  },
  pipeline: { id: 'campaign-pipeline', eyebrow: 'OUR CAMPAIGN PROCESS', heading: 'From Strategy to Performance.' },
  faq: { id: 'google-ads-faq', eyebrow: 'FREQUENTLY ASKED QUESTIONS', title: 'Everything You Need to Know About Google Ads.' },
  activation: { id: 'campaign-activation', eyebrow: 'CAMPAIGN ACTIVATION' },
};
