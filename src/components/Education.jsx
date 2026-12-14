import { useRevealRef } from '../hooks/usePortfolioHooks';

export default function Education() {
  const headRef = useRevealRef();
  const card1Ref = useRevealRef();
  const card2Ref = useRevealRef();
  const card3Ref = useRevealRef();

  return (
    <section className="sec" id="education" data-sec>
      <div className="wrap">
        <div className="sec-head reveal reveal-left" ref={headRef}>
          <p className="kicker">// education</p>
          <h2>Learning, formally and otherwise.</h2>
        </div>
        <div className="trio">
          <div className="panel reveal reveal-left" ref={card1Ref}>
            <p className="label">Degree</p>
            <h3>Bachelor of Computer Applications</h3>
            <p>College of Commerce, Kannur</p>
            <p>2025</p>
          </div>
          <div className="panel reveal reveal-flip" ref={card2Ref} style={{ '--d': '.1s' }}>
            <p className="label">Certification</p>
            <h3>Python Full Stack Development</h3>
          </div>
          <div className="panel reveal reveal-right" ref={card3Ref} style={{ '--d': '.2s' }}>
            <p className="label">Languages</p>
            <ul>
              <li>English</li>
              <li>Malayalam</li>
              <li>Hindi</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
