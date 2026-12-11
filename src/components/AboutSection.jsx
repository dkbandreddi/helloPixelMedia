import SectionHeader from './SectionHeader.jsx';

const principles = ['Strategy', 'Creativity', 'Production', 'Growth'];

export default function AboutSection() {
  return (
    <section className="sec about" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <SectionHeader id="about-title" label="About us" title="Creative minds. Strategic thinking. Meaningful growth." />
        <div className="about-grid">
          <div className="about-copy">
            <p>Hello Pixel Media is a creative digital marketing agency providing end-to-end solutions for businesses of all sizes.</p>
            <p>We combine customized strategies, creative storytelling, innovative marketing tools and digital production to help brands establish and grow their digital presence.</p>
            <p>From emerging startups to established enterprises, our approach is built around understanding each business and creating solutions that align with its goals.</p>
            <p className="where">Mumbai <span aria-hidden="true">&middot;</span> Bengaluru</p>
          </div>
          <div className="about-mv">
            <div><h3>Mission</h3><p>Empower businesses through innovative digital marketing solutions that strengthen brand presence, drive growth and deliver measurable results through creativity, strategy and technology.</p></div>
            <div><h3>Vision</h3><p>Become a leading global digital agency recognized for transforming brands through impactful storytelling, strategic marketing and innovative digital experiences.</p></div>
          </div>
        </div>
        <ol className="principles" aria-label="Our four principles">
          {principles.map((p, i) => <li key={p}><span>0{i + 1}</span>{p}</li>)}
        </ol>
      </div>
    </section>
  );
}
