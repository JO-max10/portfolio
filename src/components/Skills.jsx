import { useEffect, useRef } from 'react';
import { SKILL_BARS, SKILL_GROUPS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

function BadgeWatermark() {
  return (
    <span className="badge-wm" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export default function Skills({ reducedMotion }) {
  const secRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !secRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.skills .big, .skills .skill-group', {
        y: 34,
        opacity: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: secRef.current,
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.bars .bar-r b', {
        scaleX: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.bars',
          start: 'top 85%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="skills" id="skills" ref={secRef}>
      <div className="rot" aria-hidden="true" />
      <span className="eyebrow">// 02 · SKILLS &amp; TOOLS</span>
      <h2 className="big">
        Skills <span className="grad">&amp; tools</span>
      </h2>

      <div className="skills-groups">
        {SKILL_GROUPS.map((group) => (
          <div className="skill-group" key={group.label}>
            <span className="skill-group-label">{group.label}</span>
            <div className="badges">
              {group.items.map((item, idx) => (
                <div
                  className="badge"
                  key={item}
                  style={{ '--i': idx }}
                >
                  <span className="badge-label">{item}</span>
                  <BadgeWatermark />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bars">
        {SKILL_BARS.map((bar) => (
          <div className="bar-r" key={bar.name}>
            <span>{bar.name}</span>
            <div>
              <b style={{ '--w': `${bar.pct}%` }} />
            </div>
            <span className="mono" style={{ color: 'var(--b)', textAlign: 'right' }}>
              {bar.pct}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
