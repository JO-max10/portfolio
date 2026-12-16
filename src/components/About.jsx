import { useEffect, useRef } from 'react';
import { ABOUT_FACTS } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useGsapHead } from '../hooks/usePortfolioHooks';

export default function About() {
  const secRef = useRef(null);
  const headRef = useRef(null);
  const mainRef = useRef(null);
  const factsRef = useRef(null);

  useGsapHead(headRef);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const mainItems = mainRef.current?.querySelectorAll('p, .code');
      if (mainItems?.length) {
        gsap.from(mainItems, {
          y: 34,
          x: -24,
          opacity: 0,
          filter: 'blur(4px)',
          duration: 0.78,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'filter,transform',
          scrollTrigger: {
            trigger: mainRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      }

      if (factsRef.current) {
        gsap.from(factsRef.current, {
          x: 42,
          y: 26,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: factsRef.current,
            start: 'top 85%',
            once: true,
          },
        });

        const factRows = factsRef.current.querySelectorAll('div');
        gsap.from(factRows, {
          y: 20,
          x: (i) => (i % 2 === 0 ? -18 : 18),
          opacity: 0,
          duration: 0.6,
          stagger: 0.09,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: factsRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }
    }, secRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="sec" id="about" data-sec ref={secRef}>
      <div className="wrap">
        <div className="sec-head" ref={headRef}>
          <p className="kicker">// about</p>
          <h2>Interfaces, APIs and data, end to end.</h2>
        </div>
        <div className="about">
          <div className="about-main" ref={mainRef}>
            <p>
              I&apos;m a software developer who builds web applications from the interface down to
              the database. My daily tools are React.js, JavaScript, Node.js, Express.js and
              MongoDB.
            </p>
            <p>
              I&apos;ve worked on real projects that cover REST API integration, CRUD operations and
              database management. I like learning new technologies and turning them into practical
              software people can use.
            </p>
            <p>
              I&apos;m based in Kannur, Kerala, and finished my BCA at College of Commerce, Kannur
              in 2025.
            </p>
            <div className="panel code">
              <div className="code-head">
                <i className="dot" />
                <i className="dot" />
                <i className="dot" />
                <span>jo-max.js</span>
              </div>
              <pre>
                <code>
                  <span className="k">const</span> joMax = {'{\n'}
                  {'  '}<span className="k">name</span>: <span className="s">&quot;Joshith K&quot;</span>,{'\n'}
                  {'  '}<span className="k">alias</span>: <span className="s">&quot;Jo-Max&quot;</span>,{'\n'}
                  {'  '}<span className="k">role</span>: <span className="s">&quot;Full-Stack Developer&quot;</span>,{'\n'}
                  {'  '}<span className="k">stack</span>: [<span className="s">&quot;React&quot;</span>, <span className="s">&quot;Node&quot;</span>, <span className="s">&quot;Express&quot;</span>, <span className="s">&quot;MongoDB&quot;</span>],{'\n'}
                  {'  '}<span className="k">base</span>: <span className="s">&quot;Kannur, Kerala&quot;</span>,{'\n'}
                  {'  '}<span className="k">now</span>: <span className="s">&quot;Esta Enterprises Pvt Ltd&quot;</span>,{'\n'}
                  {'};'}
                </code>
              </pre>
            </div>
          </div>
          <dl className="panel facts" ref={factsRef}>
            {ABOUT_FACTS.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
