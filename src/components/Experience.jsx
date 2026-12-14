import { EXPERIENCE_POINTS } from '../data/portfolioData';
import { useRevealRef } from '../hooks/usePortfolioHooks';

export default function Experience({ monthsAtEsta }) {
  const headRef = useRevealRef();
  const jobRef = useRevealRef();
  const tenureText =
    'June 2026 to present' +
    (monthsAtEsta > 0 ? ` · ${monthsAtEsta} ${monthsAtEsta === 1 ? 'month' : 'months'}` : '');

  return (
    <section className="sec" id="experience" data-sec>
      <div className="wrap">
        <div className="sec-head reveal reveal-left" ref={headRef}>
          <p className="kicker">// experience</p>
          <h2>Where I work now.</h2>
        </div>
        <article className="panel job reveal reveal-flip" ref={jobRef}>
          <div className="job-top">
            <div>
              <h3>Software Developer</h3>
              <p className="job-co">Esta Enterprises Private Limited</p>
            </div>
            <span className="when">
              <i className="live" aria-hidden="true" />
              <span>{tenureText}</span>
            </span>
          </div>
          <ul className="ticks">
            {EXPERIENCE_POINTS.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}
