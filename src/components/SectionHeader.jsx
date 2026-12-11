import MaskedHeading from './reactbits/MaskedHeading.jsx';

export default function SectionHeader({ label, title, accent, children, id }) {
  return (
    <header className="sec-head">
      <p className="eyebrow">{label}</p>
      <MaskedHeading tag="h2" id={id} text={title} accent={accent} />
      {children && <p className="sec-lede">{children}</p>}
    </header>
  );
}
