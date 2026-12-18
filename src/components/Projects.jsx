import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

export default function Projects({ onSelectProject, reducedMotion }) {
  const secRef = useRef(null);
  const trackWrapRef = useRef(null);
  const trackRef = useRef(null);
  const [curIdx, setCurIdx] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, startTx: 0, tx: 0, moved: false });

  const total = PROJECTS.length;

  const getStepSize = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 400;
    const firstCard = track.querySelector('.card');
    if (!firstCard) return 400;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.gap || '40') || 40;
    return firstCard.offsetWidth + gap;
  }, []);

  const getMaxScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    return Math.max(0, track.scrollWidth - window.innerWidth + window.innerWidth * 0.06);
  }, []);

  const slideTo = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(total - 1, idx));
      setCurIdx(clamped);
      if (window.innerWidth <= 900 || !trackWrapRef.current) return;
      const step = getStepSize();
      const max = getMaxScroll();
      const targetX = -Math.min(max, clamped * step);
      dragRef.current.tx = targetX;
      gsap.to(trackWrapRef.current, {
        x: targetX,
        duration: 0.7,
        ease: 'power3.out',
      });
    },
    [total, getStepSize, getMaxScroll]
  );

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth <= 900 && trackWrapRef.current) {
        gsap.set(trackWrapRef.current, { x: 0 });
        dragRef.current.tx = 0;
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (reducedMotion || !secRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.proj .ph > *', {
        y: 30,
        opacity: 0,
        duration: 0.75,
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

  /* Pointer drag on desktop track */
  function handlePointerDown(e) {
    if (window.innerWidth <= 900 || e.target.closest('a, button')) return;
    dragRef.current.active = true;
    dragRef.current.startX = e.clientX;
    dragRef.current.startTx = dragRef.current.tx;
    dragRef.current.moved = false;
  }

  function handlePointerMove(e) {
    if (!dragRef.current.active || !trackWrapRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragRef.current.moved = true;
      document.body.classList.add('is-dragging-card');
    }
    const max = getMaxScroll();
    const nextTx = Math.max(-max, Math.min(0, dragRef.current.startTx + dx));
    dragRef.current.tx = nextTx;
    gsap.set(trackWrapRef.current, { x: nextTx });
    const step = getStepSize();
    setCurIdx(Math.max(0, Math.min(total - 1, Math.round(-nextTx / step))));
  }

  function handlePointerUp() {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setTimeout(() => document.body.classList.remove('is-dragging-card'), 40);
  }

  function handleCardMove(e) {
    if (window.innerWidth <= 900 || reducedMotion) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    gsap.to(el, {
      rotationX: (0.5 - y) * 7,
      rotationY: (x - 0.5) * 9,
      transformPerspective: 900,
      duration: 0.3,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  }

  function handleCardLeave(e) {
    gsap.to(e.currentTarget, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  }

  const progressScale = (curIdx + 1) / total;

  return (
    <section className="proj" id="work" ref={secRef}>
      <div className="ph">
        <div>
          <span className="eyebrow">// 03 · SELECTED WORK</span>
          <h2 className="big">
            Things I&apos;ve <span className="grad">built</span>
          </h2>
        </div>

        <div className="ph-side">
          <div className="track-counter">
            <span className="cur-idx">{String(curIdx + 1).padStart(2, '0')}</span>
            <span className="sep">/</span>
            <span className="total-idx">{String(total).padStart(2, '0')}</span>
          </div>
          <div className="track-nav">
            <button
              type="button"
              className="nav-btn"
              aria-label="Previous project"
              disabled={curIdx === 0}
              onClick={() => slideTo(curIdx - 1)}
            >
              ←
            </button>
            <button
              type="button"
              className="nav-btn"
              aria-label="Next project"
              disabled={curIdx === total - 1}
              onClick={() => slideTo(curIdx + 1)}
            >
              →
            </button>
          </div>
          <div className="pbar">
            <b style={{ transform: `scaleX(${progressScale})`, transition: 'transform .45s ease' }} />
          </div>
        </div>
      </div>

      <div
        className="track-container"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <button
          type="button"
          className="track-arrow track-arrow-prev"
          aria-label="Previous project"
          disabled={curIdx === 0}
          onClick={() => slideTo(curIdx - 1)}
        >
          ←
        </button>
        <button
          type="button"
          className="track-arrow track-arrow-next"
          aria-label="Next project"
          disabled={curIdx === total - 1}
          onClick={() => slideTo(curIdx + 1)}
        >
          →
        </button>

        <div className="track-wrap" ref={trackWrapRef}>
          <div className="track" ref={trackRef} onPointerDown={handlePointerDown}>
            {PROJECTS.map((project, idx) => (
              <article
                key={project.title}
                className="card"
                data-cur="OPEN"
                tabIndex={0}
                onPointerMove={handleCardMove}
                onPointerLeave={handleCardLeave}
                onClick={() => {
                  if (!dragRef.current.moved) onSelectProject(project);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProject(project);
                  }
                }}
              >
                <div className="vis">
                  <div className="mask">
                    <div
                      className="art"
                      style={{ '--h1': project.h1, '--h2': project.h2 }}
                    >
                      <span className="bg">{project.num}</span>
                      <div className="art-center">
                        <span className="art-sub">{project.tag}</span>
                        <span className="art-title">{project.title}</span>
                      </div>
                      <div className="art-overlay" />
                      <span className="art-badge">
                        {project.stack.slice(0, 2).join(' · ')}
                      </span>
                    </div>
                  </div>
                  <div className="shine" />
                  <span className="tag" style={{ top: '16px', right: '16px' }}>
                    {project.stack[0]}
                  </span>
                </div>

                <div className="meta">
                  <div className="meta-row">
                    <span className="num">{project.num}</span>
                    <span className="cat">{project.tag}</span>
                    {project.link ? (
                      <a
                        className="card-live-pill"
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="live-ping-dot" />
                        LIVE ↗
                      </a>
                    ) : (
                      <span className="meta-status">Case Study</span>
                    )}
                  </div>
                  <h3 className="card-h3">{project.title}</h3>
                  <p className="card-p">{project.sum}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <div className="track-hint-bar">
        <div className="track-hint">
          <span>
            <b>Drag</b> or use arrows to browse · <b>Click any card</b> for full details
          </span>
        </div>
        <button
          type="button"
          className="slide-cta-pill"
          onClick={() => onSelectProject(PROJECTS[curIdx])}
        >
          Inspect {PROJECTS[curIdx].title} ↗
        </button>
      </div>
    </section>
  );
}
