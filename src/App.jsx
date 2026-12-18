import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from './lib/gsapSetup';
import { useFinePointer, useReducedMotion } from './hooks/usePortfolioHooks';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Services from './components/Services';
import Contact from './components/Contact';
import ProjectModal from './components/ProjectModal';

export default function App() {
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();

  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [selectedProject, setSelectedProject] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  const toastTimerRef = useRef(0);
  const toastRef = useRef(null);

  const now = useMemo(() => new Date(), []);
  const monthsAtEsta = useMemo(
    () => Math.max(0, (now.getFullYear() - 2026) * 12 + now.getMonth() - 5),
    [now]
  );

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    setToastVisible(true);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2200);
  }, []);

  useEffect(() => {
    if (!ready) return;
    ScrollTrigger.refresh();
  }, [ready]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll('section[id]'));
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );

    sections.forEach((s) => spy.observe(s));
    return () => spy.disconnect();
}, []);

useEffect(() => {
  if (!toastVisible || reducedMotion || !toastRef.current) return;
  gsap.fromTo(
    toastRef.current,
    { xPercent: -50, y: 18, scale: 0.92, opacity: 0 },
    { xPercent: -50, y: 0, scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(1.7)', overwrite: 'auto' }
  );
}, [toastVisible, toastMsg, reducedMotion]);

return (
    <>
    <Preloader onDone={() => setReady(true)} />
    <CustomCursor reducedMotion={reducedMotion} finePointer={finePointer} />
    <Navbar activeSection={activeSection} />

    <main>
      <Hero ready={ready} reducedMotion={reducedMotion} />
      <About monthsAtEsta={monthsAtEsta} reducedMotion={reducedMotion} />
      <Skills reducedMotion={reducedMotion} />
      <Projects onSelectProject={setSelectedProject} reducedMotion={reducedMotion} />
      <Services reducedMotion={reducedMotion} />
      <Contact onToast={showToast} reducedMotion={reducedMotion} />
    </main>

      <footer className="foot">
        <b>JO-MAX</b>
        <small>© {now.getFullYear()} Joshith K · Jo-Max. Full-Stack Developer · Kannur, Kerala.</small>
      </footer>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <div className={`toast${toastVisible ? ' show' : ''}`} ref={toastRef} role="status">
        {toastMsg}
      </div>
    </>
    );
}
