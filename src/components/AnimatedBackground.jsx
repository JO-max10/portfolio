import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

const GLYPH_CHARS = ['</>', '{ }', '=>', '01', 'React', 'Node', 'JS', '()'];

const PALETTE = {
  node: 'rgba(125,211,252,0.5)',
  line: '76,141,255',
  cyan: '34,211,238',
  violet: '139,92,246',
  glyph: 'rgba(147,164,198,0.16)',
};

const AnimatedBackground = forwardRef(function AnimatedBackground(
  { mouseRef, reducedMotion, finePointer },
  ref
) {
  const canvasRef = useRef(null);
  const spotRef = useRef(null);
  const sparksRef = useRef([]);

  useImperativeHandle(ref, () => ({
    emitSparks(x, y, count = 18) {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = Math.random() * 3.6 + 1.2;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          r: Math.random() * 2.5 + 1.2,
          c: i % 2,
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0;
    let H = 0;
    let nodes = [];
    let glyphs = [];
    let scrollVel = 0;
    let lastScrollY = window.scrollY;
    let renderedOnce = false;
    let rafId = 0;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(72, Math.max(28, Math.floor((W * H) / 22000)));
      if (nodes.length !== count) {
        nodes = Array.from({ length: count }, (_, i) => ({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          r: Math.random() * 2.2 + 1.1,
          depth: Math.random() * 0.7 + 0.3,
          hue: i % 3,
        }));
      }

      if (!glyphs.length) {
        glyphs = Array.from({ length: 16 }, (_, j) => ({
          x: Math.random() * W,
          y: Math.random() * H,
          vy: -(Math.random() * 0.35 + 0.15),
          vx: (Math.random() - 0.5) * 0.18,
          txt: GLYPH_CHARS[j % GLYPH_CHARS.length],
          size: Math.floor(Math.random() * 5 + 11),
        }));
      }
      renderedOnce = false;
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    function loop(now = 0) {
      const mouse = mouseRef.current;

      if (mouse.moved && finePointer && spotRef.current) {
        mouse.moved = false;
        spotRef.current.style.setProperty('--mx', mouse.x + 'px');
        spotRef.current.style.setProperty('--my', mouse.y + 'px');
      }

      if (!reducedMotion || !renderedOnce) {
        renderedOnce = true;
        scrollVel += (Math.abs(window.scrollY - lastScrollY) * 0.15 - scrollVel) * 0.12;
        lastScrollY = window.scrollY;
        ctx.clearRect(0, 0, W, H);
        const mx = mouse.has ? mouse.x : W * 0.5;
        const my = mouse.has ? mouse.y : H * 0.4;

        ctx.textAlign = 'center';
        for (let g = 0; g < glyphs.length; g++) {
          const gl = glyphs[g];
          gl.x += gl.vx;
          gl.y += gl.vy - scrollVel * 0.08;
          if (gl.y < -30) {
            gl.y = H + 30;
            gl.x = Math.random() * W;
          }
          if (gl.x < -40) gl.x = W + 40;
          if (gl.x > W + 40) gl.x = -40;
          ctx.font = `500 ${gl.size}px JetBrains Mono, monospace`;
          ctx.fillStyle = PALETTE.glyph;
          ctx.fillText(gl.txt, gl.x, gl.y);
        }

        const maxDist = Math.min(165, W * 0.16 + 60);
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          p.x += p.vx * p.depth;
          p.y += p.vy * p.depth - scrollVel * 0.05 * p.depth;
          if (p.x < 0) p.x = W;
          if (p.x > W) p.x = 0;
          if (p.y < 0) p.y = H;
          if (p.y > H) p.y = 0;

          if (mouse.has) {
            const md = Math.hypot(mx - p.x, my - p.y);
            if (md < 190 && md > 1) {
              const ma = (1 - md / 190) * 0.34;
              ctx.strokeStyle = `rgba(${PALETTE.cyan},${ma.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(mx, my);
              ctx.stroke();
            }
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const q = nodes[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < maxDist) {
              const alpha = (1 - d / maxDist) * 0.22;
              const col = p.hue === 1 ? PALETTE.cyan : p.hue === 2 ? PALETTE.violet : PALETTE.line;
              ctx.strokeStyle = `rgba(${col},${alpha.toFixed(3)})`;
              ctx.lineWidth = 0.9;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle =
            p.hue === 1
              ? `rgba(${PALETTE.cyan},0.65)`
              : p.hue === 2
              ? `rgba(${PALETTE.violet},0.6)`
              : PALETTE.node;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        /* Scrolling Center Double-Helix Energy Wave */
        const t = now * 0.0016;
        const scrollPhase = window.scrollY * 0.012;
        const amp = Math.min(72, W * 0.08 + 18) + Math.min(26, scrollVel * 1.4);
        const cx = W * 0.5;
        const stepY = 22;

        ctx.lineWidth = 1.8;
        ctx.strokeStyle = `rgba(${PALETTE.cyan},0.28)`;
        ctx.beginPath();
        for (let y = 0; y <= H; y += stepY) {
          const x = cx + Math.sin(y * 0.014 + scrollPhase + t) * amp;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.strokeStyle = `rgba(${PALETTE.violet},0.26)`;
        ctx.beginPath();
        for (let y = 0; y <= H; y += stepY) {
          const x = cx + Math.sin(y * 0.014 + scrollPhase + t + Math.PI) * amp;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        for (let y = 24; y < H; y += 54) {
          const ph = y * 0.014 + scrollPhase + t;
          const x1 = cx + Math.sin(ph) * amp;
          const x2 = cx + Math.sin(ph + Math.PI) * amp;
          ctx.strokeStyle = `rgba(${PALETTE.line},0.16)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();

          ctx.fillStyle = `rgba(${PALETTE.cyan},0.58)`;
          ctx.beginPath();
          ctx.arc(x1, y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${PALETTE.violet},0.55)`;
          ctx.beginPath();
          ctx.arc(x2, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        const sparks = sparksRef.current;
        for (let s = sparks.length - 1; s >= 0; s--) {
          const sp = sparks[s];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.96;
          sp.vy *= 0.96;
          sp.life -= 0.024;
          if (sp.life <= 0) {
            sparks.splice(s, 1);
            continue;
          }
          ctx.fillStyle = `rgba(${sp.c ? PALETTE.cyan : PALETTE.violet},${sp.life.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r * sp.life, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [mouseRef, reducedMotion, finePointer]);

  return (
    <>
      <div className="bg-stage" aria-hidden="true">
        <div className="aurora">
          <i className="a1" />
          <i className="a2" />
          <i className="a3" />
        </div>
        <div className="center-core">
          <svg className="center-svg" viewBox="0 0 500 500">
            <circle className="cc-ring cc-r1" cx="250" cy="250" r="228" />
            <circle className="cc-ring cc-r2" cx="250" cy="250" r="176" />
            <circle className="cc-ring cc-r3" cx="250" cy="250" r="126" />
            <polygon
              className="cc-hex"
              points="250,152 335,201 335,299 250,348 165,299 165,201"
            />
            <polygon
              className="cc-hex cc-hex-2"
              points="250,182 309,216 309,284 250,318 191,284 191,216"
            />
            <circle className="cc-pulse" cx="250" cy="250" r="56" />
            <circle className="cc-wave" cx="250" cy="250" r="88" />
            <g className="cc-orbit-1">
              <circle className="cc-dot" cx="250" cy="22" r="5.5" />
            </g>
            <g className="cc-orbit-2">
              <circle className="cc-dot cc-dot-2" cx="250" cy="74" r="4.5" />
            </g>
          </svg>
        </div>
        <div className="cyber-horizon" />
        <canvas id="bgCanvas" ref={canvasRef} />
      </div>
      <div className="spot" ref={spotRef} aria-hidden="true" />
    </>
  );
});

export default AnimatedBackground;
