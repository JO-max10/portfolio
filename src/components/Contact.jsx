import { useEffect, useMemo, useRef, useState } from 'react';
import { CONFIG } from '../data/portfolioData';
import { gsap } from '../lib/gsapSetup';
import { useMagneticButton } from '../hooks/usePortfolioHooks';

export default function Contact({ onToast, reducedMotion, finePointer }) {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const secRef = useRef(null);
  const previewRef = useRef(null);
  const leftRef = useRef(null);
  const formRef = useRef(null);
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

  useEffect(() => {
    if (reducedMotion) {
      leftRef.current?.classList.add('in');
      return;
    }

    const ctx = gsap.context(() => {
      if (leftRef.current) {
        const leftItems = leftRef.current.querySelectorAll('.kicker, h2, p, .reach li');
        gsap.from(leftItems, {
          y: 28,
          x: -22,
          opacity: 0,
          filter: 'blur(4px)',
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'filter,transform',
          scrollTrigger: {
            trigger: leftRef.current,
            start: 'top 85%',
            once: true,
            onEnter: () => leftRef.current?.classList.add('in'),
          },
        });
      }

      if (formRef.current) {
        gsap.from(formRef.current, {
          x: 42,
          y: 26,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: formRef.current,
            start: 'top 85%',
            once: true,
          },
        });

        const fields = formRef.current.querySelectorAll('label, .preview, button');
        gsap.from(fields, {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.14,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: formRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      }
    }, secRef);

    return () => ctx.revert();
  }, [reducedMotion]);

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
    <section className="sec" id="contact" data-sec ref={secRef}>
      <div className="wrap contact">
        <div ref={leftRef}>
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
        <form className="panel" ref={formRef} autoComplete="off" onSubmit={handleSubmit}>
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
