import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsapSetup';
import portraitImg from '../assets/joshith-portrait.png';

export default function CyberCharacter({
  visible,
  mood,
  stage,
  speech,
  showSpeech,
  boostKey,
  mouseRef,
  reducedMotion,
}) {
  const bgRef = useRef(null);
  const portraitWrapRef = useRef(null);
  const imgRef = useRef(null);
  const sayRef = useRef(null);
  const badge1Ref = useRef(null);
  const badge2Ref = useRef(null);
  const badge3Ref = useRef(null);

  const stageRef = useRef(stage);
  stageRef.current = stage;

  /* Continuous GSAP ambient auto-animations: gentle breathing, floating badges, and subtle glow */
  useEffect(() => {
    if (!visible || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (portraitWrapRef.current) {
        gsap.to(portraitWrapRef.current, {
          y: -11,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      if (imgRef.current) {
        gsap.to(imgRef.current, {
          scale: 1.02,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          transformOrigin: '50% 60%',
        });
      }

      if (badge1Ref.current) {
        gsap.to(badge1Ref.current, {
          y: -12,
          x: 4,
          rotation: -1.6,
          duration: 2.7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
      if (badge2Ref.current) {
        gsap.to(badge2Ref.current, {
          y: 12,
          x: -5,
          rotation: 1.5,
          duration: 3.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.4,
        });
      }
      if (badge3Ref.current) {
        gsap.to(badge3Ref.current, {
          y: -9,
          x: -4,
          rotation: 1.2,
          duration: 3.0,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 0.8,
        });
      }
    }, bgRef);

    return () => ctx.revert();
  }, [visible, reducedMotion]);

  /* Click/interaction bounce animation */
  useEffect(() => {
    if (!visible || !boostKey || reducedMotion || !portraitWrapRef.current) return;
    const tl = gsap.timeline();
    tl.to(portraitWrapRef.current, {
      scale: 1.05,
      rotation: -2,
      duration: 0.22,
      ease: 'power2.out',
      transformOrigin: '50% 65%',
    }).to(portraitWrapRef.current, {
      scale: 1,
      rotation: 0,
      duration: 0.55,
      ease: 'elastic.out(1, 0.48)',
      clearProps: 'scale,rotation',
    });
    return () => tl.kill();
  }, [boostKey, visible, reducedMotion]);

  /* Speech bubble pop-in */
  useEffect(() => {
    if (!showSpeech || !visible || reducedMotion || !sayRef.current) return;
    gsap.fromTo(
      sayRef.current,
      { y: 12, scale: 0.92 },
      { y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.7)', overwrite: 'auto' }
    );
  }, [speech, showSpeech, visible, reducedMotion]);

  /* 60fps smooth pointer parallax & scroll-stage drift */
  useEffect(() => {
    if (!visible) return;
    const phys = { px: 0, py: 0, pr: 0, sx: 0, sy: 0, sc: 1, svel: 0 };
    let lastY = window.scrollY;
    let rafId = 0;

    function animate() {
      if (!reducedMotion && bgRef.current) {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        phys.svel += (Math.max(-16, Math.min(16, dy)) - phys.svel) * 0.14;

        const r = bgRef.current.getBoundingClientRect();
        const mouse = mouseRef.current;
        const targetStage = stageRef.current;

        let px = 0;
        let py = 0;
        let pr = 0;

        if (mouse.has) {
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.35;
          const dx = mouse.x - cx;
          const dyMouse = mouse.y - cy;
          px = Math.max(-14, Math.min(14, dx * 0.011));
          py = Math.max(-10, Math.min(10, dyMouse * 0.008));
          pr = Math.max(-2.2, Math.min(2.2, dx * 0.0028));
        }

        phys.px += (px - phys.px) * 0.08;
        phys.py += (py - phys.py) * 0.08;
        phys.pr += (pr - phys.pr) * 0.08;
        phys.sx += (targetStage[0] - phys.sx) * 0.05;
        phys.sy += (targetStage[1] - phys.sy) * 0.05;
        phys.sc += (targetStage[2] - phys.sc) * 0.05;

        bgRef.current.style.setProperty('--px', phys.px.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--py', (phys.py - phys.svel * 0.6).toFixed(1) + 'px');
        bgRef.current.style.setProperty('--pr', (phys.pr + phys.svel * 0.1).toFixed(2) + 'deg');
        bgRef.current.style.setProperty('--sx', phys.sx.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--sy', phys.sy.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--sc', phys.sc.toFixed(3));
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [visible, mouseRef, reducedMotion]);

  return (
    <>
      <div
        className={`char-bg photo-bg mood-${mood}`}
        id="charBg"
        ref={bgRef}
        hidden={!visible}
        aria-hidden="true"
      >
        {/* Holographic rotating rings behind your portrait */}
        <svg className="photo-rings" viewBox="0 0 440 520" aria-hidden="true">
          <circle className="c-ring-1" cx="220" cy="245" r="176" />
          <circle className="c-ring-2" cx="220" cy="245" r="144" />
          <g className="c-drone c-drone-1">
            <circle className="c-drone-body" cx="220" cy="245" r="8" />
            <circle className="c-drone-core" cx="220" cy="245" r="3.2" />
          </g>
          <g className="c-drone c-drone-2">
            <polygon className="c-drone-body" points="220,236 228,245 220,254 212,245" />
            <circle className="c-drone-core" cx="220" cy="245" r="2.8" />
          </g>
        </svg>

        {/* Real studio portrait cutout */}
        <div className="portrait-wrap" ref={portraitWrapRef}>
          <img
            ref={imgRef}
            className="portrait-img"
            src={portraitImg}
            alt=""
            draggable="false"
          />
        </div>

        {/* Synapse-style Floating Glassmorphic Badges around you */}
        <div className="float-badge fb-1" ref={badge1Ref}>
          <span className="fb-icon fb-green">✓</span>
          <div>
            <small>FULL-STACK</small>
            <b>MERN &amp; React</b>
          </div>
        </div>
        <div className="float-badge fb-2" ref={badge2Ref}>
          <span className="fb-icon fb-amber">💡</span>
          <div>
            <small>PROJECTS</small>
            <b>5+ Built</b>
          </div>
        </div>
        <div className="float-badge fb-3" ref={badge3Ref}>
          <span className="fb-icon fb-cyan">&lt;/&gt;</span>
          <div>
            <small>EXPERIENCE</small>
            <b>Esta Pvt Ltd</b>
          </div>
        </div>
      </div>
      <div className={`say${showSpeech && visible ? ' show' : ''}`} id="say" ref={sayRef} aria-hidden="true">
        {speech}
      </div>
    </>
  );
}
