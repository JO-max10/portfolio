import { useEffect, useMemo, useRef, useState } from 'react';
import { SKILLS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useGsapHead } from '../hooks/usePortfolioHooks';

export default function Skills() {
  const [activeGroup, setActiveGroup] = useState('All');
  const secRef = useRef(null);
  const headRef = useRef(null);
  const marqueeRef = useRef(null);
  const tabsRef = useRef(null);
  const chipsRef = useRef(null);

  useGsapHead(headRef);

  const allSkills = useMemo(
    () => SKILLS.flatMap((group) => group.items.map((name) => ({ g: group.g, n: name }))),
    []
  );
  const groups = useMemo(() => ['All', ...SKILLS.map((s) => s.g)], []);
  const visible = useMemo(
    () => (activeGroup === 'All' ? allSkills : allSkills.filter((s) => s.g === activeGroup)),
    [activeGroup, allSkills]
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from([marqueeRef.current, tabsRef.current], {
        y: 26,
        opacity: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: marqueeRef.current,
          start: 'top 86%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !chipsRef.current) return;

    const ctx = gsap.context(() => {
      const chips = chipsRef.current.querySelectorAll('.chip');
      if (!chips.length) return;
      gsap.fromTo(
        chips,
        {
          opacity: 0,
          y: 22,
          x: (i) => (i % 2 === 0 ? -24 : 24),
          scale: 0.88,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration: 0.55,
          stagger: 0.045,
          ease: 'back.out(1.5)',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: chipsRef.current,
            start: 'top 88%',
            once: true,
          },
        }
      );
    }, chipsRef);

    return () => ctx.revert();
  }, [activeGroup]);

  return (
    <section className="sec" id="skills" data-sec ref={secRef}>
      <div className="wrap">
        <div className="sec-head" ref={headRef}>
          <p className="kicker">// skills</p>
          <h2>The toolkit I reach for.</h2>
        </div>
        <div className="marquee" ref={marqueeRef} aria-hidden="true">
          <div className="track">
            {[...allSkills, ...allSkills].map((skill, idx) => (
              <span key={`${skill.n}-${idx}`}>{skill.n}</span>
            ))}
          </div>
        </div>
        <div className="tabs" ref={tabsRef} role="group" aria-label="Filter skills by area">
          {groups.map((g) => (
            <button
              key={g}
              type="button"
              className="tab"
              aria-pressed={activeGroup === g}
              onClick={() => setActiveGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="chips" ref={chipsRef} aria-live="polite">
          {visible.map((skill) => (
            <span key={`${activeGroup}-${skill.n}`} className="chip">
              {activeGroup === 'All' && <small>{skill.g}</small>}
              {skill.n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
