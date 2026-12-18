import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

export default function Navbar({ activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const linksWrapRef = useRef(null);
  const pillRef = useRef(null);
  const menuRef = useRef(null);

  /* Slide the active nav pill smoothly with GSAP */
  useEffect(() => {
    const wrap = linksWrapRef.current;
    const pill = pillRef.current;
    if (!wrap || !pill) return;

    const activeEl = wrap.querySelector(`a[href="#${activeSection}"]`);
    if (!activeEl) {
      gsap.to(pill, { opacity: 0, duration: 0.25 });
      return;
    }

    gsap.to(pill, {
      opacity: 1,
      x: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      duration: 0.45,
      ease: 'power3.out',
    });
  }, [activeSection]);

  /* Circular clip-path mobile menu drawer */
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;

    if (menuOpen) {
      document.body.style.overflow = 'hidden';
      gsap.set(el, { visibility: 'visible', pointerEvents: 'auto' });
      gsap.to(el, {
        clipPath: 'circle(150% at 90% 5%)',
        duration: 0.6,
        ease: 'power3.inOut',
      });
      gsap.fromTo(
        el.querySelectorAll('a span'),
        { yPercent: 110, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.15, ease: 'power3.out' }
      );
    } else {
      document.body.style.overflow = '';
      gsap.to(el, {
        clipPath: 'circle(0% at 90% 5%)',
        duration: 0.45,
        ease: 'power3.inOut',
        onComplete: () => gsap.set(el, { visibility: 'hidden', pointerEvents: 'none' }),
      });
    }
  }, [menuOpen]);

  return (
    <>
      <header className="nav">
        <a className="logo" href="#hero" aria-label="Jo-Max home">
          JO<span className="grad">-MAX</span>
        </a>

        <nav className="links" ref={linksWrapRef} aria-label="Primary navigation">
          <span className="pill" ref={pillRef} aria-hidden="true" />
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className={activeSection === link.id ? 'act' : ''}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <a className="cta" href="#contact">
            Let&apos;s talk
          </a>
          <button
            type="button"
            className="burger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className="menu" ref={menuRef} aria-hidden={!menuOpen}>
        {NAV_LINKS.map((link) => (
          <a key={link.id} href={`#${link.id}`} onClick={() => setMenuOpen(false)}>
            <span>{link.label}</span>
          </a>
        ))}
        <a className="menu-cv-link" href="#work" onClick={() => setMenuOpen(false)}>
          <span>Projects →</span>
        </a>
      </div>
    </>
  );
}
