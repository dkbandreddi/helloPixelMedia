import FaqAccordion from './FaqAccordion.jsx';
import FaqComparison from './FaqComparison.jsx';
import CampaignActivation from './CampaignActivation.jsx';
import './support.css';

// Google Ads Sections 05 and 06 in one lazy chunk: the shared FAQ accordion (all ten source questions, the paid-vs-organic comparison inside the last answer)
// and the Campaign Activation call to action.
export default function GoogleAdsClosing({ hero }) {
  const last = hero.faq.items.length - 1;
  return (
    <>
      <FaqAccordion data={hero.faq} extras={{ [last]: <FaqComparison data={hero.faq.comparison} /> }} />
      <CampaignActivation data={hero.activation} />
    </>
  );
}
