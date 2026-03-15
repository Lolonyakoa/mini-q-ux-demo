import { useEffect, useMemo, useState } from "react";
import AppShell from "./AppShell";
import { routes } from "./routes";
import useClientConfig from "../hooks/useClientConfig";
import { getContrastModeDescription } from "../utils/accessibility";

export default function App() {
  const { clientId, setClientId, config, clientOptions } = useClientConfig();
  const [activeTab, setActiveTab] = useState(routes[0].id);
  const [highContrast, setHighContrast] = useState(false);
  const [showMetrics, setShowMetrics] = useState(true);

  useEffect(() => {
    document.documentElement.dataset.contrast = highContrast ? "high" : "default";
    document.documentElement.lang = "ja";
    document.title = `${config.logoText} UXデモ`;
  }, [config.logoText, highContrast]);

  const activeRoute = useMemo(
    () => routes.find((route) => route.id === activeTab) || routes[0],
    [activeTab],
  );

  const ActiveDemo = activeRoute.component;

  return (
    <AppShell
      config={config}
      clientId={clientId}
      clientOptions={clientOptions}
      onClientChange={setClientId}
      highContrast={highContrast}
      onHighContrastChange={setHighContrast}
      showMetrics={showMetrics}
      onShowMetricsChange={setShowMetrics}
      routes={routes}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <p className="sr-only" aria-live="polite">
        {getContrastModeDescription(highContrast)}
      </p>
      <ActiveDemo config={config} showMetrics={showMetrics} />
    </AppShell>
  );
}
