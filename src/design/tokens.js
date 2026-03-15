export const T = {
  canvas: "#F7F6F3",
  surface: "#FFFFFF",
  surfaceDim: "#EDEBE8",
  stroke: "#D5D1CD",
  strokeStrong: "#9B9590",

  textPrimary: "#1A1918",
  textSecondary: "#58524D",
  textDisabled: "#9B9590",

  dangerBadge: "#8C1C13",
  dangerTint: "#FDF0EF",
  dangerAccent: "#C0392B",
  warningBadge: "#7C3B00",
  warningTint: "#FDF5EC",
  warningAccent: "#E8810A",
  progressBadge: "#1C3F7A",
  progressTint: "#EEF2FB",
  progressAccent: "#2456B5",
  completeBadge: "#1C5422",
  completeTint: "#EEF6EE",
  completeAccent: "#2E7D32",
  neutralBadge: "#4A4540",
  neutralTint: "#F3F1EF",
  neutralAccent: "#7A736E",

  ctaPrimary: "#1E4D8C",
  ctaPrimaryHover: "#163A6E",
  focusRing: "#2456B5",
};

export const lensData = [
  { nm: 400, y45: 1.2, y55: 0.91, y65: 0.5, ratio: 0.417, zone: "UV境界", risk: "extreme" },
  { nm: 430, y45: 29.57, y55: 27.4, y65: 23.24, ratio: 0.786, zone: "青紫", risk: "high" },
  { nm: 450, y45: 50.63, y55: 48.52, y65: 44.25, ratio: 0.874, zone: "青", risk: "high" },
  { nm: 480, y45: 62.65, y55: 60.85, y65: 57.11, ratio: 0.912, zone: "青緑", risk: "medium" },
  { nm: 500, y45: 68, y55: 66.38, y65: 63, ratio: 0.927, zone: "緑青", risk: "medium" },
  { nm: 520, y45: 73.23, y55: 71.82, y65: 68.85, ratio: 0.94, zone: "緑", risk: "low" },
  { nm: 550, y45: 80.51, y55: 79.43, y65: 77.13, ratio: 0.958, zone: "緑黄", risk: "low" },
  { nm: 600, y45: 93.01, y55: 92.59, y65: 91.69, ratio: 0.986, zone: "赤橙", risk: "safe" },
  { nm: 650, y45: 99.32, y55: 99.27, y65: 99.18, ratio: 0.999, zone: "赤", risk: "safe" },
];

export const riskColor = {
  extreme: "#8C1C13",
  high: "#7C3B00",
  medium: "#1C3F7A",
  low: "#4A4540",
  safe: "#1C5422",
};

export const riskLabel = {
  extreme: "要注意",
  high: "高リスク",
  medium: "中リスク",
  low: "低リスク",
  safe: "安全域",
};

export const riskBg = {
  extreme: "#FDF0EF",
  high: "#FDF5EC",
  medium: "#EEF2FB",
  low: "#F3F1EF",
  safe: "#EEF6EE",
};

export const contrastTiers = [
  {
    tier: "Tier A — 絶対下限",
    value: "4.5:1",
    target: "本文・大きめラベルの最低保証",
    basis:
      "WCAG 2.2 AA。典型的な加齢によるコントラスト感度低下を考慮した、実装上の下限。",
    note:
      "外光反射や低照度では実効コントラストがさらに下がるため、設計目標ではなく最低保証として扱う。",
    color: "#7C3B00",
    bg: "#FDF5EC",
  },
  {
    tier: "Tier B — 基本目標",
    value: "7:1",
    target: "本文テキスト・バッジ・補助ラベル全般",
    basis:
      "WCAG 2.2 AAA と高齢者研究を踏まえた標準目標。45〜65歳現場ユーザー向けの既定テーマ基準。",
    note:
      "300lx〜750lxの照度変動と反射グレアを見込んだ通常運用の標準値。",
    color: "#1C3F7A",
    bg: "#EEF2FB",
  },
  {
    tier: "Tier C — 安全マージン",
    value: "10:1",
    target: "主要CTA・重要数値・エラー・期限・次アクション",
    basis:
      "ETSI推奨値と外光反射前提の安全設計。誤操作が業務損失に直結する要素に重点配分する。",
    note:
      "すべてを10:1へ寄せるのではなく、情報階層に応じて配分するのが前提。",
    color: "#1C5422",
    bg: "#EEF6EE",
  },
  {
    tier: "非テキスト下限",
    value: "3:1",
    target: "入力欄境界・バッジ外枠・フォーカスリング・アイコン",
    basis: "WCAG 2.2 非テキストコントラストの最低条件。",
    note:
      "細線だけで意味を持たせない。形状、ラベル、アイコンで冗長化する前提。",
    color: "#4A4540",
    bg: "#F3F1EF",
  },
];

