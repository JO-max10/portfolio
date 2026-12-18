import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Preloader from './components/Preloader';
import ProjectModal from './components/ProjectModal';
import World3D, { WORLD_ZONES } from './components/World3D';
import WorldHUD from './components/WorldHUD';
import ZoneOverlay from './components/ZoneOverlay';

export default function App() {
  const worldRef = useRef(null);
  const [nearZone, setNearZone] = useState(null);
  const [activeZone, setActiveZone] = useState(null);
  const [teaShopOpen, setTeaShopOpen] = useState(false);
  const [teaCount, setTeaCount] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [speed, setSpeed] = useState(0);
  const [carPos, setCarPos] = useState({ x: 0, z: 4, heading: 0 });
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [playMode, setPlayMode] = useState('car');
  const [touchControls, setTouchControls] = useState({});
  const [achievements, setAchievements] = useState([]);
  const [toastMsg, setToastMsg] = useState('');

  const monthsAtEsta = useMemo(() => {
    const start = new Date(2025, 9, 1);
    const now = new Date();
    const m =
      (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth()) +
      1;
    return Math.max(1, m);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(''), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const handleUnlockAchievement = useCallback((id, title) => {
    setAchievements((prev) => {
      if (prev.some((a) => a.id === id)) return prev;
      return [...prev, { id, title }];
    });
    setTimeout(() => {
      setAchievements((curr) => curr.filter((a) => a.id !== id));
    }, 4000);
  }, []);

  const handleSelectZone = useCallback((zoneId) => {
    worldRef.current?.teleportToZone(zoneId);
    if (zoneId === 'tea') {
      setActiveZone(null);
      setTeaShopOpen(true);
      return;
    }
    setTeaShopOpen(false);
    const isMainZone = WORLD_ZONES.some((z) => z.id === zoneId && z.id !== 'spawn');
    if (isMainZone) {
      setActiveZone(zoneId);
    } else {
      setActiveZone(null);
    }
  }, []);

  const handleOpenZone = useCallback((zoneId) => {
    if (!zoneId || zoneId === 'spawn') {
      setActiveZone(null);
      return;
    }
    if (zoneId === 'tea') {
      setActiveZone(null);
      setTeaShopOpen(true);
      return;
    }
    setActiveZone(zoneId);
  }, []);

  const handleOpenNear = useCallback(() => {
    if (!nearZone) return;
    if (nearZone.type === 'tea') {
      setTeaShopOpen(true);
    } else if (nearZone.type === 'project') {
      setSelectedProject(nearZone.project);
    } else if (nearZone.type === 'zone') {
      setActiveZone(nearZone.id);
    }
  }, [nearZone]);

  const handleBuyTea = useCallback(
    (tea) => {
      setTeaShopOpen(false);
      setPlayMode('walk');
      setTeaCount((c) => c + 1);
      worldRef.current?.drinkTea(tea.name);
      showToast(`Stepped out for free ${tea.name} — Cheers!`);
    },
    [showToast]
  );

  const handleTogglePlayMode = useCallback(() => {
    setPlayMode((prev) => {
      const next = prev === 'car' ? 'walk' : 'car';
      showToast(next === 'walk' ? 'Walking on foot (Human Explorer)' : 'Riding in Adventure SUV');
      return next;
    });
  }, [showToast]);

  const handleTouchChange = useCallback((key, val) => {
    setTouchControls((prev) => ({ ...prev, [key]: val }));
  }, []);

  const handleReset = useCallback(() => {
    setActiveZone(null);
    setTeaShopOpen(false);
    setSelectedProject(null);
    worldRef.current?.resetCar();
    showToast('Returned to Town Square');
  }, [showToast]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (selectedProject) setSelectedProject(null);
        else if (teaShopOpen) setTeaShopOpen(false);
        else if (activeZone) setActiveZone(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeZone, teaShopOpen, selectedProject]);

  return (
    <main className="world-shell">
      <Preloader />

      <World3D
        ref={worldRef}
        audioEnabled={audioEnabled}
        playMode={playMode}
        touchControls={touchControls}
        onNearZone={setNearZone}
        onOpenZone={handleOpenZone}
        onOpenProject={setSelectedProject}
        onOpenTeaShop={() => setTeaShopOpen(true)}
        onSpeedChange={setSpeed}
        onCarMove={setCarPos}
        onTogglePlayMode={handleTogglePlayMode}
        onUnlockAchievement={handleUnlockAchievement}
      />

      <WorldHUD
        nearZone={nearZone}
        activeZone={activeZone}
        teaShopOpen={teaShopOpen}
        teaCount={teaCount}
        speed={speed}
        carPos={carPos}
        audioEnabled={audioEnabled}
        playMode={playMode}
        achievements={achievements}
        onToggleAudio={() => setAudioEnabled((v) => !v)}
        onTogglePlayMode={handleTogglePlayMode}
        onSelectZone={handleSelectZone}
        onOpenNear={handleOpenNear}
        onCloseTeaShop={() => setTeaShopOpen(false)}
        onBuyTea={handleBuyTea}
        onReset={handleReset}
        onHonk={() => worldRef.current?.honk()}
        onTouchChange={handleTouchChange}
      />

      <ZoneOverlay
        zoneId={activeZone}
        monthsAtEsta={monthsAtEsta}
        onClose={() => setActiveZone(null)}
        onSelectProject={setSelectedProject}
        onToast={showToast}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      <div className={`toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">
        {toastMsg}
      </div>
    </main>
  );
}
