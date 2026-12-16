import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsapSetup';

export default function SectionDivider({ label }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el?.classList.add('in');
      return;
    }

    const ctx = gsap.context(() => {
      const leftLine = el.querySelector('.div-line-l');
      const rightLine = el.querySelector('.div-line-r');
      const diamond = el.querySelector('.div-diamond');
      const center = el.querySelector('.div-center');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
          onEnter: () => el.classList.add('in'),
        },
      });

      tl.fromTo(
        [leftLine, rightLine],
        { scaleX: 0 },
        { scaleX: 1, duration: 0.75, ease: 'power3.out' }
      )
        .fromTo(
          center,
          { opacity: 0, scale: 0.85 },
          { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.6)' },
          '-=0.55'
        )
        .fromTo(
          diamond,
          { rotation: 45, scale: 0.4 },
          { rotation: 225, scale: 1, duration: 0.6, ease: 'back.out(1.8)' },
          '-=0.45'
        );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <div className="wrap sec-div" ref={ref} aria-hidden="true">
      <span className="div-line div-line-l" />
      <div className="div-center">
        <span className="div-ring" />
        <span className="div-diamond" />
        {label && <span className="div-label">{label}</span>}
      </div>
      <span className="div-line div-line-r" />
    </div>
  );
}
