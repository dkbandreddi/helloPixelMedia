import SectionHeader from './SectionHeader.jsx';
import { processSteps } from '../data/process.js';

export default function ProcessSection() {
  return (
    <section className="sec process" id="process" aria-labelledby="process-title">
      <div className="wrap process-grid">
        <div className="process-intro">
          <SectionHeader id="process-title" label="Our process" title="From the first conversation to meaningful growth.">
            A thoughtful, six-stage approach that transforms business objectives into creative execution and continuous improvement.
          </SectionHeader>
        </div>
        <ol className="steps">
          {processSteps.map((s, i) => (
            <li key={s.title}>
              <span className="step-no">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
