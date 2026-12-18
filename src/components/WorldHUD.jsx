import { useEffect, useState } from 'react';
import { EXTRA_LANDMARKS, PROJECT_PADS, WORLD_ZONES } from './World3D';

const TEA_MENU = [
  { id: 'masala', name: 'Kerala Masala Chai', tag: 'FREE · FUN', desc: 'Steaming hot milk tea brewed with crushed cardamom, ginger & spices' },
  { id: 'sulaimani', name: 'Sulaimani Spiced Tea', tag: 'FREE · FUN', desc: 'Golden honeyed black tea with lemon & warm cloves' },
  { id: 'ginger', name: 'Fresh Ginger Mint Tea', tag: 'FREE · FUN', desc: 'Soothing garden mint & spicy ginger infusion' },
  { id: 'iced', name: 'Coastal Lemon Iced Tea', tag: 'FREE · FUN', desc: 'Chilled sea-breeze citrus cooler over ice' },
];

function TownMapCanvas({ carPos, onPickLocation, compact = false }) {
  // Huge Town spans x: -165..165, z: -160..125
  const toX = (v) => Math.max(5, Math.min(95, ((v + 165) / 330) * 100));
  const toY = (v) => Math.max(5, Math.min(95, ((v + 160) / 285) * 100));
  const carDeg = -((carPos?.heading || 0) * 180) / Math.PI;

  return (
    <div className={`radar-map ${compact ? 'radar-mini-map' : ''}`}>
      {/* Town & Forest Land, Sandy Beach & Sea Coastline */}
      <div className="radar-forest-land" />
      <div className="radar-beach-strip" />
      <div className="radar-sea-water">
        {!compact && <span className="radar-sea-label">HARBOUR SEA</span>}
      </div>
      <div className="radar-pier-bar" style={{ left: `${toX(0)}%` }} />
      <div className="radar-pier-bar" style={{ left: `${toX(78)}%` }} />

      {/* Town Road Network Overlay */}
      <svg className="radar-roads-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
        <line x1={toX(0)} y1={toY(-135)} x2={toX(0)} y2={toY(102)} />
        <line x1={toX(-126)} y1={toY(-24)} x2={toX(126)} y2={toY(-24)} />
        <line x1={toX(-130)} y1={toY(74)} x2={toX(130)} y2={toY(74)} />
        <line x1={toX(-112)} y1={toY(-80)} x2={toX(-112)} y2={toY(74)} />
        <line x1={toX(112)} y1={toY(-80)} x2={toX(112)} y2={toY(74)} />
        <line x1={toX(-52)} y1={toY(-96)} x2={toX(-52)} y2={toY(74)} />
        <line x1={toX(52)} y1={toY(-96)} x2={toX(52)} y2={toY(74)} />
        <line x1={toX(-56)} y1={toY(-58)} x2={toX(56)} y2={toY(-58)} />
        <line x1={toX(-60)} y1={toY(24)} x2={toX(60)} y2={toY(24)} />
        <line x1={toX(-56)} y1={toY(-126)} x2={toX(56)} y2={toY(-126)} />
      </svg>

      {/* Main Town & Portfolio Destinations */}
      {WORLD_ZONES.map((z) => (
        <button
          key={z.id}
          type="button"
          className="radar-pin"
          title={z.label}
          style={{
            left: `${toX(z.x)}%`,
            top: `${toY(z.z)}%`,
            '--pc': z.color,
          }}
          onClick={(e) => {
            if (compact) return;
            e.stopPropagation();
            onPickLocation?.(z.id);
          }}
        >
          <i />
          {!compact && <span>{z.label}</span>}
        </button>
      ))}

      {/* Extra Town Landmarks, Clock Tower, Fountain Park, Piers & Houses */}
      {EXTRA_LANDMARKS.map((lm) => (
        <button
          key={lm.id}
          type="button"
          className="radar-landmark"
          title={lm.label}
          style={{
            left: `${toX(lm.x)}%`,
            top: `${toY(lm.z)}%`,
            '--pc': lm.color,
          }}
          onClick={(e) => {
            if (compact) return;
            e.stopPropagation();
            onPickLocation?.(lm.id);
          }}
        >
          <i />
          {!compact && <span>{lm.label}</span>}
        </button>
      ))}

      {/* 5 Project Locations */}
      {PROJECT_PADS.map((p) => (
        <div
          key={p.id}
          className="radar-proj-dot"
          title={p.label}
          style={{
            left: `${toX(p.x)}%`,
            top: `${toY(p.z)}%`,
          }}
        />
      ))}

      {/* Live Player / Car Arrow */}
      <div
        className="radar-car"
        title="You"
        style={{
          left: `${toX(carPos?.x ?? 0)}%`,
          top: `${toY(carPos?.z ?? 4)}%`,
          transform: `translate(-50%, -50%) rotate(${carDeg}deg)`,
        }}
      />
    </div>
  );
}

