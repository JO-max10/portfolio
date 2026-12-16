import { useCallback, useEffect, useRef } from 'react';
import { gsap } from '../lib/gsapSetup';

export default function ProjectModal({ project, onClose }) {
  const backdropRef = useRef(null);
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);
  const closingRef = useRef(false);

  const handleClose = useCallback(() => {
    if (closingRef.current) return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !backdropRef.current ||
      !sheetRef.current
    ) {
      onClose();
      return;
    }

    closingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        closingRef.current = false;
        onClose();
      },
    });
    tl.to(sheetRef.current, {
      y: 28,
      scale: 0.93,
      opacity: 0,
      duration: 0.24,
      ease: 'power2.in',
    }).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.2,
        ease: 'power1.out',
      },
      '<'
    );
  }, [onClose]);

  useEffect(() => {
    if (!project) return;
    closingRef.current = false;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (reduced || !backdropRef.current || !sheetRef.current) return;
      const items = sheetRef.current.querySelectorAll('.tag, h3, .ticks li, .cta');

      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.28, ease: 'power2.out' }
      );
      gsap.fromTo(
        sheetRef.current,
        { opacity: 0, y: 42, scale: 0.9, rotateX: 8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          rotateX: 0,
          duration: 0.45,
          ease: 'back.out(1.45)',
          transformPerspective: 900,
        }
      );
      if (items.length) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.06,
            delay: 0.12,
            ease: 'power3.out',
          }
        );
      }
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'Tab' && sheetRef.current) {
        const focusables = Array.from(sheetRef.current.querySelectorAll('button, a[href]'));
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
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
    <div
      className="modal"
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="mTitle">
        <button
          ref={closeBtnRef}
          className="icon-btn x"
          type="button"
          aria-label="Close details"
          onClick={handleClose}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <span className="tag">{project.tag}</span>
        <h3 id="mTitle">{project.title}</h3>
        <ul className="ticks">
          {project.pts.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
        {project.link && (
          <div className="cta">
            <a className="btn primary" href={project.link} target="_blank" rel="noopener noreferrer">
              Open live project ↗
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
