import { useEffect, useRef } from 'react';
import { EXPERIENCE_POINTS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useGsapHead } from '../hooks/usePortfolioHooks';

export default function Experience({ monthsAtEsta }) {
  const secRef = useRef(null);
  const headRef = useRef(null);
  const jobRef = useRef(null);
  const tenureText =
    'June 2026 to present' +
    (monthsAtEsta > 0 ? ` · ${monthsAtEsta} ${monthsAtEsta === 1 ? 'month' : 'months'}` : '');

  useGsapHead(headRef);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !jobRef.current) return;

    const ctx = gsap.context(() => {
      const topLeft = jobRef.current.querySelector('.job-top > div');
      const topRight = jobRef.current.querySelector('.job-top .when');
      const ticks = jobRef.current.querySelectorAll('.ticks li');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: jobRef.current,
          start: 'top 84%',
          once: true,
        },
      });

      tl.from(jobRef.current, {
        y: 44,
        scale: 0.95,
        rotateX: 10,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        transformPerspective: 900,
        clearProps: 'transform',
      })
        .from(
          topLeft,
          { x: -24, y: 18, opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' },
          '-=0.5'
        )
        .from(
          topRight,
          { x: 24, y: 18, opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform' },
          '<'
        )
        .from(
          ticks,
          {
            y: 22,
            x: (i) => (i % 2 === 0 ? -20 : 20),
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          '-=0.35'
        );
    }, secRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="sec" id="experience" data-sec ref={secRef}>
      <div className="wrap">
        <div className="sec-head" ref={headRef}>
          <p className="kicker">// experience</p>
          <h2>Where I work now.</h2>
        </div>
        <article className="panel job" ref={jobRef}>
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
