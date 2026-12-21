import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useReveal } from '../lib/reveal.js';
import { useReducedMotion } from '../lib/useReducedMotion.js';
import { createContactFx } from '../lib/contactFx.js';
import { contact, site } from '../data/contact.js';
import MaskedHeading from './reactbits/MaskedHeading.jsx';
import ContactPhone from './ContactPhone.jsx';
import { ICONS, IconArrow } from './ContactIcons.jsx';

const Body = ({ c }) => {
  const Icon = ICONS[c.id];
  return (<>
    <span className="ct-ico" aria-hidden="true"><Icon /></span>
    <span className="ct-txt"><b>{c.title}</b><span>{c.text}</span></span>
    <span className="ct-go" aria-hidden="true"><IconArrow /></span>
    {/* The accessible name is the visible title and text (WCAG 2.5.3); only the extra detail the old aria-label carried is added, off-screen. */}
    {(c.detail || c.external) && <span className="sr-only"> {c.detail}{c.external ? ' (opens in a new tab)' : ''}</span>}
  </>);
};

// Call Us has two numbers, so it is a button that opens a small chooser of two real tel: links; the other three are plain links.
function CallCard({ c }) {
  const [open, setOpen] = useState(false), box = useRef(null), first = useRef(null), btn = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    first.current?.focus();
    const away = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="ct-in" ref={box}>
      <button type="button" className="ct-card" data-id="call" ref={btn} aria-expanded={open} aria-controls="ct-nums" aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}><Body c={c} /></button>
      <div className="ct-nums" id="ct-nums" role="group" aria-label="Choose a number to call" hidden={!open}>
        {c.phones.map((p, i) => <a key={p.href} href={p.href} ref={i ? null : first} className="ct-num">{p.label}</a>)}
      </div>
    </div>
  );
}

function Card({ c }) {
  return (
    <div className="ct-in">
      <a className="ct-card" data-id={c.id} href={c.href}
        {...(c.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}><Body c={c} /></a>
    </div>
  );
}

// Fallback for visitors without a mail app or browser mail handler: the mailto card above stays the primary action.
function CopyEmail() {
  const [msg, setMsg] = useState(''), addr = useRef(null);
  const say = (t) => { setMsg(''); setTimeout(() => setMsg(t), 60); }; // clear first so a repeated message is announced again
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); say('Email address copied.'); }
    catch { // no clipboard access (permission, insecure context, old browser): select the address so Ctrl/Cmd+C works
      const r = document.createRange(); r.selectNodeContents(addr.current); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      say('Could not copy automatically. The address is selected: press Ctrl+C or Cmd+C.');
    }
  };
  return (
    <div className="ct-fallback">
      <p>No email app opening? Use this address: <span className="ct-addr" ref={addr}>{site.email}</span></p>
      <button type="button" className="ct-copy" onClick={copy}>Copy email address</button>
      <p className="ct-copy-msg" role="status">{msg}</p>
    </div>
  );
}

const Slot = ({ c }) => <li className="ct-slot" data-id={c.id}>{c.id === 'call' ? <CallCard c={c} /> : <Card c={c} />}</li>;
// One optical fibre per card: resting glow + core, a hot copy shown while selected, the travelling pulse (halo, three trail layers, core) and a spark at the card.
const LAYERS = ['halo', 't3', 't2', 't1', 'core'];
const Path = ({ id }) => (
  <g data-p={id}>
    <path className="ct-fib-glow" pathLength="1" /><path className="ct-fib" pathLength="1" />
    <g className="ct-hot"><path className="ct-hot-glow" pathLength="1" /><path className="ct-hot-core" pathLength="1" /></g>
    {[0, 1, 2].map((k) => <g key={k} className="ct-pulse" data-k={k}>{LAYERS.map((l) => <path key={l} className={`pl-${l}`} data-l={l} pathLength="1000" />)}</g>)}
    <circle className="ct-origin" r="16" fill="url(#ct-spark)" />
  </g>
);

export default function ContactHub() {
  const root = useRef(null), fx = useRef(null);
  const reduced = useReducedMotion();
  useReveal(root, { reduced, steps: [{ sel: '.eyebrow', at: 0 }, { sel: '.sec-lede', at: 0.3 }] });
  useLayoutEffect(() => { fx.current = createContactFx(root.current, { reduced }); return () => fx.current.dispose(); }, [reduced]);
  const [call, email, wa, ig] = contact;
  return (
    <section className="sec contact" id="contact" aria-labelledby="contact-title" ref={root}>
      <div className="wrap">
        <div className="ct-panel lg lg--contact">
          <header className="ct-head">
            <p className="eyebrow">Let&rsquo;s connect</p>
            <MaskedHeading tag="h2" id="contact-title" text="Great things begin with hello." accent="hello." />
            <p className="sec-lede">Have a project in mind, a question, or just want to chat? We&rsquo;d love to hear from you.</p>
          </header>
          <div className="ct-stage">
            <svg className="ct-links" aria-hidden="true" focusable="false">
              <defs><radialGradient id="ct-spark"><stop offset="0" stopColor="#f5f3ff" /><stop offset=".35" stopColor="#c4b5fd" stopOpacity=".7" /><stop offset="1" stopColor="#8b5cf6" stopOpacity="0" /></radialGradient></defs>{contact.map((c) => <Path key={c.id} id={c.id} />)}</svg>
            <ul className="ct-col ct-col--l" aria-label="Contact Hello Pixel Media"><Slot c={call} /><Slot c={email} /></ul>
            <ContactPhone />
            <ul className="ct-col ct-col--r" aria-label="Message Hello Pixel Media"><Slot c={wa} /><Slot c={ig} /></ul>
          </div>
          <CopyEmail />
        </div>
      </div>
    </section>
  );
}
