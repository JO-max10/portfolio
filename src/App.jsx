import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOODS } from './data/portfolioData';
import { gsap } from './lib/gsapSetup';
import { useFinePointer, useMouseRef, useReducedMotion } from './hooks/usePortfolioHooks';
import AnimatedBackground from './components/AnimatedBackground';
import CyberCharacter from './components/CyberCharacter';
import ScrollRails from './components/ScrollRails';
import SectionDivider from './components/SectionDivider';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';
import ProjectModal from './components/ProjectModal';

export default function App() {
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const mouseRef = useMouseRef();
  const bgRef = useRef(null);

  const [activeSection, setActiveSection] = useState('hero');
  const [boostKey, setBoostKey] = useState(0);
  const [speech, setSpeech] = useState(MOODS.hero.t);
  const [showSpeech, setShowSpeech] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const modalTriggerRef = useRef(null);
  const speechTimerRef = useRef(0);
  const toastTimerRef = useRef(0);
  const footerRef = useRef(null);
  const toastRef = useRef(null);

  const now = useMemo(() => new Date(), []);
  const monthsAtEsta = useMemo(
    () => Math.max(0, (now.getFullYear() - 2026) * 12 + now.getMonth() - 5),
    [now]
  );

  const speak = useCallback((text) => {
    setSpeech(text);
    setShowSpeech(true);
    clearTimeout(speechTimerRef.current);
    speechTimerRef.current = setTimeout(() => setShowSpeech(false), 4600);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2200);
  }, []);

  const triggerBoost = useCallback(
    (quip) => {
      setBoostKey((k) => k + 1);
      const charEl = document.getElementById('charSvg');
      if (charEl && bgRef.current) {
        const r = charEl.getBoundingClientRect();
        bgRef.current.emitSparks(r.left + r.width * 0.5, r.top + r.height * 0.48, 26);
      }
      if (quip) speak(quip);
    },
    [speak]
  );

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('[data-sec]'));
    const state = { curY: window.scrollY, smoothY: window.scrollY, vel: 0, mx: 0, my: 0, rafId: 0 };

    function tick() {
      state.curY = window.scrollY;
      const diff = state.curY - state.smoothY;
      state.smoothY += diff * 0.12;
      state.vel += (Math.min(1, Math.abs(diff) / 45) - state.vel) * 0.12;

      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      const m = mouseRef.current;
      const targetMx = m.has ? (m.x / vw - 0.5) * 2 : 0;
      const targetMy = m.has ? (m.y / vh - 0.5) * 2 : 0;
      state.mx += (targetMx - state.mx) * 0.08;
      state.my += (targetMy - state.my) * 0.08;

      const h = document.documentElement.scrollHeight - vh;
      const prog = h > 0 ? Math.min(1, Math.max(0, state.smoothY / h)) : 0;
      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--scroll-p', prog.toFixed(4));
      document.body.classList.toggle('away', state.curY > 36);
      document.body.classList.toggle('is-scrolling', state.vel > 0.03);

      if (!reducedMotion) {
        rootStyle.setProperty('--scroll-deg', `${(prog * 360).toFixed(2)}deg`);
        rootStyle.setProperty('--scroll-scale', (1 + state.vel * 0.14).toFixed(3));
        rootStyle.setProperty('--scroll-shift', `${((prog - 0.5) * -90).toFixed(1)}px`);
        rootStyle.setProperty('--mx-n', state.mx.toFixed(3));
        rootStyle.setProperty('--my-n', state.my.toFixed(3));

        const scrollDelta = state.smoothY - state.curY;
        sections.forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          const center = rect.top - scrollDelta + rect.height * 0.5;
          const norm = Math.max(-1, Math.min(1, (center - vh * 0.5) / vh));
          sec.style.setProperty('--sp', norm.toFixed(3));
          sec.style.setProperty('--sp-abs', Math.abs(norm).toFixed(3));
        });
      }

      state.rafId = requestAnimationFrame(tick);
    }

    state.rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(state.rafId);
  }, [reducedMotion, mouseRef]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const sections = Array.from(document.querySelectorAll('[data-sec]'));
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            setActiveSection(id);
            if (MOODS[id]) {
              speak(MOODS[id].t);
            }
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((sec) => spy.observe(sec));
    return () => spy.disconnect();
  }, [speak]);

  useEffect(() => {
    function onGlobalClick(e) {
      if (e.target.closest('a,button,input,textarea,form,.panel,.tab,.modal')) return;
      bgRef.current?.emitSparks(e.clientX, e.clientY, 18);
      triggerBoost();
    }
    window.addEventListener('click', onGlobalClick);
    return () => window.removeEventListener('click', onGlobalClick);
  }, [triggerBoost]);

  useEffect(() => {
    if (reducedMotion || !footerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from(footerRef.current.children, {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: footerRef.current,
          start: 'top 95%',
          once: true,
        },
      });
    }, footerRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (!toastVisible || reducedMotion || !toastRef.current) return;
    gsap.fromTo(
      toastRef.current,
      { xPercent: -50, y: 18, scale: 0.92, opacity: 0 },
      { xPercent: -50, y: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)', overwrite: 'auto' }
    );
  }, [toastVisible, toastMsg, reducedMotion]);

  const currentMoodData = MOODS[activeSection] || MOODS.hero;

  function handleOpenProject(project, triggerEl) {
    modalTriggerRef.current = triggerEl;
    setSelectedProject(project);
  }

  function handleCloseModal() {
    setSelectedProject(null);
    modalTriggerRef.current?.focus();
  }

  return (
    <>
      <AnimatedBackground
        ref={bgRef}
        mouseRef={mouseRef}
        reducedMotion={reducedMotion}
        finePointer={finePointer}
      />

      <CyberCharacter
        visible
        mood={currentMoodData.m}
        look={currentMoodData.look}
        stage={currentMoodData.stage}
        speech={speech}
        showSpeech={showSpeech}
        boostKey={boostKey}
        mouseRef={mouseRef}
        reducedMotion={reducedMotion}
      />

      <ScrollRails activeSection={activeSection} />

      <Header activeSection={activeSection} />

      <main>
        <div className="center-spine" aria-hidden="true">
          <div className="center-spine-glow" />
        </div>
        <Hero
          monthsAtEsta={monthsAtEsta}
          reducedMotion={reducedMotion}
          finePointer={finePointer}
        />
        <SectionDivider label="01 // ABOUT" />
        <About />
        <SectionDivider label="02 // SKILLS" />
        <Skills />
        <SectionDivider label="03 // EXPERIENCE" />
        <Experience monthsAtEsta={monthsAtEsta} />
        <SectionDivider label="04 // PROJECTS" />
        <Projects onSelectProject={handleOpenProject} />
        <SectionDivider label="05 // EDUCATION" />
        <Education />
        <SectionDivider label="06 // CONTACT" />
        <Contact
          onToast={showToast}
          reducedMotion={reducedMotion}
          finePointer={finePointer}
        />
      </main>

      <footer>
        <div className="wrap foot" ref={footerRef}>
          <span>© {now.getFullYear()} Joshith K · Jo-Max</span>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>

      <ProjectModal project={selectedProject} onClose={handleCloseModal} />

      <div className={`toast${toastVisible ? ' show' : ''}`} ref={toastRef} role="status">
        {toastMsg}
      </div>
    </>
  );
}