export default function WorldHUD({
  nearZone,
  activeZone,
  teaShopOpen,
  teaCount,
  speed,
  carPos,
  audioEnabled,
  playMode = 'car',
  achievements,
  onToggleAudio,
  onTogglePlayMode,
  onSelectZone,
  onOpenNear,
  onCloseTeaShop,
  onBuyTea,
  onReset,
  onHonk,
  onTouchChange,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [tab, setTab] = useState('controls');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMapOpen(false);
        onCloseTeaShop?.();
      }
      if (e.key.toLowerCase() === 'm' && !activeZone && !teaShopOpen) {
        setMapOpen((v) => !v);
      }
      if (e.key === 'Enter' && nearZone && !activeZone && !menuOpen && !mapOpen && !teaShopOpen) {
        onOpenNear?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeZone, nearZone, menuOpen, mapOpen, teaShopOpen, onOpenNear, onCloseTeaShop]);

  const bindTouch = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      onTouchChange?.(key, true);
    },
    onPointerUp: () => onTouchChange?.(key, false),
    onPointerLeave: () => onTouchChange?.(key, false),
    onPointerCancel: () => onTouchChange?.(key, false),
  });

  return (
    <div className="hud">
      {/* Top Bar */}
      <div className="hud-top">
        <div
          className="hud-brand"
          onClick={() => onSelectZone('spawn')}
          style={{ cursor: 'pointer' }}
          title="Drive to Town Square"
        >
          <span className="hud-badge">JO-MAX</span>
          <span className="hud-speed mono">{speed} KM/H</span>
          {teaCount > 0 && <span className="hud-speed mono">· {teaCount} Chai</span>}
        </div>

        <nav className="hud-zones" aria-label="Town destinations">
          {WORLD_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              className={`hud-pill ${activeZone === z.id ? 'active' : ''}`}
              onClick={() => onSelectZone(z.id)}
            >
              <i style={{ background: z.color }} />
              {z.label}
            </button>
          ))}
        </nav>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-btn"
            onClick={onTogglePlayMode}
            title="Switch between SUV Ride and Human Walk (F)"
          >
            {playMode === 'car' ? 'Walk (F)' : 'Drive SUV (F)'}
          </button>
          <button type="button" className="hud-btn" onClick={onHonk} title="Car Horn (H)">
            Honk
          </button>
          <button type="button" className="hud-btn" onClick={onToggleAudio} title="Sound Effects">
            {audioEnabled ? 'SFX On' : 'SFX Off'}
          </button>
          <button type="button" className="hud-btn" onClick={() => setMapOpen(true)} title="Open Town Map (M)">
            Map
          </button>
          <button type="button" className="hud-btn" onClick={() => setMenuOpen(true)} title="Menu">
            Menu
          </button>
          <button type="button" className="hud-btn" onClick={onReset} title="Reset to Town Square (R)">
            Reset
          </button>
        </div>
      </div>

      {/* Arrival Banner when near Tea Shop, Zone or Project */}
      {nearZone && !activeZone && !teaShopOpen && (
        <div className="hud-prompt">
          <span>
            {nearZone.type === 'tea' ? 'Jo-Max Tea Shop — Free Chai Break!' : <>Arrived at <b>{nearZone.label}</b></>}
          </span>
          <button type="button" className="hud-open-btn" onClick={onOpenNear}>
            {nearZone.type === 'tea' ? 'Get Out & Have Tea (Enter)' : 'Open (Enter)'}
          </button>
        </div>
      )}

      {/* Achievement Toasts */}
      <div className="hud-notifs" aria-live="polite">
        {achievements.map((a) => (
          <div key={a.id} className="hud-notif">
            <span>★</span> {a.title}
          </div>
        ))}
      </div>

      {/* Always-Visible Corner Mini-Map */}
      <button
        type="button"
        className="radar-corner-btn"
        onClick={() => setMapOpen(true)}
        title="Click to open full Town & Coast Map (M)"
      >
        <TownMapCanvas carPos={carPos} compact />
        <span className="radar-corner-label mono">TOWN MAP · M</span>
      </button>

      {/* Desktop Controls Hint */}
      <div className="hud-controls">
        <span><b>WASD / Arrows</b> {playMode === 'car' ? 'Ride' : 'Walk'}</span>
        <span><b>F</b> {playMode === 'car' ? 'Walk on Foot' : 'Enter SUV'}</span>
        <span><b>Space</b> Brake</span>
        <span><b>Drag</b> Look</span>
        <span><b>H</b> Honk</span>
        <span><b>M</b> Town Map</span>
        <span><b>R</b> Reset</span>
      </div>

      {/* Mobile Touch Controls */}
      <div className="touch-pad">
        <div className="touch-steer">
          <button type="button" className="tbtn" {...bindTouch('left')}>
            ◀
          </button>
          <button type="button" className="tbtn" {...bindTouch('right')}>
            ▶
          </button>
        </div>
        <div className="touch-pedals">
          <button type="button" className="tbtn" {...bindTouch('backward')}>
            BACK
          </button>
          <button type="button" className="tbtn tbtn-gas" {...bindTouch('forward')}>
            {playMode === 'car' ? 'RIDE' : 'WALK'}
          </button>
        </div>
      </div>

      {/* Interactive Tea Shop Menu Modal */}
      {teaShopOpen && (
        <div className="game-modal-wrap" onClick={onCloseTeaShop}>
          <div className="game-modal" onClick={(e) => e.stopPropagation()}>
            <div className="gm-head">
              <h3>Jo-Max Chai &amp; Tea Shop</h3>
              <button
                type="button"
                className="zone-close"
                onClick={onCloseTeaShop}
                aria-label="Close tea shop"
              >
                ✕
              </button>
            </div>
            <p className="gm-sub">
              Chai is free &amp; just for entertainment! Pick a cup to get out of your car, walk up to the counter, and have a hot tea.
            </p>
            <div className="tea-grid">
              {TEA_MENU.map((tea) => (
                <button
                  key={tea.id}
                  type="button"
                  className="tea-card"
                  onClick={() => onBuyTea?.(tea)}
                >
                  <div className="tea-card-top">
                    <strong>{tea.name}</strong>
                    <span className="tea-price mono">{tea.tag}</span>
                  </div>
                  <p>{tea.desc}</p>
                  <span className="tea-cta">Get Out &amp; Have Tea →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Interactive Large Town & Harbour Map Modal */}
      {mapOpen && (
        <div className="game-modal-wrap" onClick={() => setMapOpen(false)}>
          <div className="game-modal game-modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="gm-head">
              <h3>Coastal Town &amp; Exploration Map</h3>
              <button
                type="button"
                className="zone-close"
                onClick={() => setMapOpen(false)}
                aria-label="Close map"
              >
                ✕
              </button>
            </div>
            <p className="gm-sub">
              Explore the wide town avenues, downtown towers, Tea Shop, Fountain Park, Clock Tower, Sea Piers &amp; houses. Click any pin to travel right there.
            </p>
            <TownMapCanvas
              carPos={carPos}
              onPickLocation={(id) => {
                onSelectZone(id);
                setMapOpen(false);
              }}
            />
            <div className="map-legend mono">
              <span><b style={{ color: '#22c55e' }}>■</b> Park &amp; Woods</span>
              <span><b style={{ color: '#fb923c' }}>■</b> Tea Shop</span>
              <span><b style={{ color: '#eab308' }}>■</b> Town &amp; Houses</span>
              <span><b style={{ color: '#06b6d4' }}>■</b> Harbour &amp; Piers</span>
              <span><b style={{ color: '#e14d2a' }}>▲</b> You</span>
            </div>
          </div>
        </div>
      )}

      {/* Menu Modal */}
      {menuOpen && (
        <div className="game-modal-wrap" onClick={() => setMenuOpen(false)}>
          <div className="game-modal" onClick={(e) => e.stopPropagation()}>
            <div className="gm-head">
              <h3>Coastal Town Menu</h3>
              <button
                type="button"
                className="zone-close"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            <div className="gm-tabs">
              {['home', 'options', 'controls'].map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`gm-tab ${tab === t ? 'active' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>

            {tab === 'home' && (
              <div className="gm-content">
                <p>
                  Welcome to <b>Joshith K (Jo-Max)&apos;s</b> expansive Coastal Town 3D world! Cruise
                  across paved boulevards, downtown high-rises, Fountain Park, Clock Tower, and two
                  ocean piers.
                </p>
                <p>
                  Stop by the <b>Jo-Max Tea Shop</b> to order a fresh masala chai and watch your 3D
                  explorer drink it, or visit About Villa, Skills Tech Lab, Projects Blvd, Services,
                  and Contact Harbour.
                </p>
              </div>
            )}

            {tab === 'options' && (
              <div className="gm-content gm-options">
                <div className="gm-opt-row">
                  <span>Sound FX Synthesizer</span>
                  <button type="button" className="hud-btn" onClick={onToggleAudio}>
                    {audioEnabled ? 'Enabled' : 'Muted'}
                  </button>
                </div>
                <div className="gm-opt-row">
                  <span>Reset Town Ride</span>
                  <button
                    type="button"
                    className="hud-btn"
                    onClick={() => {
                      onReset();
                      setMenuOpen(false);
                    }}
                  >
                    Reset Position
                  </button>
                </div>
              </div>
            )}

            {tab === 'controls' && (
              <div className="gm-content">
                <p><b>W A S D / Arrows</b> — Drive SUV or Walk through town</p>
                <p><b>F</b> — Step out of SUV to walk on foot / Hop back in</p>
                <p><b>Space</b> — Gentle Brake</p>
                <p><b>Enter</b> — Open nearby Tea Shop, Cabin, or Project pad</p>
                <p><b>H / M / R</b> — Honk / Marked Town Map / Reset to Square</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
