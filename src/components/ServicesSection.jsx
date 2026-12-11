import SectionHeader from './SectionHeader.jsx';
import { serviceCategories } from '../data/services.js';

// Native <details name="services"> gives an accessible, keyboard and touch friendly accordion with no JS.
export default function ServicesSection() {
  return (
    <section className="sec services" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <SectionHeader id="services-title" label="Our services" title="Everything your brand needs to grow.">
          From search to screen, we combine creativity, technology and data-driven strategies to bring every aspect of your digital presence under one roof.
        </SectionHeader>
        {serviceCategories.map(cat => (
          <div className="svc-cat" key={cat.id}>
            <h3 className="svc-cat-title"><span>{cat.number}</span>{cat.title}</h3>
            <div className="svc-list">
              {cat.services.map((s, i) => (
                <details className="svc" name="services" key={s.title} open={cat.id === 'digital' && i === 0}>
                  <summary>{s.title}</summary>
                  <p>{s.text}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
