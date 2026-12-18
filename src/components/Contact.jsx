import { useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';

export default function Contact({ onToast, reducedMotion }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const secRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !secRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.contact .eyebrow, .contact h2, .contact .crow > *', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: secRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, secRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const builtMessage = `Hi Joshith, I'm ${name.trim() || 'a visitor'}. ${
    message.trim() || "I'd like to talk about a project."
  }`;

  const contactItems = useMemo(() => {
    const list = [{ label: 'Location', val: 'Kannur, Kerala, India', type: 'text' }];
    if (CONFIG.email) list.push({ label: 'Email', val: CONFIG.email, type: 'copy' });
    if (CONFIG.phone) list.push({ label: 'Phone', val: CONFIG.phone, type: 'copy' });
    return list;
  }, []);

  function copyText(text, okMsg, selectEl) {
    function fallback() {
      if (selectEl) {
        const range = document.createRange();
        range.selectNodeContents(selectEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
      onToast('Select and copy the text manually');
    }

    try {
      navigator.clipboard.writeText(text).then(() => onToast(okMsg), fallback);
    } catch {
      fallback();
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    copyText(builtMessage, 'Message copied to clipboard', previewRef.current);
  }

  return (
    <section className="contact" id="contact" ref={secRef}>
      <div className="cglow" aria-hidden="true" />
      <span className="eyebrow">// 05 · CONTACT</span>
      <h2>
        Let&apos;s build <br />
        <span className="grad">something great.</span>
      </h2>

      <div className="crow">
        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="fld">
            <input
              id="fName"
              name="name"
              type="text"
              placeholder=" "
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="fName">Your name</label>
            <i />
          </div>

          <div className="fld">
            <textarea
              id="fMsg"
              name="message"
              rows={3}
              placeholder=" "
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <label htmlFor="fMsg">What would you like to build?</label>
            <i />
          </div>

          <p className="msg-preview" ref={previewRef} aria-live="polite">
            {builtMessage}
          </p>

          <button className="btn" type="submit" style={{ marginTop: '1.2rem' }} data-cur="COPY">
            Copy message →
          </button>
        </form>

        <div className="cinfo">
          {contactItems.map((item) => (
            <div key={item.label}>
              <span className="cinfo-label">{item.label}</span>
              {item.type === 'copy' ? (
                <button
                  type="button"
                  className="mail"
                  onClick={() => copyText(item.val, `${item.label} copied`)}
                >
                  {item.val}
                </button>
              ) : (
                <p className="loc">{item.val}</p>
              )}
            </div>
          ))}

          <div>
            <span className="cinfo-label">Live Project</span>
            <a
              className="mail"
              href="https://payflowsa.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              payflowsa.netlify.app ↗
            </a>
          </div>

          {(CONFIG.github || CONFIG.linkedin) && (
            <div className="soc">
              {CONFIG.github && (
                <a
                  href={CONFIG.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                >
                  GH
                </a>
              )}
              {CONFIG.linkedin && (
                <a
                  href={CONFIG.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  IN
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
