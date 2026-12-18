import { useEffect, useRef } from 'react';
import { EXPERIENCE_POINTS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import portraitImg from '../assets/joshith-portrait.png';

export default function About({ monthsAtEsta, reducedMotion }) {
  const secRef = useRef(null);
  const tlFillRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !secRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.about-copy > p, .about .stats > div', {
        y: 30,
        opacity: 0,
        duration: 0.78,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.about',
          start: 'top 80%',
          once: true,
        },
      });

      if (tlFillRef.current) {
        gsap.to(tlFillRef.current, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: '.tl',
            start: 'top 72%',
            end: 'bottom 70%',
            scrub: 0.6,
          },
        });
      }

      const items = secRef.current.querySelectorAll('.tl .it');
      items.forEach((item) => {
        gsap.from(item, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: item,
            start: 'top 82%',
            once: true,
            onEnter: () => item.classList.add('on'),
          },
        });
      });

      gsap.from('.creds-wrap .cred-card', {
        y: 30,
        opacity: 0,
        duration: 0.72,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '.creds-wrap',
          start: 'top 85%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const tenureText =
    'June 2026 — Present' +
    (monthsAtEsta > 0 ? ` · ${monthsAtEsta} ${monthsAtEsta === 1 ? 'month' : 'months'}` : '');

  return (
    <section id="about" ref={secRef}>
      <div className="about">
        <div className="stick">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r="96"
              fill="none"
              stroke="rgba(0,229,255,.38)"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <circle
              cx="100"
              cy="100"
              r="84"
              fill="none"
              stroke="rgba(124,92,255,.4)"
              strokeWidth="1"
              strokeDasharray="18 12 4 12"
            />
          </svg>
          <div className="avatar">
            <img className="avatar-logo" src={portraitImg} alt="Joshith K (Jo-Max)" />
          </div>
          <span
            className="deco"
            style={{
              width: 14,
              height: 14,
              background: 'var(--b)',
              top: '8%',
              right: '14%',
              boxShadow: '0 0 20px var(--b)',
            }}
          />
          <span
            className="deco"
            style={{
              width: 10,
              height: 10,
              background: 'var(--c)',
              bottom: '12%',
              left: '10%',
              animationDelay: '-2s',
              boxShadow: '0 0 18px var(--c)',
            }}
          />
        </div>

        <div className="about-copy">
          <span className="eyebrow">// 01 · ABOUT &amp; JOURNEY</span>
          <p className="lead">
            I&apos;m <span className="grad">Joshith K</span> (Jo-Max), a software developer from
            Kannur building full-stack web apps from screen to database.
          </p>
          <p style={{ color: 'var(--mut)', marginTop: '1.5rem', lineHeight: 1.7, maxWidth: '58ch' }}>
            My daily toolkit centers on React.js, JavaScript, Node.js, Express.js, and MongoDB.
            I&apos;ve shipped real-world applications covering REST API integration, full CRUD
            workflows, and database management—turning ideas into clean, practical software.
          </p>

          <div className="stats">
            <div>
              <b>5+</b>
              <span>Projects shipped</span>
            </div>
            <div>
              <b>{monthsAtEsta > 0 ? monthsAtEsta : 1}+</b>
              <span>Months at Esta</span>
            </div>
            <div>
              <b>3</b>
              <span>Languages spoken</span>
            </div>
            <div>
              <b>100%</b>
              <span>MERN &amp; UI focus</span>
            </div>
          </div>
        </div>
      </div>

      {/* Experience & Education Timeline */}
      <div style={{ marginTop: '12vh' }}>
        <span className="eyebrow" style={{ textAlign: 'center' }}>
          // EXPERIENCE &amp; EDUCATION
        </span>
        <div className="tl">
          <div className="tl-line">
            <div className="tl-fill" ref={tlFillRef} />
          </div>

          <div className="it">
            <span className="yr">{tenureText}</span>
            <h4>Software Developer · Esta Enterprises Pvt Ltd</h4>
            <p style={{ marginBottom: '.8rem' }}>
              Building and maintaining modern web applications, responsive UIs, REST APIs, and
              backend database operations for business software solutions.
            </p>
            <ul className="tl-bullets">
              {EXPERIENCE_POINTS.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>

          <div className="it">
            <span className="yr">2025</span>
            <h4>Bachelor of Computer Applications (BCA)</h4>
            <p>
              Graduated from College of Commerce, Kannur, Kerala—building a strong foundation in
              software engineering, databases, and web application development.
            </p>
          </div>
        </div>

        <div className="creds-wrap">
          <div className="cred-card">
            <span className="cred-type">Degree</span>
            <h4>Bachelor of Computer Applications</h4>
            <span className="cred-issuer">College of Commerce, Kannur · 2025</span>
            <p>Core computer science, database systems, and full-stack software fundamentals.</p>
          </div>
          <div className="cred-card">
            <span className="cred-type">Certification</span>
            <h4>Python Full Stack Development</h4>
            <span className="cred-issuer">Verified Full-Stack Track</span>
            <p>End-to-end web development covering frontend interfaces, backend APIs, and DBs.</p>
          </div>
          <div className="cred-card">
            <span className="cred-type">Languages</span>
            <h4>English · Malayalam · Hindi</h4>
            <span className="cred-issuer">Kannur, Kerala, India</span>
            <p>Clear communication across engineering teams, clients, and stakeholders.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
