import { useEffect, useRef, useState } from 'react';
import { gsap } from '../lib/gsapSetup';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

export function useFinePointer() {
  const [fine, setFine] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = () => setFine(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  return fine;
}

export function useMouseRef() {
  const mouseRef = useRef({ x: -9999, y: -9999, has: false, moved: false });

  useEffect(() => {
    const onMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.has = true;
      mouseRef.current.moved = true;
    };
    const onUp = (e) => {
      if (e.pointerType !== 'mouse') mouseRef.current.has = false;
    };
    const onLeave = () => {
      mouseRef.current.has = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return mouseRef;
}

export function useGsapHead(headRef) {
  useEffect(() => {
    const el = headRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('in');
      return;
    }

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll('.kicker, h2');
      gsap.from(targets, {
        y: 34,
        opacity: 0,
        filter: 'blur(5px)',
        duration: 0.78,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'filter,transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
          onEnter: () => el.classList.add('in'),
        },
      });
    }, el);

    return () => ctx.revert();
  }, [headRef]);
}

export function useRevealRef(threshold = 0.12) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      el.classList.add('in');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
          } else {
            const r = entry.boundingClientRect;
            if (r.bottom < -40 || r.top > window.innerHeight + 40) {
              entry.target.classList.remove('in');
            }
          }
        });
      },
      { threshold, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [threshold]);

  return ref;
}

export function useMagneticButton(enabled) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.18);
      yTo((e.clientY - r.top - r.height / 2) * 0.24);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.set(el, { clearProps: 'x,y' });
    };
  }, [enabled]);

  return ref;
}
