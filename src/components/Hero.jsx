import { useEffect, useRef, useState } from 'react';
import { TYPED_PHRASES } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useMagneticButton } from '../hooks/usePortfolioHooks';

function scrambleText(el, text, dur, reduced) {
  if (!el) return;
  if (reduced) {
    el.textContent = text;
    return;
  }
  const GL = '!<>-_\\/[]{}=+*^?#01';
  const start = performance.now();
  el._s = start;
  function tick(now) {
    if (el._s !== start) return;
    const p = Math.min(1, (now - start) / dur);
    const n = Math.floor(p * text.length);
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const c = text.charAt(i);
      out += i < n || c === ' ' ? c : GL.charAt((Math.random() * GL.length) | 0);
    }
    el.textContent = p < 1 ? out : text;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function StatCounter({ to, label, reduced }) {
  const [val, setVal] = useState(to);
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || reduced || to === 0) {
      setVal(to);
      return;
    }

    const obj = { count: 0 };
    const ctx = gsap.context(() => {
      gsap.to(obj, {
        count: to,
        duration: 1.25,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => setVal(Math.round(obj.count)),
      });
    }, elRef);

    return () => ctx.revert();
  }, [to, reduced]);

  return (
    <div className="stat">
      <b ref={elRef}>{val}</b>
      <span>{label}</span>
    </div>
  );
}

export default function Hero({ monthsAtEsta, reducedMotion, finePointer }) {
  const heroRef = useRef(null);
  const statsRef = useRef(null);
  const nameRef = useRef(null);
  const aliasRef = useRef(null);
  const [typed, setTyped] = useState(TYPED_PHRASES[0]);
  const magEnabled = finePointer && !reducedMotion;
  const ctaProjRef = useMagneticButton(magEnabled);
  const ctaContactRef = useMagneticButton(magEnabled);

  useEffect(() => {
    scrambleText(nameRef.current, 'Joshith K', 900, reducedMotion);
    const t = setTimeout(() => scrambleText(aliasRef.current, 'Jo-Max', 900, reducedMotion), 250);
    return () => clearTimeout(t);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const heroItems = heroRef.current.querySelectorAll(
        '.eyebrow, h1, .role, .lead, .cta, .hero-space'
      );
      gsap.from(heroItems, {
        y: 34,
        opacity: 0,
        filter: 'blur(6px)',
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'filter,transform',
      });

      gsap.to(heroRef.current.querySelector('.hero-grid'), {
        y: -36,
        scale: 0.96,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

      const stats = statsRef.current?.querySelectorAll('.stat');
      if (stats?.length) {
        gsap.from(stats, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: statsRef.current,
            start: 'top 88%',
            once: true,
          },
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setTyped(TYPED_PHRASES[0]);
      return;
    }
    let pi = 0;
    let ci = 0;
    let del = false;
    let timer = 0;

    function step() {
      const full = TYPED_PHRASES[pi];
      setTyped(full.slice(0, ci));
      if (!del) {
        ci++;
        if (ci > full.length) {
          del = true;
          timer = setTimeout(step, 1700);
          return;
        }
        timer = setTimeout(step, 55);
      } else {
        ci--;
        if (ci < 0) {
          del = false;
          pi = (pi + 1) % TYPED_PHRASES.length;
          ci = 0;
          timer = setTimeout(step, 300);
          return;
        }
        timer = setTimeout(step, 26);
      }
    }

    timer = setTimeout(step, 100);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <div ref={heroRef}>
      <section className="hero" id="hero" data-sec>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Hello, I&apos;m</p>
            <h1 aria-label="Joshith K, also known as Jo-Max">
              <span
                className="h-name"
                ref={nameRef}
                aria-hidden="true"
                onPointerEnter={() => scrambleText(nameRef.current, 'Joshith K', 600, reducedMotion)}
              >
                Joshith K
              </span>
              <span
                className="h-alias"
                aria-hidden="true"
                onPointerEnter={() => scrambleText(aliasRef.current, 'Jo-Max', 600, reducedMotion)}
              >
                <small>a.k.a.</small>
                <b ref={aliasRef}>Jo-Max</b>
              </span>
            </h1>
            <p className="role">
              I build <em>{typed}</em>
              <span className="caret" aria-hidden="true" />
            </p>
            <p className="lead">
              Full-stack developer from Kannur, Kerala. I take web applications from the screen to
              the database with React.js, Node.js, Express.js and MongoDB.
            </p>
            <div className="cta">
              <a className="btn primary mag" ref={ctaProjRef} href="#projects">
                See my projects
              </a>
              <a className="btn mag" ref={ctaContactRef} href="#contact">
                Say hello
              </a>
            </div>
          </div>
          <div className="hero-space" aria-hidden="true">
            <div className="hero-wave" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <span className="hero-hint">Click background to interact · Scroll to explore</span>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="stats" ref={statsRef}>
          <StatCounter to={5} label="Projects built" reduced={reducedMotion} />
          <StatCounter to={monthsAtEsta} label="Months at Esta" reduced={reducedMotion} />
          <StatCounter to={3} label="Languages spoken" reduced={reducedMotion} />
          <StatCounter to={1} label="Certification" reduced={reducedMotion} />
        </div>
      </div>
    </div>
  );
}
