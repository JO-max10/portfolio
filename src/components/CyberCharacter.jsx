import { useEffect, useRef } from 'react';

export default function CyberCharacter({
  visible,
  mood,
  look,
  stage,
  speech,
  showSpeech,
  boostKey,
  mouseRef,
  reducedMotion,
}) {
  const bgRef = useRef(null);
  const svgRef = useRef(null);
  const headRef = useRef(null);
  const eyesRef = useRef(null);
  const capeRef = useRef(null);
  const scarfRef = useRef(null);

  const lookRef = useRef(look);
  const stageRef = useRef(stage);
  lookRef.current = look;
  stageRef.current = stage;

  useEffect(() => {
    if (!visible || !boostKey || !bgRef.current) return;
    const el = bgRef.current;
    el.classList.remove('boost');
    void el.offsetWidth;
    el.classList.add('boost');
  }, [boostKey, visible]);

  useEffect(() => {
    if (!visible) return;
    const phys = { ex: 0, ey: 0, hx: 0, px: 0, py: 0, pr: 0, sx: 0, sy: 0, sc: 1, svel: 0 };
    let lastY = window.scrollY;
    let rafId = 0;

    function animate(now) {
      if (!reducedMotion && svgRef.current && bgRef.current) {
        const dy = window.scrollY - lastY;
        lastY = window.scrollY;
        phys.svel += (Math.max(-22, Math.min(22, dy)) - phys.svel) * 0.14;

        const t = now * 0.001;
        const speedBoost = 1 + Math.min(1.6, Math.abs(phys.svel) * 0.08);
        const w1 = Math.sin(t * 2.4 * speedBoost) * (14 + Math.abs(phys.svel) * 0.6);
        const w2 = Math.cos(t * 1.9 * speedBoost) * (18 + Math.abs(phys.svel) * 0.7);
        const w3 = Math.sin(t * 3.1 + 1) * 12;
        const lean = phys.px * 0.65;

        if (capeRef.current) {
          capeRef.current.setAttribute(
            'd',
            `M170 176 Q${(108 + w1 + lean).toFixed(1)} 280 ${(92 + w2 + lean).toFixed(1)} ${(412 + w3 * 0.4).toFixed(1)} Q210 ${(386 - w1 * 0.35).toFixed(1)} ${(328 - w2 + lean).toFixed(1)} ${(412 - w3 * 0.4).toFixed(1)} Q${(312 - w1 + lean).toFixed(1)} 280 250 176 Z`
          );
        }
        if (scarfRef.current) {
          scarfRef.current.setAttribute(
            'd',
            `M174 176 Q${(104 + w2 * 0.8 + lean).toFixed(1)} ${(214 + w1 * 0.4).toFixed(1)} ${(66 + w3 + lean).toFixed(1)} ${(284 + w2 * 0.5).toFixed(1)} Q${(106 + w1 * 0.5 + lean).toFixed(1)} 274 148 220 Z`
          );
        }

        const r = svgRef.current.getBoundingClientRect();
        const mouse = mouseRef.current;
        const baseLook = lookRef.current;
        const targetStage = stageRef.current;

        let tx = baseLook[0];
        let ty = baseLook[1];
        let thx = 0;
        let px = 0;
        let py = 0;
        let pr = 0;

        if (mouse.has) {
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.26;
          const dx = mouse.x - cx;
          const dy = mouse.y - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const k = Math.min(7, dist / 55);
          tx = (dx / dist) * k;
          ty = (dy / dist) * k;
          thx = Math.max(-8, Math.min(8, dx * 0.016));
          px = Math.max(-18, Math.min(18, dx * 0.014));
          py = Math.max(-12, Math.min(12, dy * 0.01));
          pr = Math.max(-3.5, Math.min(3.5, dx * 0.004));
        }

        phys.ex += (tx - phys.ex) * 0.16;
        phys.ey += (ty - phys.ey) * 0.16;
        phys.hx += (thx - phys.hx) * 0.1;
        phys.px += (px - phys.px) * 0.08;
        phys.py += (py - phys.py) * 0.08;
        phys.pr += (pr - phys.pr) * 0.08;
        phys.sx += (targetStage[0] - phys.sx) * 0.05;
        phys.sy += (targetStage[1] - phys.sy) * 0.05;
        phys.sc += (targetStage[2] - phys.sc) * 0.05;

        if (eyesRef.current) {
          eyesRef.current.style.transform = `translate(${phys.ex.toFixed(2)}px,${phys.ey.toFixed(2)}px)`;
        }
        if (headRef.current) {
          headRef.current.style.transform = `rotate(${phys.hx.toFixed(2)}deg)`;
        }
        bgRef.current.style.setProperty('--px', phys.px.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--py', (phys.py - phys.svel * 1.1).toFixed(1) + 'px');
        bgRef.current.style.setProperty('--pr', (phys.pr + phys.svel * 0.18).toFixed(2) + 'deg');
        bgRef.current.style.setProperty('--sx', phys.sx.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--sy', phys.sy.toFixed(1) + 'px');
        bgRef.current.style.setProperty('--sc', phys.sc.toFixed(3));
        bgRef.current.classList.toggle('scroll-boost', Math.abs(phys.svel) > 3.5);
      }

      rafId = requestAnimationFrame(animate);
    }

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [visible, mouseRef, reducedMotion]);

  return (
    <>
      <div className="char-bg" id="charBg" ref={bgRef} hidden={!visible} aria-hidden="true">
        <svg id="charSvg" ref={svgRef} className={`mood-${mood}`} viewBox="0 0 420 520">
          <defs>
            <linearGradient id="capeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-3)" stopOpacity=".85" />
              <stop offset="55%" stopColor="var(--accent)" stopOpacity=".75" />
              <stop offset="100%" stopColor="var(--accent-2)" stopOpacity=".5" />
            </linearGradient>
            <linearGradient id="scarfGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--accent-3)" />
              <stop offset="50%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent-2)" />
            </linearGradient>
          </defs>

          <ellipse className="c-shadow" cx="210" cy="488" rx="84" ry="12" />

          <circle className="c-ring-1" cx="210" cy="250" r="144" />
          <circle className="c-ring-2" cx="210" cy="250" r="118" />
          <circle className="c-ring-3" cx="210" cy="250" r="168" />

          <g className="c-drone c-drone-1">
            <circle className="c-drone-body" cx="210" cy="250" r="10" />
            <circle className="c-drone-core" cx="210" cy="250" r="4" />
          </g>
          <g className="c-drone c-drone-2">
            <polygon className="c-drone-body" points="210,239 220,250 210,261 200,250" />
            <circle className="c-drone-core" cx="210" cy="250" r="3.5" />
          </g>

          <g className="cast-runes">
            <text className="rune" x="58" y="180">&lt;/&gt;</text>
            <text className="rune" x="336" y="168">{'{ }'}</text>
            <text className="rune" x="88" y="310">API</text>
          </g>

          <g className="c-float" id="charFloat">
            <path
              ref={capeRef}
              className="c-cape-back"
              d="M170 176 Q110 280 96 410 Q210 386 324 410 Q310 280 250 176 Z"
            />
            <path
              ref={scarfRef}
              className="c-cape-front"
              d="M174 176 Q104 216 74 282 Q108 274 148 220 Z"
            />

            <g className="c-leg-l">
              <path className="c-suit" d="M178 308 L166 376 L192 380 L202 312 Z" />
              <path className="c-trim" d="M162 372 L195 376 L192 406 L154 402 Z" />
              <line className="c-glow-line" x1="168" y1="340" x2="188" y2="342" />
              <g className="c-thruster">
                <path className="c-flame-1" d="M158 405 Q172 448 188 406 Z" />
                <path className="c-flame-2" d="M166 405 Q173 432 181 406 Z" />
              </g>
            </g>

            <g className="c-leg-r">
              <path className="c-suit" d="M218 312 L228 380 L254 376 L242 308 Z" />
              <path className="c-trim" d="M225 376 L258 372 L266 402 L228 406 Z" />
              <line className="c-glow-line" x1="232" y1="342" x2="252" y2="340" />
              <g className="c-thruster">
                <path className="c-flame-1" d="M232 406 Q248 448 262 405 Z" />
                <path className="c-flame-2" d="M239 406 Q247 432 254 405 Z" />
              </g>
            </g>

            <g className="c-arm-l">
              <path className="c-suit" d="M168 186 L132 232 L146 244 L178 202 Z" />
              <path className="c-trim" d="M126 238 L108 278 L128 286 L144 246 Z" />
              <circle className="c-glow-fill" cx="114" cy="292" r="11" />
              <circle className="c-dark" cx="114" cy="292" r="6" />
            </g>

            <g id="charTorso">
              <path className="c-suit" d="M168 176 L252 176 L260 226 L244 316 L176 316 L160 226 Z" />
              <path className="c-trim" d="M174 176 L210 198 L246 176 L256 198 L210 220 L164 198 Z" />
              <rect className="c-dark" x="182" y="224" width="56" height="58" rx="14" />
              <circle className="c-core-ring" cx="210" cy="249" r="19" />
              <text className="c-core-text" x="210" y="254" textAnchor="middle">&lt;/&gt;</text>
              <rect className="c-eq" x="195" y="272" width="6" height="7" rx="2" />
              <rect className="c-eq" x="207" y="270" width="6" height="9" rx="2" />
              <rect className="c-eq" x="219" y="272" width="6" height="7" rx="2" />
              <rect className="c-trim" x="176" y="298" width="68" height="14" rx="6" />
              <circle className="c-glow-fill" cx="210" cy="305" r="4.5" />
            </g>

            <g className="holo-desk">
              <path className="holo-screen" d="M114 270 Q210 248 306 270 L296 328 Q210 310 124 328 Z" />
              <rect className="holo-bar" x="142" y="278" width="52" height="6" rx="3" />
              <rect className="holo-bar-2" x="142" y="292" width="84" height="6" rx="3" />
              <rect className="holo-bar" x="142" y="306" width="44" height="6" rx="3" />
              <rect className="holo-bar-2" x="234" y="280" width="46" height="6" rx="3" />
              <rect className="holo-bar" x="220" y="294" width="58" height="6" rx="3" />
            </g>

            <g className="c-arm-r">
              <path className="c-suit" d="M252 186 L288 232 L274 244 L242 202 Z" />
              <path className="c-trim" d="M294 238 L312 278 L292 286 L276 246 Z" />
              <circle className="c-glow-fill" cx="306" cy="292" r="11" />
              <circle className="c-dark" cx="306" cy="292" r="6" />
            </g>

            <g className="c-head" ref={headRef}>
              <ellipse className="c-halo" cx="210" cy="76" rx="46" ry="12" />
              <rect className="c-trim" x="196" y="152" width="28" height="26" rx="8" />
              <path className="c-ear-fin" d="M142 104 L120 74 L138 134 Z" />
              <path className="c-ear-fin" d="M278 104 L300 74 L282 134 Z" />
              <circle className="c-glow-fill" cx="122" cy="76" r="5" />
              <circle className="c-glow-fill" cx="298" cy="76" r="5" />
              <path className="c-suit" d="M144 106 Q144 54 210 50 Q276 54 276 106 L270 148 Q210 170 150 148 Z" />
              <path className="c-trim" d="M170 56 Q210 42 250 56 L242 74 Q210 66 178 74 Z" />
              <rect className="c-dark" x="156" y="82" width="108" height="68" rx="28" />

              <g ref={eyesRef}>
                <g className="c-eyeg">
                  <circle className="c-eye-glow c-eye-round" cx="185" cy="113" r="13" />
                  <circle className="c-pupil c-eye-round" cx="185" cy="113" r="5.5" />
                  <circle className="c-eye-spark c-eye-round" cx="189" cy="109" r="2.2" />
                  <path className="c-eye-arc" d="M174 115 Q185 102 196 115" />
                  <path className="c-eye-focus" d="M173 111 L196 115 M175 117 L194 117" />
                </g>
                <g className="c-eyeg">
                  <circle className="c-eye-glow c-eye-round" cx="235" cy="113" r="13" />
                  <circle className="c-pupil c-eye-round" cx="235" cy="113" r="5.5" />
                  <circle className="c-eye-spark c-eye-round" cx="239" cy="109" r="2.2" />
                  <path className="c-eye-arc" d="M224 115 Q235 102 246 115" />
                  <path className="c-eye-focus" d="M247 111 L224 115 M245 117 L226 117" />
                </g>
              </g>

              <path className="c-mouth c-mouth-smile" d="M196 134 Q210 144 224 134" />
              <ellipse className="c-mouth c-mouth-o" cx="210" cy="136" rx="6" ry="7" />
              <path className="c-mouth c-mouth-wave" d="M194 136 L202 132 L210 138 L218 132 L226 136" />
            </g>
          </g>
        </svg>
      </div>
      <div className={`say${showSpeech && visible ? ' show' : ''}`} id="say" aria-hidden="true">
        {speech}
      </div>
    </>
  );
}
