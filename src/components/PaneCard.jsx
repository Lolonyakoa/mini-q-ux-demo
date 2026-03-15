import Badge from "./Badge";

export default function PaneCard({ variant, title, description, children }) {
  const tone = variant === "ng" ? "danger" : "complete";
  const label = variant === "ng" ? "NG例" : "OK例";

  return (
    <article className={`pane-card pane-card--${variant}`}>
      <header className="pane-card__header">
        <div className="pane-card__eyebrow">
          <Badge tone={tone} solid>
            {label}
          </Badge>
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
      </header>
      <div className="pane-card__body">{children}</div>
    </article>
  );
}
