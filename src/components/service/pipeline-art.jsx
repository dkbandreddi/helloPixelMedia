import { Grad, Slab } from './ads-sculptures.jsx';

// Google Ads Section 04: seven miniature glass-tile symbols (viewBox 64 x 64), simpler than the Section 02 sculptures: a glass tile (rear slab, graduated face,
// directional edge) with a lavender line symbol and one gold accent each. Decorative; the stage heading and description carry the meaning. One shared <Defs>.
const P = 'pl';
export const Defs = () => <svg className="sc-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs><Grad p={P} /></defs></svg>;
const Tile = ({ children }) => (
  <svg className="pl-svg" viewBox="0 0 64 64" focusable="false" aria-hidden="true">
    <Slab p={P} x={6} y={6} w={50} h={50} r={13} rear={3} />
    {children}
  </svg>
);
const Gold = ({ d, ...r }) => <path className="pl-g" d={d} {...r} />;

const SYMBOLS = [
  /* 01 research lens */ <><circle className="pl-s" cx="29" cy="28" r="11" /><path className="pl-s" d="M24 25a6 6 0 0 1 5-4" /><Gold d="M37 36l9 9" /></>,
  /* 02 targeting rings + audience nodes */ <><circle className="pl-s" cx="31" cy="31" r="15" /><circle className="pl-s" cx="31" cy="31" r="7.500" /><circle className="pl-n" cx="31" cy="31" r="3" /><circle className="pl-d" cx="43" cy="20" r="2.200" /><circle className="pl-d" cx="19" cy="39" r="2.200" /><circle className="pl-d" cx="40" cy="43" r="2.200" /></>,
  /* 03 campaign hierarchy */ <><rect className="pl-b" x="24" y="15" width="16" height="9" rx="2.500" /><path className="pl-s" d="M32 24v6M20 30h24M20 30v6M44 30v6" /><rect className="pl-b" x="13" y="36" width="14" height="9" rx="2.500" /><rect className="pl-bg" x="37" y="36" width="14" height="9" rx="2.500" /></>,
  /* 04 creative panel */ <><rect className="pl-b" x="14" y="16" width="36" height="26" rx="4" /><path className="pl-s" d="M14 38l10-9 8 6 6-5 12 9" /><circle className="pl-n" cx="41" cy="24" r="3.200" /><path className="pl-s" d="M18 47h18" /></>,
  /* 05 conversion measurement nodes */ <><path className="pl-s" d="M18 40L31 22l15 14" /><circle className="pl-d" cx="18" cy="40" r="3.500" /><circle className="pl-n" cx="31" cy="22" r="4.200" /><circle className="pl-d" cx="46" cy="36" r="3.500" /></>,
  /* 06 optimisation controls */ <><path className="pl-s" d="M20 15v34M32 15v34M44 15v34" /><rect className="pl-b" x="15.500" y="22" width="9" height="6" rx="2" /><rect className="pl-bg" x="27.500" y="34" width="9" height="6" rx="2" /><rect className="pl-b" x="39.500" y="19" width="9" height="6" rx="2" /></>,
  /* 07 reporting document */ <><path className="pl-b" d="M19 14h19l7 7v29H19z" /><path className="pl-s" d="M38 14v7h7M24 41v-5M31 41v-9M38 41v-6" /><Gold d="M24 29h14" /></>,
];
export const SYMBOL_ART = SYMBOLS.map((c, i) => function Symbol() { return <Tile key={i}>{c}</Tile>; });
