import { useMemo, useRef, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { useRevealRef } from '../hooks/usePortfolioHooks';

function TiltCard({ children, className, style }) {
  const cardRef = useRef(null);

  function handleMove(e) {
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
    el.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
    el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
  }

  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }

  return (
    <article
      ref={cardRef}
      className={className}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </article>
  );
}

export default function Projects({ onSelectProject }) {
  const [activeTag, setActiveTag] = useState('All');
  const headRef = useRevealRef();
  const tabsRef = useRevealRef();
  const gridRef = useRevealRef();

  const tags = useMemo(() => {
    const uniq = ['All'];
    PROJECTS.forEach((p) => {
      if (!uniq.includes(p.tag)) uniq.push(p.tag);
    });
    return uniq;
  }, []);

  const filtered = useMemo(
    () => PROJECTS.filter((p) => activeTag === 'All' || p.tag === activeTag),
    [activeTag]
  );

  return (
    <section className="sec" id="projects" data-sec>
      <div className="wrap">
        <div className="sec-head reveal reveal-left" ref={headRef}>
          <p className="kicker">// projects</p>
          <h2>Things I&apos;ve built.</h2>
        </div>
        <div className="tabs reveal" ref={tabsRef} role="group" aria-label="Filter projects by area">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tab"
              aria-pressed={activeTag === tag}
              onClick={() => setActiveTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
        <div className="grid" ref={gridRef}>
          {filtered.map((project, i) => (
            <div
              key={`${activeTag}-${project.title}`}
              className="cell"
              style={{ '--d': `${(i * 0.07).toFixed(2)}s` }}
            >
              <TiltCard className="card panel">
                <span className="tag">{project.tag}</span>
                <h3>
                  <button
                    className="card-btn"
                    type="button"
                    onClick={(e) => onSelectProject(project, e.currentTarget)}
                  >
                    {project.title}
                  </button>
                </h3>
                <p>{project.sum}</p>
                <span className="more" aria-hidden="true">
                  View details →
                </span>
              </TiltCard>
            </div>
          ))}
          <div
            key={`${activeTag}-cta`}
            className="cell"
            style={{ '--d': `${(filtered.length * 0.07).toFixed(2)}s` }}
          >
            <a className="card panel cta-card" href="#contact">
              <span className="tag">Next</span>
              <h3>Have a project in mind?</h3>
              <p>Tell me what you want to build.</p>
              <span className="more">Get in touch →</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
