import { useEffect, useRef, useState } from 'react';
import { site } from '../../data/site.js';
import { articlePath, isPublished } from '../../data/articles.js';

// Share controls with no SDKs, trackers or counts. Published articles share their canonical address; drafts share the address currently open (a preview).
// Native share appears only where the browser has it; copy falls back to a temporary field where the Clipboard API is blocked.
export default function ShareBar({ article }) {
  const [native, setNative] = useState(false), [msg, setMsg] = useState(''), timer = useRef(0);
  useEffect(() => { setNative(typeof navigator.share === 'function'); return () => clearTimeout(timer.current); }, []);
  const url = () => (isPublished(article) ? site.url + articlePath(article) : location.href.split('#')[0]);
  const say = (t) => { setMsg(t); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 3000); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(url()); say('Link copied'); } catch {
      const f = Object.assign(document.createElement('textarea'), { value: url() }); f.setAttribute('readonly', ''); f.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(f); f.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* blocked */ } f.remove(); say(ok ? 'Link copied' : 'Could not copy. Copy the address from the browser bar.');
    }
  };
  const open = (href) => window.open(href, '_blank', 'noopener,noreferrer');
  return (
    <div className="bl-share" role="group" aria-label="Share this article">
      <button type="button" onClick={copy}>Copy link</button>
      {native && <button type="button" onClick={() => navigator.share({ title: article.title, url: url() }).catch(() => {})}>Share</button>}
      <button type="button" onClick={() => open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url())}`)}>LinkedIn<span className="sr-only"> (opens in a new tab)</span></button>
      <button type="button" onClick={() => open(`https://wa.me/?text=${encodeURIComponent(`${article.title} ${url()}`)}`)}>WhatsApp<span className="sr-only"> (opens in a new tab)</span></button>
      <span className="bl-share-msg" role="status" aria-live="polite">{msg}</span>
    </div>
  );
}
