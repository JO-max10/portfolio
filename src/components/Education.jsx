import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsapSetup';
import { useGsapHead } from '../hooks/usePortfolioHooks';

export default function Education() {
  const secRef = useRef(null);
  const headRef = useRef(null);
  const trioRef = useRef(null);

  useGsapHead(headRef);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !trioRef.current) return;

    const ctx = gsap.context(() => {
      const cards = trioRef.current.querySelectorAll('.panel');
      gsap.from(cards, {
        y: 38,
        x: (i) => (i === 0 ? -36 : i === 2 ? 36 : 0),
        scale: 0.92,
        rotateX: (i) => (i === 1 ? 12 : 0),
        opacity: 0,
        duration: 0.78,
        stagger: 0.12,
        ease: 'power3.out',
        transformPerspective: 900,
        clearProps: 'transform',
        scrollTrigger: {
          trigger: trioRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      const items = trioRef.current.querySelectorAll('.panel > *, .panel li');
      gsap.from(items, {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.05,
        delay: 0.12,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: trioRef.current,
          start: 'top 85%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="sec" id="education" data-sec ref={secRef}>
      <div className="wrap">
        <div className="sec-head" ref={headRef}>
          <p className="kicker">// education</p>
          <h2>Learning, formally and otherwise.</h2>
        </div>
        <div className="trio" ref={trioRef}>
          <div className="panel">
            <p className="label">Degree</p>
            <h3>Bachelor of Computer Applications</h3>
            <p>College of Commerce, Kannur</p>
            <p>2025</p>
          </div>
          <div className="panel">
            <p className="label">Certification</p>
            <h3>Python Full Stack Development</h3>
          </div>
          <div className="panel">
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
