import { useCallback, useEffect, useRef } from 'react';
import { gsap } from '../lib/gsapSetup';

export default function ProjectModal({ project, onClose }) {
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closingRef = useRef(false);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !modalRef.current) {
      onClose();
      return;
    }

    closingRef.current = true;
    gsap.to(modalRef.current, {
      opacity: 0,
      y: 30,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });
  }, [onClose]);

  useEffect(() => {
    if (!project) return;
    closingRef.current = false;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced || !modalRef.current) return;
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' }
      );
      gsap.from(modalRef.current.querySelectorAll('.modal-inner > *'), {
        y: 22,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        delay: 0.1,
        ease: 'power3.out',
      });
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      ctx.revert();
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, handleClose]);

  if (!project) return null;

  return (
    <div className="modal open" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="mTitle">
      <button
        ref={closeBtnRef}
        className="x"
        type="button"
        aria-label="Close project details"
        onClick={handleClose}
      >
        ✕
      </button>

      <div className="modal-inner">
        <div style={{ display: 'flex', gap: '.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="status-badge">
            {project.num} · {project.tag}
          </span>
          {project.link ? (
            <a
              className="status-badge status-live"
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="live-ping-dot" />
              Live on Web ↗
            </a>
          ) : (
            <span className="private-badge">Internal / Case Study</span>
          )}
        </div>

        <h3 id="mTitle">{project.title}</h3>
        <p>{project.sum}</p>

        <div className="tg">
          {project.stack.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>

        <div className="modal-highlights">
          <h4>Key Highlights</h4>
          <ul>
            {project.pts.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>

        {project.link && (
          <div style={{ marginTop: '2rem' }}>
            <a
              className="btn btn-live"
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Live Project ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
