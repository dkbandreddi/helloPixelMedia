import WhyCards from './WhyCards.jsx';
import FaqAccordion from './FaqAccordion.jsx';
import RelatedServices from './RelatedServices.jsx';
import ContactCta from './ContactCta.jsx';
import './support.css';

// Sections 5-8 of a service page, one lazy chunk. Each block renders only if the service supplies its content (src/data/services.js, HERO.<id>.why|faq|related|contact).
export default function SupportSections({ hero }) {
  return (
    <>
      {hero.why && <WhyCards data={hero.why} />}
      {hero.faq && <FaqAccordion data={hero.faq} />}
      {hero.related && <RelatedServices data={hero.related} />}
      {hero.contact && <ContactCta data={hero.contact} />}
    </>
  );
}
