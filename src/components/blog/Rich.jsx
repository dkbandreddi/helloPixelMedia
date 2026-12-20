import { Link } from 'react-router';
import { linkKind } from '../../lib/safeLink.js';

// Inline markup for article text: [label](/internal-route) | [label](https://external) (other targets render as plain text) | **strong**. Anything else is plain text, so content cannot inject markup.
const RE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
export default function Rich({ text }) {
  return text.split(RE).map((part, i) => {
    let m = part.match(/^\*\*([^*]+)\*\*$/);
    if (m) return <strong key={i}>{m[1]}</strong>;
    m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const kind = linkKind(m[2]);
    if (!kind) return m[1]; // unsupported target: the label only, never a link
    return kind === 'internal'
      ? <Link key={i} to={m[2]}>{m[1]}</Link>
      : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}<span className="sr-only"> (opens in a new tab)</span></a>;
  });
}
