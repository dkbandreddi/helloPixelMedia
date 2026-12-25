# Blog approvals (private; moved out of src/ on 2026-12-24, not part of the website)

The claims per article are in `claims-register.json`. This is the previous inventory, kept verbatim; `media-rights.md` and `claims-approval-checklist.md` hold the current position.

```js
import { articles } from '../articles.js';
import { ARTICLE_MEDIA } from './media.js';

// Central approval and claims inventory for the blog. Nothing here is rendered on the site. It lists what must be confirmed before any article is published.
export const APPROVALS = [
  { item: 'Client name publication permission', clients: 'OSJ Aesthetic Solutions, Steel Group, Future Kart Solutions', status: 'pending' },
  { item: 'Client logo permission', clients: 'none used; text names only', status: 'not needed until a logo is used' },
  { item: 'Actual project scope as described', clients: 'all three', status: 'pending' },
  { item: 'Client photographs, presentation frames, social post designs', clients: 'none used', status: 'not needed until used' },
  { item: 'Patient or individual consent', clients: 'OSJ (doctor appearances in content; no patient images used)', status: 'pending for any future patient or doctor imagery' },
  { item: 'Video and social media post usage rights', clients: 'none embedded', status: 'not needed until used' },
  { item: 'Third-party trademarks', clients: 'Amazon, Flipkart, Blinkit, Swiggy Instamart, Zepto, Instagram, Facebook, LinkedIn, YouTube, Pinterest named as text only; no logos', status: 'text-only; confirm Future Kart is comfortable with platform names' },
  { item: 'Confidential business information', clients: 'Steel Group (no company facts stated), Future Kart (no figures stated)', status: 'pending' },
  { item: 'Verified project outcomes', clients: 'all three', status: 'none published; none exist in the source' },
  { item: 'Contact details match site configuration', clients: 'HPM', status: 'checked: phones, email and Instagram match src/data/site.js (see report)' },
];
```
