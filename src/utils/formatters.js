export function formatPercent(value) {
  return `${Math.round(Number(value) || 0)}%`;
}

export function formatSeconds(value) {
  const safe = Number(value) || 0;
  return `${safe >= 10 ? safe.toFixed(0) : safe.toFixed(1)}秒`;
}

export function formatScore(value) {
  return `${Math.round(Number(value) || 0)}/100`;
}

export function formatCount(value) {
  return String(Math.round(Number(value) || 0));
}

export function formatMetricValue(key, value) {
  if (typeof value === "string") {
    return value;
  }

  switch (key) {
    case "completionRate":
    case "errorRate":
    case "undoUsage":
    case "recoverySuccess":
    case "retryRate":
    case "stepCompletionRate":
    case "notificationActionRate":
    case "abandonRate":
      return formatPercent(value);
    case "decisionTime":
    case "firstClickTime":
    case "searchSuccessTime":
    case "taskResumeTime":
    case "timeToFirstValue":
      return formatSeconds(value);
    case "confidenceScore":
    case "trustScore":
      return formatScore(value);
    default:
      return formatCount(value);
  }
}
