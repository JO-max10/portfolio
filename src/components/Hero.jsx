import { useEffect, useRef, useState } from 'react';
import { TERMINAL_LINES } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

export default function Hero({ ready, reducedMotion }) {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const gyroRef = useRef(null);
  const [typedChars, setTypedChars] = useState(0);

  const fullCode = TERMINAL_LINES.map((l) =>
    l.type === 'cmd' ? l.text : `${l.key}: ${l.val}`
  ).join('\n');

  /* Particle constellation, floating geometry, shooting data comets & mouse gravity */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let pts = [];
    let shapes = [];
    let comets = [];
    let mx = -999;
    let my = -999;
    let raf = 0;

    function spawnComet() {
      const fromTop = Math.random() > 0.4;
      comets.push({
        x: fromTop ? Math.random() * w : -40,
        y: fromTop ? -40 : Math.random() * h * 0.6,
        vx: Math.random() * 4 + 4.5,
        vy: Math.random() * 2.5 + 2.2,
        len: Math.random() * 90 + 70,
        life: 1,
        hue: Math.random() > 0.5 ? '0,229,255' : '124,92,255',
      });
    }

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.parentElement?.clientWidth || window.innerWidth;
      h = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(64, Math.max(24, Math.floor((w * h) / 23000)));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.9 + 0.8,
      }));

      shapes = Array.from({ length: 10 }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 18 + 10,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.008,
        vy: -(Math.random() * 0.25 + 0.12),
        sides: i % 2 === 0 ? 6 : 3,
        col: i % 3 === 0 ? '0,229,255' : i % 3 === 1 ? '124,92,255' : '255,61,154',
      }));
    }

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };

    resize();
    if (!reducedMotion) spawnComet();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    let frameCount = 0;
    function draw() {
      frameCount++;
      ctx.clearRect(0, 0, w, h);

      /* Subtle floating wireframe polygons */
      for (let s = 0; s < shapes.length; s++) {
        const sh = shapes[s];
        if (!reducedMotion) {
          sh.y += sh.vy;
          sh.rot += sh.vr;
          if (sh.y < -40) {
            sh.y = h + 40;
            sh.x = Math.random() * w;
          }
        }
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.strokeStyle = `rgba(${sh.col},0.16)`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (let k = 0; k <= sh.sides; k++) {
          const ang = (k / sh.sides) * Math.PI * 2;
          const px = Math.cos(ang) * sh.size;
          const py = Math.sin(ang) * sh.size;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      /* Constellation points with gentle mouse gravity */
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
        }

        const dxm = mx - p.x;
        const dym = my - p.y;
        const md = Math.hypot(dxm, dym);
        if (md < 190 && md > 1) {
          if (!reducedMotion) {
            p.x += (dxm / md) * 0.25;
            p.y += (dym / md) * 0.25;
          }
          ctx.strokeStyle = `rgba(0,229,255,${((1 - md / 190) * 0.42).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 145) {
            ctx.strokeStyle = `rgba(124,92,255,${((1 - d / 145) * 0.22).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = i % 2 === 0 ? 'rgba(0,229,255,0.58)' : 'rgba(124,92,255,0.58)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Shooting data comets */
      if (!reducedMotion && frameCount % 150 === 0 && comets.length < 3) {
        spawnComet();
      }
      for (let c = comets.length - 1; c >= 0; c--) {
        const cm = comets[c];
        cm.x += cm.vx;
        cm.y += cm.vy;
        cm.life -= 0.008;
        if (cm.life <= 0 || cm.x > w + 120 || cm.y > h + 120) {
          comets.splice(c, 1);
          continue;
        }
        const mag = Math.hypot(cm.vx, cm.vy) || 1;
        const tx = cm.x - (cm.vx / mag) * cm.len;
        const ty = cm.y - (cm.vy / mag) * cm.len;
        const grad = ctx.createLinearGradient(cm.x, cm.y, tx, ty);
        grad.addColorStop(0, `rgba(${cm.hue},${(0.85 * cm.life).toFixed(2)})`);
        grad.addColorStop(1, `rgba(${cm.hue},0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cm.x, cm.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = `rgba(255,255,255,${(0.9 * cm.life).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cm.x, cm.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) raf = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, [reducedMotion]);

  /* Terminal live typing */
  useEffect(() => {
    if (!ready) return;
    if (reducedMotion) {
      setTypedChars(fullCode.length);
      return;
    }
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setTypedChars(i);
      if (i >= fullCode.length) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [ready, reducedMotion, fullCode.length]);

  /* GSAP Hero entrance + parallax on stage & holographic gyroscope */
  useEffect(() => {
    if (!ready || reducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-copy .eyebrow, .hero-copy h1, .hero-copy .sub, .hero-copy .acts', {
        y: 36,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.hero .stage', {
        y: 32,
        scale: 0.94,
        opacity: 0,
        duration: 1.0,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      if (gyroRef.current) {
        gsap.from(gyroRef.current, {
          scale: 0.75,
          opacity: 0,
          duration: 1.2,
          ease: 'power3.out',
        });
      }
    }, heroRef);

    const xTo = gsap.quickTo(stageRef.current, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(stageRef.current, 'y', { duration: 0.6, ease: 'power3.out' });
    const xGyro = gyroRef.current
      ? gsap.quickTo(gyroRef.current, 'x', { duration: 0.9, ease: 'power3.out' })
      : null;
    const yGyro = gyroRef.current
      ? gsap.quickTo(gyroRef.current, 'y', { duration: 0.9, ease: 'power3.out' })
      : null;

    const onMove = (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      xTo(nx * 24);
      yTo(ny * 18);
      xGyro?.(nx * -32);
      yGyro?.(ny * -24);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      ctx.revert();
      window.removeEventListener('pointermove', onMove);
    };
  }, [ready, reducedMotion]);

  const shownCode = fullCode.slice(0, typedChars);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="hero-bg" aria-hidden="true">
        <div className="gridbg" />
        <div className="orb o1" />
        <div className="orb o2" />
        <div className="orb o3" />

        {/* 3D Holographic Orbital Gyroscope & Tech Nodes */}
        <div className="hero-gyro" ref={gyroRef}>
          <span className="gyro-core" />
          <div className="gyro-ring gr-1">
            <i className="gyro-node">React</i>
          </div>
          <div className="gyro-ring gr-2">
            <i className="gyro-node">Node.js</i>
          </div>
          <div className="gyro-ring gr-3">
            <i className="gyro-node">MongoDB</i>
          </div>
        </div>

        <canvas id="cv" ref={canvasRef} />
      </div>

      <div className="hero-copy">
        <span className="eyebrow">// FULL-STACK DEVELOPER · KANNUR, KERALA</span>
        <h1>
          Joshith K <br />
          <span className="grad">Jo-Max</span>
        </h1>
        <p className="sub">
          Full-stack web developer building modern interfaces, REST APIs, and MongoDB applications
          from screen to server.
        </p>
        <div className="acts">
          <a className="btn" href="#work" data-cur="EXPLORE">
            View my work
          </a>
          <a className="ghost" href="#contact">
            Get in touch
          </a>
        </div>
      </div>

      <div className="stage" ref={stageRef} aria-hidden="true">
        <div className="pw" style={{ right: '4%', top: '8%', zIndex: 1 }}>
          <div className="cube">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>

        <div className="pw" style={{ left: '2%', bottom: '8%', zIndex: 1 }}>
          <div className="ring3" />
        </div>

        <div className="term">
          <div className="bar">
            <i />
            <i />
            <i />
          </div>
          <pre>
            <code>{shownCode}</code>
          </pre>
        </div>
      </div>

      <div className="scrollind" aria-hidden="true">
        <span>SCROLL</span>
        <i />
      </div>
    </section>
  );
}
