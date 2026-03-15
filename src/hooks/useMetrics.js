import { useCallback, useState } from "react";
import { applyMetricUpdate, baselineMetrics, normalizeMetrics } from "../utils/scoring";

export default function useMetrics(initialMetrics = {}) {
  const [metrics, setMetrics] = useState(() =>
    normalizeMetrics({
      ...baselineMetrics,
      ...initialMetrics,
    }),
  );

  const updateMetrics = useCallback((updates) => {
    setMetrics((current) => applyMetricUpdate(current, updates));
  }, []);

  const bumpInteractions = useCallback(
    (updates = {}) => {
      updateMetrics({
        interactionCount: (value) => value + 1,
        ...updates,
      });
    },
    [updateMetrics],
  );

  const resetMetrics = useCallback(
    (nextMetrics = {}) => {
      setMetrics(
        normalizeMetrics({
          ...baselineMetrics,
          ...initialMetrics,
          ...nextMetrics,
        }),
      );
    },
    [initialMetrics],
  );

  return {
    metrics,
    updateMetrics,
    bumpInteractions,
    resetMetrics,
  };
}
