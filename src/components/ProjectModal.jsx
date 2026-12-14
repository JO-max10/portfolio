import { useEffect, useRef } from 'react';

export default function ProjectModal({ project, onClose }) {
  const sheetRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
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
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet" ref={sheetRef} role="dialog" aria-modal="true" aria-labelledby="mTitle">
        <button
          ref={closeBtnRef}
          className="icon-btn x"
          type="button"
          aria-label="Close details"
          onClick={onClose}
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