export const verifyMatrix = [
  {
    lux: "150 lx",
    k3000: "◎ 必須",
    k6500: "◎ 必須",
    note: "法令下限帯。暗い現場や夜間の確認作業も想定する。",
  },
  {
    lux: "300 lx",
    k3000: "◎ 必須",
    k6500: "◎ 必須",
    note: "一般事務作業の最低帯。通常オフィスの基準線。",
  },
  {
    lux: "500 lx",
    k3000: "◎ 必須",
    k6500: "◎ 必須",
    note: "推奨作業照度の中心値。VDT作業の確認帯と重なる。",
  },
  {
    lux: "750 lx",
    k3000: "△ 推奨",
    k6500: "◎ 必須",
    note: "高照度帯。グレアと反射が最大化しやすい。",
  },
  {
    lux: "500 lx + 反射",
    k3000: "△ 推奨",
    k6500: "△ 推奨",
    note: "窓際やガラス反射を模した高フレア条件で破綻しないかを見る。",
  },
];

export const semanticColors = [
  {
    state: "危険",
    usage: "期限超過 / 差戻し",
    badgeHex: T.dangerBadge,
    tintHex: T.dangerTint,
    accentHex: T.dangerAccent,
    contrast: "8.3:1",
    tier: "Tier B",
    rationale:
      "赤橙系は600nm帯で加齢影響が小さく、短波長依存を避けられる。紫や暗赤との混同を避けるため純赤より橙側へ寄せる。",
    avoids: "紫との隣接禁止",
  },
  {
    state: "警告",
    usage: "納期リスク / 返信待ち",
    badgeHex: T.warningBadge,
    tintHex: T.warningTint,
    accentHex: T.warningAccent,
    contrast: "7.6:1",
    tier: "Tier B",
    rationale:
      "深いアンバーは白地で崩れやすい黄色を避け、加齢条件でも判別しやすい。黄系だけで警告を表現しない。",
    avoids: "黄（#FFD700系）との隣接禁止",
  },
  {
    state: "進行中",
    usage: "担当中 / 対応中",
    badgeHex: T.progressBadge,
    tintHex: T.progressTint,
    accentHex: T.progressAccent,
    contrast: "9.4:1",
    tier: "Tier B",
    rationale:
      "短波長リスク帯である青は、深い紺色で輝度差を稼ぎ、色相ではなく明度差で識別させる。青単独で意味を伝えない。",
    avoids: "緑・シアンとの隣接禁止",
  },
  {
    state: "完了",
    usage: "承認済 / 完了",
    badgeHex: T.completeBadge,
    tintHex: T.completeTint,
    accentHex: T.completeAccent,
    contrast: "7.8:1",
    tier: "Tier B",
    rationale:
      "フォレストグリーンは進行中の青から十分に離して運用する。シアンやティールは青と混同しやすいので避ける。",
    avoids: "青・シアン・ティールとの隣接禁止",
  },
  {
    state: "中立",
    usage: "保留 / 未割当",
    badgeHex: T.neutralBadge,
    tintHex: T.neutralTint,
    accentHex: T.neutralAccent,
    contrast: "8.4:1",
    tier: "Tier B",
    rationale:
      "ウォームグレーは照明色温度の変動で青みが乗りにくく、進行中の青との誤認を避けやすい。",
    avoids: "黒との隣接時は明度差確認必須",
  },
];

export const environmentAssumptions = [
  {
    label: "対象ユーザー年齢",
    value: "45〜65歳",
    note:
      "設計基準は45〜65歳の現場ユーザー。80歳相当を基準にする過剰な表現は採らない。",
  },
  {
    label: "照明環境",
    value: "2700K〜7100K",
    note:
      "電球色から昼光色まで、色温度が変動しても意味が崩れないことを前提にする。",
  },
  {
    label: "作業照度",
    value: "150lx〜1000lx",
    note:
      "暗所、一般事務、反射が強い条件まで含めて確認する。",
  },
];

export const designPrinciples = [
  "情報伝達を色相単独に依存させない。",
  "本文は7:1を標準とし、重要操作だけ10:1級へ配分する。",
  "青系の弱い彩度差で状態を伝えない。",
  "照度と色温度が変わる環境でも部品単位で破綻しない設計にする。",
];

export const forbiddenPairs = [
  {
    pair: ["#FFD700", "#FFFFFF"],
    label: "黄 / 白",
    reason:
      "白背景に鮮やかな黄はグレア条件で崩れやすく、警告色としての判別耐性が低い。",
  },
  {
    pair: ["#2196F3", "#4CAF50"],
    label: "青 / 緑",
    reason:
      "色相差だけで状態を分けると、加齢条件では青と緑の意味が不安定になる。",
  },
  {
    pair: ["#1A237E", "#212121"],
    label: "濃紺 / 濃灰",
    reason:
      "低照度では濃紺が明度差に頼りすぎるため、境界と意味が弱くなりやすい。",
  },
  {
    pair: ["#7B1FA2", "#B71C1C"],
    label: "紫 / 暗赤",
    reason:
      "短波長成分が落ちる条件では紫と暗赤の区別が崩れやすい。",
  },
];

export const tierColorMap = {
  "Tier A": "#7C3B00",
  "Tier B": "#1C3F7A",
  "Tier C": "#1C5422",
  "Tier A超": "#7C3B00",
  "Tier B超": "#1C3F7A",
  "Tier C超": "#1C5422",
  "非テキスト": "#4A4540",
  "WCAG 2.2": "#4A4540",
};

export const semanticRoles = {
  danger: semanticColors[0],
  warning: semanticColors[1],
  progress: semanticColors[2],
  complete: semanticColors[3],
  neutral: semanticColors[4],
};
