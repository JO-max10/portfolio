import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsapSetup';

export default function Preloader({ onDone }) {
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);
  const wrapRef = useRef(null);
  const innerRef = useRef(null);
  const barRef = useRef(null);
  const helloRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(true);
      onDone?.();
      return;
    }

    document.body.style.overflow = 'hidden';
    const counter = { v: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = '';
          setDone(true);
          onDone?.();
        },
      });

      tl.to(counter, {
        v: 100,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => setPct(Math.round(counter.v)),
      })
        .to(
          barRef.current,
          { scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
          0
        )
        .to(innerRef.current, { opacity: 0, y: -16, duration: 0.25, ease: 'power2.in' })
        .fromTo(
          helloRef.current,
          { opacity: 0, scale: 0.9, y: 18 },
          { opacity: 1, scale: 1, y: 0, duration: 0.35, ease: 'power3.out' },
          '-=0.05'
        )
        .to(wrapRef.current, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.65,
          delay: 0.15,
          ease: 'power4.inOut',
        });
    }, wrapRef);

    return () => {
      document.body.style.overflow = '';
      ctx.revert();
    };
  }, [onDone]);

  if (done) return null;

  return (
    <div className="pl" ref={wrapRef} aria-hidden="true">
      <div className="pl-inner" ref={innerRef}>
        <div className="pl-logo">
          JO<span className="grad">-MAX</span>
        </div>
        <div className="pl-row">
          <span>LOADING PORTFOLIO</span>
          <b>{pct}%</b>
        </div>
        <div className="pl-bar">
          <b ref={barRef} />
        </div>
      </div>
      <div className="pl-hello" ref={helloRef} style={{ opacity: 0 }}>
        Hello<span className="grad">.</span>
      </div>
    </div>
  );
}
