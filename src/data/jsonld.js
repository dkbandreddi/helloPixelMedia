// JSON-LD built only from approved, verified data (site.js, the service registry). No ratings, reviews, prices, street addresses or awards.
import { site } from './site.js';

const abs = (p) => site.url + p;
export const organizationLd = {
  '@type': 'Organization', '@id': `${site.url}/#organization`, name: site.name, url: `${site.url}/`, logo: abs(site.logo),
  email: site.email, telephone: site.phones[0].href.replace('tel:', ''), sameAs: [site.instagram, site.facebook, site.linkedin],
};

// Homepage: the organisation and the website. index.html carries the same graph for the shell; usePage owns the block (data-page-ld) from then on, so it is replaced, not duplicated.
export const homeLd = {
  '@context': 'https://schema.org',
  '@graph': [organizationLd, { '@type': 'WebSite', '@id': `${site.url}/#website`, url: `${site.url}/`, name: site.name, publisher: { '@id': organizationLd['@id'] } }],
};

// FAQPage is deliberately not emitted: Google limits FAQ rich results to authoritative government and health sites, so it would add markup with no eligible benefit.
export const serviceLd = (s) => ({
  '@context': 'https://schema.org',
  '@graph': [
    organizationLd,
    {
      '@type': 'Service', '@id': `${abs(s.canonicalPath)}#service`, name: s.title, serviceType: s.title, description: s.metaDescription,
      url: abs(s.canonicalPath), provider: { '@id': organizationLd['@id'] },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Services', item: abs('/services') },
        { '@type': 'ListItem', position: 3, name: s.title, item: abs(s.canonicalPath) },
      ],
    },
  ],
});

// Blog: BlogPosting + BreadcrumbList from the visible article. Dates and image are included only when they exist (no invented dates); the author is the organisation.
export const articleLd = (a, path, categoryName, imageSrc) => ({
  '@context': 'https://schema.org',
  '@graph': [
    organizationLd,
    {
      '@type': 'BlogPosting', '@id': `${abs(path)}#article`, headline: a.title, description: a.metaDescription, url: abs(path), mainEntityOfPage: abs(path),
      articleSection: categoryName, inLanguage: 'en', author: { '@id': organizationLd['@id'] }, publisher: { '@id': organizationLd['@id'] },
      ...(a.publishedAt ? { datePublished: a.publishedAt } : {}), ...(a.modifiedAt ? { dateModified: a.modifiedAt } : {}), ...(imageSrc ? { image: abs(imageSrc) } : {}),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Blogs', item: abs('/blog') },
        { '@type': 'ListItem', position: 3, name: a.title, item: abs(path) },
      ],
    },
  ],
});

// Overview pages (/about, /blog, /services): the page itself plus its breadcrumb.
export const pageLd = (type, name, description, path, crumb) => ({
  '@context': 'https://schema.org',
  '@graph': [
    organizationLd,
    { '@type': type, '@id': `${abs(path)}#page`, url: abs(path), name, description, inLanguage: 'en', publisher: { '@id': organizationLd['@id'] } },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: crumb, item: abs(path) },
      ],
    },
  ],
});
