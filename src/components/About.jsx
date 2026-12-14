import { ABOUT_FACTS } from '../data/portfolioData';
import { useRevealRef } from '../hooks/usePortfolioHooks';

export default function About() {
  const headRef = useRevealRef();
  const mainRef = useRevealRef();
  const factsRef = useRevealRef();

  return (
    <section className="sec" id="about" data-sec>
      <div className="wrap">
        <div className="sec-head reveal reveal-left" ref={headRef}>
          <p className="kicker">// about</p>
          <h2>Interfaces, APIs and data, end to end.</h2>
        </div>
        <div className="about">
          <div className="about-main reveal reveal-left" ref={mainRef}>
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
          <dl className="panel facts reveal reveal-right" ref={factsRef} style={{ '--d': '.1s' }}>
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
