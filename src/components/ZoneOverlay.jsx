import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CONFIG,
  EXPERIENCE_POINTS,
  PROJECTS,
  SERVICES,
  SKILL_BARS,
  SKILL_GROUPS,
} from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import portraitImg from '../assets/joshith-portrait.png';

export default function ZoneOverlay({ zoneId, monthsAtEsta, onClose, onSelectProject, onToast }) {
  const panelRef = useRef(null);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!zoneId || !panelRef.current) return;
    gsap.fromTo(
      panelRef.current,
      { opacity: 0, y: 28, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'power3.out' }
    );
  }, [zoneId]);

  const builtMessage = useMemo(
    () =>
      `Hi Joshith, I'm ${name.trim() || 'a visitor'}. ${
        message.trim() || "I'd like to talk about a project."
      }`,
    [name, message]
  );

  if (!zoneId || zoneId === 'spawn') return null;

  function copyText(text, okMsg) {
    try {
      navigator.clipboard.writeText(text).then(
        () => onToast(okMsg),
        () => onToast('Copy failed — select manually')
      );
    } catch {
      onToast('Copy failed — select manually');
    }
  }

  return (
    <div
      className="zone-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="zone-card" ref={panelRef} role="dialog" aria-modal="true">
        <button type="button" className="zone-close" aria-label="Close panel" onClick={onClose}>
          ✕
        </button>

        {zoneId === 'about' && (
          <div className="zone-body">
            <div className="zone-about-head">
              <div className="zone-avatar">
                <img src={portraitImg} alt="Joshith K (Jo-Max)" />
              </div>
              <div>
                <span className="eyebrow">// ABOUT &amp; EXPERIENCE</span>
                <h2>
                  Joshith K <span className="grad">(Jo-Max)</span>
                </h2>
                <p className="zone-sub">
                  Full-Stack Software Developer · Kannur, Kerala, India
                </p>
              </div>
            </div>

            <p className="zone-p">
              I build web applications from the user interface down to the database using React.js,
              JavaScript, Node.js, Express.js, and MongoDB—covering REST API integration, CRUD
              operations, and clean responsive design.
            </p>

            <div className="zone-grid-2">
              <div className="zone-box">
                <span className="zone-box-tag">
                  June 2026 — Present{monthsAtEsta > 0 ? ` · ${monthsAtEsta}m` : ''}
                </span>
                <h3>Software Developer · Esta Enterprises Pvt Ltd</h3>
                <ul className="tl-bullets">
                  {EXPERIENCE_POINTS.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="zone-box">
                <span className="zone-box-tag">Education &amp; Credentials</span>
                <h3>BCA · College of Commerce, Kannur (2025)</h3>
                <p className="zone-p" style={{ marginTop: '.5rem' }}>
                  <strong>Certification:</strong> Python Full Stack Development
                </p>
                <p className="zone-p">
                  <strong>Languages:</strong> English, Malayalam, Hindi
                </p>
              </div>
            </div>
          </div>
        )}

        {zoneId === 'skills' && (
          <div className="zone-body">
            <span className="eyebrow">// SKILLS &amp; TOOLKIT</span>
            <h2>
              Tech Stack <span className="grad">&amp; Tools</span>
            </h2>

            <div className="zone-skill-groups">
              {SKILL_GROUPS.map((g) => (
                <div key={g.label} className="zone-skill-row">
                  <span className="skill-group-label">{g.label}</span>
                  <div className="badges">
                    {g.items.map((item) => (
                      <span className="zone-chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="bars" style={{ marginTop: '1.5rem' }}>
              {SKILL_BARS.map((bar) => (
                <div className="bar-r" key={bar.name}>
                  <span>{bar.name}</span>
                  <div>
                    <b style={{ '--w': `${bar.pct}%` }} />
                  </div>
                  <span className="mono" style={{ color: 'var(--b)', textAlign: 'right' }}>
                    {bar.pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {zoneId === 'work' && (
          <div className="zone-body">
            <span className="eyebrow">// SELECTED WORK (5 PROJECTS)</span>
            <h2>
              Things I&apos;ve <span className="grad">Built</span>
            </h2>

            <div className="zone-proj-grid">
              {PROJECTS.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  className="zone-proj-item"
                  onClick={() => onSelectProject(p)}
                >
                  <div className="zone-proj-top">
                    <span className="mono" style={{ color: 'var(--b)' }}>
                      {p.num} · {p.tag}
                    </span>
                    {p.link && <span className="zone-live">LIVE ↗</span>}
                  </div>
                  <h3>{p.title}</h3>
                  <p>{p.sum}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {zoneId === 'services' && (
          <div className="zone-body">
            <span className="eyebrow">// WHAT I BUILD</span>
            <h2>
              Full-Stack <span className="grad">Services</span>
            </h2>
            <div className="zone-grid-2" style={{ marginTop: '1.4rem' }}>
              {SERVICES.map((sv) => (
                <div className="zone-box" key={sv.num}>
                  <span className="zone-box-tag">{sv.num}</span>
                  <h3>{sv.title}</h3>
                  <p className="zone-p" style={{ marginTop: '.4rem' }}>
                    {sv.desc}
                  </p>
                  <span className="mono" style={{ fontSize: '.76rem', color: 'var(--b)' }}>
                    {sv.meta}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {zoneId === 'contact' && (
          <div className="zone-body">
            <span className="eyebrow">// CONTACT</span>
            <h2>
              Let&apos;s build <span className="grad">something great.</span>
            </h2>

            <form
              className="zone-form"
              onSubmit={(e) => {
                e.preventDefault();
                copyText(builtMessage, 'Message copied to clipboard');
              }}
            >
              <div className="fld">
                <input
                  id="zName"
                  type="text"
                  placeholder=" "
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <label htmlFor="zName">Your name</label>
                <i />
              </div>

              <div className="fld">
                <textarea
                  id="zMsg"
                  rows={2}
                  placeholder=" "
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <label htmlFor="zMsg">What would you like to build?</label>
                <i />
              </div>

              <p className="msg-preview">{builtMessage}</p>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button type="submit" className="btn">
                  Copy message →
                </button>
                <a
                  className="ghost"
                  href="https://payflowsa.netlify.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Live Demo: PayFlow ↗
                </a>
                {CONFIG.email && (
                  <button
                    type="button"
                    className="ghost"
                    onClick={() => copyText(CONFIG.email, 'Email copied')}
                  >
                    {CONFIG.email}
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
