import PaneCard from "./PaneCard";

export default function ComparisonLayout({
  title,
  description,
  controls,
  leftTitle,
  leftDescription,
  rightTitle,
  rightDescription,
  left,
  right,
  footer,
}) {
  return (
    <section className="comparison">
      <header className="comparison__header">
        <h2>{title}</h2>
        <p>{description}</p>
      </header>

      {controls ? <div className="comparison__controls">{controls}</div> : null}

      <div className="comparison__grid">
        <PaneCard variant="ng" title={leftTitle} description={leftDescription}>
          {left}
        </PaneCard>
        <PaneCard variant="ok" title={rightTitle} description={rightDescription}>
          {right}
        </PaneCard>
      </div>

      {footer}
    </section>
  );
}
