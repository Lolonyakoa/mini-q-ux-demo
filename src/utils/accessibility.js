const toneLabels = {
  danger: "危険",
  warning: "警告",
  progress: "進行中",
  complete: "完了",
  neutral: "中立",
};

export function getStatusAssistiveText(label, tone) {
  return `${label}。${toneLabels[tone] || tone}の状態をテキストラベル付きで表示しています。`;
}

export function getContrastModeDescription(isHighContrast) {
  return isHighContrast
    ? "高コントラストモードが有効です。"
    : "標準コントラストモードが有効です。";
}

export function getLatencyMessage(latency) {
  if (latency <= 100) {
    return "即時反応なので、処理が受け付けられたことをすぐ理解できます。";
  }
  if (latency <= 1000) {
    return "短い待ち時間では、受付通知があれば十分で、長い進捗表示はまだ不要です。";
  }
  if (latency <= 3000) {
    return "3秒前後になると、二重送信を防ぐために進捗表示が必要です。";
  }
  return "長い待ち時間では、進捗、キャンセル、代替手段の案内が必要です。";
}
