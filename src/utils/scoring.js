export const baselineMetrics = {
  completionRate: 42,
  errorRate: 18,
  undoUsage: 8,
  decisionTime: 18.4,
  confidenceScore: 58,
  interactionCount: 0,
};

const metricBounds = {
  completionRate: [0, 100],
  errorRate: [0, 100],
  undoUsage: [0, 100],
  decisionTime: [0, 999],
  confidenceScore: [0, 100],
  interactionCount: [0, 999],
  firstClickTime: [0, 999],
  errorCount: [0, 999],
  recoverySuccess: [0, 100],
  retryRate: [0, 100],
  doubleSubmitCount: [0, 999],
  abandonRate: [0, 100],
  timeToFirstValue: [0, 999],
  stepCompletionRate: [0, 100],
  helpDependency: [0, 100],
  interruptCount: [0, 999],
  taskResumeTime: [0, 999],
  notificationActionRate: [0, 100],
  searchSuccessTime: [0, 999],
  trustScore: [0, 100],
  historyUsage: [0, 999],
};

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function normalizeMetric(key, value) {
  const [min, max] = metricBounds[key] || [Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY];
  return clamp(Number(value) || 0, min, max);
}

export function normalizeMetrics(metrics) {
  return Object.fromEntries(Object.entries(metrics).map(([key, value]) => [key, normalizeMetric(key, value)]));
}

export function applyMetricUpdate(current, updates) {
  const next = { ...current };

  Object.entries(updates).forEach(([key, value]) => {
    const currentValue = next[key] ?? 0;
    const resolved = typeof value === "function" ? value(currentValue, next) : value;
    next[key] = normalizeMetric(key, resolved);
  });

  return next;
}

export function bumpPercent(value, delta) {
  return clamp((Number(value) || 0) + delta, 0, 100);
}

export function bumpTime(value, delta) {
  return clamp((Number(value) || 0) + delta, 0, 999);
}

export function bumpCount(value, delta = 1) {
  return clamp((Number(value) || 0) + delta, 0, 999);
}

export function deriveErrorRate(errorCount, totalInteractions) {
  if (!totalInteractions) {
    return 0;
  }

  return clamp((errorCount / totalInteractions) * 100, 0, 100);
}

export function deriveConfidence({ successCount = 0, errorCount = 0, recoveryCount = 0 }) {
  return clamp(55 + successCount * 9 + recoveryCount * 7 - errorCount * 11, 10, 100);
}
