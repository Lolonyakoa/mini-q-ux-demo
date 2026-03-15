import Header from "../components/Header";
import TabNav from "../components/TabNav";

export default function AppShell({
  config,
  clientId,
  clientOptions,
  onClientChange,
  highContrast,
  onHighContrastChange,
  showMetrics,
  onShowMetricsChange,
  routes,
  activeTab,
  onTabChange,
  children,
}) {
  return (
    <div className="app-shell">
      <Header
        title="MiniQ OpsのUXデザインに関する証拠"
        logoText={config.logoText}
        clientName={config.clientName}
        clientId={clientId}
        clientOptions={clientOptions}
        onClientChange={onClientChange}
        highContrast={highContrast}
        onHighContrastChange={onHighContrastChange}
        showMetrics={showMetrics}
        onShowMetricsChange={onShowMetricsChange}
        summary={config.microcopy.summary}
      />

      <div className="app-shell__intro card">
        <p>{config.microcopy.headerNote}</p>
      </div>

      <TabNav routes={routes} activeTab={activeTab} onChange={onTabChange} labels={config.tabLabels} />

      <main className="app-shell__body">{children}</main>
    </div>
  );
}
