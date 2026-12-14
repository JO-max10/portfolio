import { NAV_LINKS } from '../data/portfolioData';

const RAIL_SECTIONS = [{ id: 'hero', label: 'Intro' }, ...NAV_LINKS];

export default function ScrollRails({ activeSection }) {
  return (
    <div className="scroll-rails" aria-hidden="true">
      {/* Left animated cyber rail & section telemetry */}
      <aside className="rail rail-l">
        <div className="rail-track">
          <div className="rail-fill" />
          <div className="rail-spark" />
        </div>
        <ul className="rail-nodes">
          {RAIL_SECTIONS.map((sec, idx) => {
            const isActive = activeSection === sec.id;
            return (
              <li key={sec.id} className={isActive ? 'active' : ''}>
                <span className="rail-dot" />
                <span className="rail-tag">
                  0{idx + 1} {sec.label}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Right animated scroll energy beam & floating telemetry */}
      <aside className="rail rail-r">
        <div className="rail-track">
          <div className="rail-fill rail-fill-r" />
          <div className="rail-spark rail-spark-r" />
        </div>
        <div className="rail-orb" />
      </aside>
    </div>
  );
}
