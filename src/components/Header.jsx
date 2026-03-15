import Toggle from "./Toggle";

export default function Header({
  title,
  logoText,
  clientName,
  clientId,
  clientOptions,
  onClientChange,
  highContrast,
  onHighContrastChange,
  showMetrics,
  onShowMetricsChange,
  summary,
}) {
  return (
    <header className="topbar card">
      <div className="topbar__brand">
        <span className="topbar__logo">{logoText}</span>
        <div>
          <h1>{title}</h1>
          <p>{clientName}</p>
          <p className="topbar__summary">{summary}</p>
        </div>
      </div>
      <div className="topbar__controls">
        <label className="select-field">
          <span>クライアント</span>
          <select value={clientId} onChange={(event) => onClientChange(event.target.value)}>
            {clientOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <Toggle label="高コントラスト" checked={highContrast} onChange={onHighContrastChange} />
        <Toggle label="指標" checked={showMetrics} onChange={onShowMetricsChange} />
      </div>
    </header>
  );
}
