import { useMemo, useRef, useState } from 'react';
import { CONFIG } from '../data/portfolioData';
import { useMagneticButton, useRevealRef } from '../hooks/usePortfolioHooks';

export default function Contact({ onToast, reducedMotion, finePointer }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const previewRef = useRef(null);
  const leftRef = useRevealRef();
  const formRef = useRevealRef();
  const submitBtnRef = useMagneticButton(finePointer && !reducedMotion);

  const contactRows = useMemo(() => {
    const rows = [{ label: 'Location', value: 'Kannur, Kerala, India', type: 'text' }];
    if (CONFIG.email) rows.push({ label: 'Email', value: CONFIG.email, type: 'copy' });
    if (CONFIG.phone) rows.push({ label: 'Phone', value: CONFIG.phone, type: 'copy' });
    if (CONFIG.github) rows.push({ label: 'GitHub', value: CONFIG.github, type: 'link' });
    if (CONFIG.linkedin) rows.push({ label: 'LinkedIn', value: CONFIG.linkedin, type: 'link' });
    rows.push({
      label: 'Live demo',
      value: 'https://payflowsa.netlify.app/',
      display: 'payflowsa.netlify.app',
      type: 'link',
    });
    return rows;
  }, []);

  const builtMessage = `Hi Joshith, I'm ${name.trim() || 'a visitor'}. ${
    message.trim() || "I'd like to talk about a project."
  }`;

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
    copyText(builtMessage, 'Message copied', previewRef.current);
  }

  return (
    <section className="sec" id="contact" data-sec>
      <div className="wrap contact">
        <div className="reveal reveal-left" ref={leftRef}>
          <p className="kicker">// contact</p>
          <h2>Let&apos;s build something.</h2>
          <p>
            Write a short note on the right and copy it, then send it however you like. It starts
            with who you are and what you have in mind.
          </p>
          <ul className="reach">
            {contactRows.map((row) => (
              <li key={row.label}>
                <span>{row.label}</span>
                {row.type === 'link' ? (
                  <a href={row.value} target="_blank" rel="noopener noreferrer">
                    {row.display || row.value.replace(/^https?:\/\//, '')}
                  </a>
                ) : (
                  <>
                    <span>{row.value}</span>
                    {row.type === 'copy' && (
                      <button
                        type="button"
                        className="mini"
                        onClick={() => copyText(row.value, `${row.label} copied`)}
                      >
                        Copy
                      </button>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
        <form className="panel reveal reveal-right" ref={formRef} style={{ '--d': '.12s' }} autoComplete="off" onSubmit={handleSubmit}>
          <label htmlFor="fName">
            Your name
            <input
              id="fName"
              name="name"
              type="text"
              placeholder="Anita Menon"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label htmlFor="fMsg">
            What would you like to build?
            <textarea
              id="fMsg"
              name="message"
              placeholder="A booking tool for my clinic, with an admin dashboard."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          <p className="preview" ref={previewRef} aria-live="polite">
            {builtMessage}
          </p>
          <button className="btn primary mag" ref={submitBtnRef} type="submit" style={{ justifySelf: 'start' }}>
            Copy message
          </button>
        </form>
      </div>
    </section>
  );
}
