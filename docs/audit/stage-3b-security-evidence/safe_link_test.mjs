// Run: node safe_link_test.mjs  (from the repo root). Checks linkKind() and every link target used by the current article data.
import { linkKind } from '../../../src/lib/safeLink.js';
import { readFileSync, readdirSync } from 'node:fs';
const cases = [
  ['/services/seo', 'internal'], ['/blog/x?a=1#h', 'internal'], ['https://support.google.com/youtube/answer/12220281', 'external'], ['https://einvoice.gst.gov.in/faqs', 'external'],
  ['javascript:alert(1)', null], ['JaVaScRiPt:alert(1)', null], [' javascript:alert(1)', null], ['java\tscript:alert(1)', null], ['java\nscript:alert(1)', null], ['\u0001javascript:alert(1)', null],
  ['data:text/html,<script>alert(1)</script>', null], ['vbscript:x', null], ['//evil.example', null], ['/\\evil.example', null], ['\\\\evil.example', null], ['/ /evil', null],
  ['http://insecure.example', null], ['ftp://x.example', null], ['mailto:a@b.c', null], ['tel:+911', null], ['blob:https://a/b', null], ['https://user:pw@evil.example', null], ['https://', null],
  ['relative/path', null], ['#hash', null], ['', null], [undefined, null], ['https://ok.example/a b', null], ['\u202ehttps://ok.example', null], ['&#106;avascript:alert(1)', null],
];
let bad = 0; for (const [i, w] of cases) { const g = linkKind(i); if (g !== w) { bad++; console.log('FAIL', JSON.stringify(i), 'got', g, 'want', w); } }
console.log(`${cases.length - bad}/${cases.length} fixed cases pass`);
const dir = 'src/data/articles', targets = [];
for (const f of readdirSync(dir)) for (const m of readFileSync(`${dir}/${f}`, 'utf8').matchAll(/\]\(([^)\s]+)\)/g)) targets.push([f, m[1]]);
const rej = targets.filter(([, t]) => !linkKind(t) && t !== 'url');
console.log(`article data: ${targets.length} link targets, ${rej.length} rejected`, rej);
process.exit(bad || rej.length ? 1 : 0);
