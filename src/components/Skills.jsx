import { useMemo, useState } from 'react';
import { SKILLS } from '../data/portfolioData';
import { useRevealRef } from '../hooks/usePortfolioHooks';

export default function Skills() {
  const [activeGroup, setActiveGroup] = useState('All');
  const headRef = useRevealRef();
  const marqueeRef = useRevealRef();
  const tabsRef = useRevealRef();
  const chipsRef = useRevealRef();

  const allSkills = useMemo(
    () => SKILLS.flatMap((group) => group.items.map((name) => ({ g: group.g, n: name }))),
    []
  );
  const groups = useMemo(() => ['All', ...SKILLS.map((s) => s.g)], []);
  const visible = useMemo(
    () => (activeGroup === 'All' ? allSkills : allSkills.filter((s) => s.g === activeGroup)),
    [activeGroup, allSkills]
  );

  return (
    <section className="sec" id="skills" data-sec>
      <div className="wrap">
        <div className="sec-head reveal reveal-left" ref={headRef}>
          <p className="kicker">// skills</p>
          <h2>The toolkit I reach for.</h2>
        </div>
        <div className="marquee reveal" ref={marqueeRef} aria-hidden="true">
          <div className="track">
            {[...allSkills, ...allSkills].map((skill, idx) => (
              <span key={`${skill.n}-${idx}`}>{skill.n}</span>
            ))}
          </div>
        </div>
        <div className="tabs reveal" ref={tabsRef} role="group" aria-label="Filter skills by area">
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
          {visible.map((skill, i) => (
            <span
              key={`${activeGroup}-${skill.n}`}
              className="chip"
              style={{ '--d': `${(i * 0.04).toFixed(2)}s` }}
            >
              {activeGroup === 'All' && <small>{skill.g}</small>}
              {skill.n}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
