import { formatMetricValue } from "../utils/formatters";

const coreMetrics = [
  "completionRate",
  "errorRate",
  "undoUsage",
  "decisionTime",
  "confidenceScore",
  "interactionCount",
];

export default function MetricsPanel({ metrics, labels, extraMetrics = [], note, title = "ライブ指標" }) {
  return (
    <section className="metrics-panel card">
      <div className="panel-heading">
        <h3>{title}</h3>
        {note ? <p>{note}</p> : null}
      </div>
      <div className="metric-grid">
        {coreMetrics.map((key) => (
          <div key={key} className="metric-card">
            <span className="metric-card__label">{labels[key] || key}</span>
            <strong className="metric-card__value">{formatMetricValue(key, metrics[key])}</strong>
          </div>
        ))}
        {extraMetrics.map((item) => (
          <div key={item.key || item.label} className="metric-card metric-card--extra">
            <span className="metric-card__label">{item.label}</span>
            <strong className="metric-card__value">
              {item.formatter ? item.formatter(item.value) : formatMetricValue(item.key, item.value)}
            </strong>
          </div>
        ))}
      </div>
    </section>
  );
}
