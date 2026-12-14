import { useRevealRef } from '../hooks/usePortfolioHooks';

export default function SectionDivider({ label }) {
  const ref = useRevealRef(0.15);

  return (
    <div className="wrap sec-div reveal" ref={ref} aria-hidden="true">
      <span className="div-line div-line-l" />
      <div className="div-center">
        <span className="div-ring" />
        <span className="div-diamond" />
        {label && <span className="div-label">{label}</span>}
      </div>
      <span className="div-line div-line-r" />
    </div>
  );
}
