import { Link } from 'react-router';

// Google Ads FAQ 10 ("Can you manage both Google Ads and SEO?"): the source's paid-vs-organic comparison, shown inside the expanded answer as two compact lists
// and the source's closing approach, with the internal link to the SEO service page. Real markup in the static HTML (the panel is collapsed with visibility).
export default function FaqComparison({ data }) {
  return (
    <div className="fq-cmp">
      <h4 className="fq-cmp-h">{data.title}</h4>
      <p className="fq-cmp-lead">{data.lead}</p>
      <div className="fq-cmp-cols">
        <section aria-labelledby="fq-cmp-ads"><h5 id="fq-cmp-ads">Google Ads</h5><ul>{data.ads.map((t) => <li key={t}>{t}</li>)}</ul></section>
        <section aria-labelledby="fq-cmp-seo"><h5 id="fq-cmp-seo">SEO</h5><ul>{data.seo.map((t) => <li key={t}>{t}</li>)}</ul></section>
      </div>
      {data.approach.map((t) => <p key={t} className="fq-cmp-p">{t}</p>)}
      <p className="fq-cmp-p">Learn more about our <Link to={data.link.href}>{data.link.text}</Link> service.</p>
    </div>
  );
}
