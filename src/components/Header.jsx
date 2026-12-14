import { NAV_LINKS } from '../data/portfolioData';

export default function Header({ activeSection }) {
  return (
    <header className="bar" id="top">
      <div className="wrap bar-in">
        <a className="brand" href="#top" aria-label="Jo-Max, back to top">
          <span className="logo">JM</span>Jo-Max
        </a>
        <nav className="links" aria-label="Sections">
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              aria-current={activeSection === link.id ? 'true' : 'false'}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="progress" />
    </header>
  );
}
