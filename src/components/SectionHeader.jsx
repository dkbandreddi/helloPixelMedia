export default function SectionHeader({ label, title, children, id }) {
  return (
    <header className="sec-head">
      <p className="eyebrow">{label}</p>
      <h2 id={id}>{title}</h2>
      {children && <p className="sec-lede">{children}</p>}
    </header>
  );
}
