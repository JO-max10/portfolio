import { useEffect, useRef } from 'react';
import { SERVICES } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

export default function Services({ reducedMotion }) {
  const secRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !secRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.sv-head > *, .sv-grid .sv-card, .sv-cta-bar', {
        y: 34,
        opacity: 0,
        duration: 0.78,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: secRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  function handleGlow(e) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--gx', `${((e.clientX - r.left) / r.width) * 100}%`);
    e.currentTarget.style.setProperty('--gy', `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  return (
    <section className="services" id="services" ref={secRef}>
      <div className="sv-head">
        <div>
          <span className="eyebrow">// 04 · WHAT I BUILD</span>
          <h2 className="big">
            End-to-end <span className="grad">craft</span>
          </h2>
        </div>
        <p className="sv-sub">
          From pixel-accurate React interfaces to structured Express APIs and MongoDB databases.
        </p>
      </div>

      <div className="sv-grid">
        {SERVICES.map((sv) => (
          <article className="sv-card" key={sv.num} onPointerMove={handleGlow}>
            <div className="sv-card-glow" />
            <div className="sv-card-top">
              <span className="sv-num">{sv.num}</span>
              <span className="sv-dot" />
            </div>
            <h3 className="sv-title">{sv.title}</h3>
            <p className="sv-desc">{sv.desc}</p>
            <span className="sv-meta">{sv.meta}</span>
          </article>
        ))}
      </div>

      <div className="sv-cta-bar">
        <div className="sv-cta-copy">
          <strong>Have a web app or product in mind?</strong>
          <span>Let&apos;s take it from UI concept to working full-stack software.</span>
        </div>
        <div className="sv-cta-actions">
          <a className="btn" href="#contact">
            Start a conversation →
          </a>
        </div>
      </div>
    </section>
  );
}
