import { useEffect, useMemo, useRef, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useGsapHead } from '../hooks/usePortfolioHooks';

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
    el.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    gsap.to(el, {
      rotationX: (0.5 - y) * 10,
      rotationY: (x - 0.5) * 12,
      y: -6,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    gsap.to(el, {
      rotationX: 0,
      rotationY: 0,
      y: 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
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
  const secRef = useRef(null);
  const headRef = useRef(null);
  const tabsRef = useRef(null);
  const gridRef = useRef(null);

  useGsapHead(headRef);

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

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !tabsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(tabsRef.current, {
        y: 24,
        opacity: 0,
        duration: 0.65,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: tabsRef.current,
          start: 'top 86%',
          once: true,
        },
      });
    }, secRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !gridRef.current) return;

    const ctx = gsap.context(() => {
      const cells = gridRef.current.querySelectorAll('.cell');
      if (!cells.length) return;

      gsap.fromTo(
        cells,
        {
          opacity: 0,
          y: 44,
          x: (i) => (i % 3 === 0 ? -34 : i % 3 === 2 ? 34 : 0),
          scale: 0.91,
          rotateX: 10,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          transformPerspective: 900,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );

      const texts = gridRef.current.querySelectorAll('.card .tag, .card h3, .card p, .card .more');
      gsap.fromTo(
        texts,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.52,
          stagger: 0.025,
          delay: 0.1,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeTag]);

  return (
    <section className="sec" id="projects" data-sec ref={secRef}>
      <div className="wrap">
        <div className="sec-head" ref={headRef}>
          <p className="kicker">// projects</p>
          <h2>Things I&apos;ve built.</h2>
        </div>
        <div className="tabs" ref={tabsRef} role="group" aria-label="Filter projects by area">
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
          {filtered.map((project) => (
            <div key={`${activeTag}-${project.title}`} className="cell">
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
          <div key={`${activeTag}-cta`} className="cell">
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
