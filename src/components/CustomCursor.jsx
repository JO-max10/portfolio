import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsapSetup';

export default function CustomCursor({ reducedMotion, finePointer }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const glowRef = useRef(null);
  const [hoverState, setHoverState] = useState({ active: false, label: '' });

  useEffect(() => {
    if (!finePointer || reducedMotion) {
      document.body.classList.remove('hc');
      return;
    }

    document.body.classList.add('hc');

    const xDot = gsap.quickTo(dotRef.current, 'x', { duration: 0.08, ease: 'power3.out' });
    const yDot = gsap.quickTo(dotRef.current, 'y', { duration: 0.08, ease: 'power3.out' });
    const xRing = gsap.quickTo(ringRef.current, 'x', { duration: 0.32, ease: 'power3.out' });
    const yRing = gsap.quickTo(ringRef.current, 'y', { duration: 0.32, ease: 'power3.out' });
    const xGlow = gsap.quickTo(glowRef.current, 'x', { duration: 0.7, ease: 'power3.out' });
    const yGlow = gsap.quickTo(glowRef.current, 'y', { duration: 0.7, ease: 'power3.out' });

    const onMove = (e) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
      xGlow(e.clientX);
      yGlow(e.clientY);
    };

    const onOver = (e) => {
      const target = e.target.closest('[data-cur], a, button');
      if (!target) {
        setHoverState({ active: false, label: '' });
        return;
      }
      const lbl = target.getAttribute('data-cur') || '';
      setHoverState({ active: true, label: lbl });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });

    return () => {
      document.body.classList.remove('hc');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
    };
  }, [finePointer, reducedMotion]);

  return (
    <>
      <div className="glow" ref={glowRef} aria-hidden="true" />
      <div className="cur-dot" ref={dotRef} aria-hidden="true" />
      <div
        className={`cur-ring${hoverState.active ? ' on' : ''}${hoverState.label ? ' lbl' : ''}`}
        ref={ringRef}
        aria-hidden="true"
      >
        <span>{hoverState.label}</span>
      </div>
    </>
  );
}
