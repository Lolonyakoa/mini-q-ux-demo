import {
  contrastTiers,
  designPrinciples,
  forbiddenPairs,
  lensData,
  semanticColors,
  verifyMatrix,
} from "../tokens";

const visualEvidence = {
  researchSummary:
    "視認性は単なる配色の問題ではなく、加齢視覚と照明環境を含んだ条件設計として扱う。45〜65歳のレンズ透過率モデル、コントラスト階層、状態色ルール、照明検証帯を合わせて判断する。",
  designPrinciples,
  okImprovements: [
    "本文を最低保証ではなくTier B以上へ引き上げる。",
    "長波長寄りの警告色と明確な境界で、反射や青成分低下時も状態が崩れにくい。",
    "推奨配色だけでなく禁止ペアも示し、なぜ避けるべきかを説明できる。",
  ],
  sources: [
    { label: "同梱PDF", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
    { label: "デザイントークン原本", href: "#reference-token-file" },
    { label: "ワイヤーフレーム要件", href: "#reference-wireframe" },
  ],
  tokenEvidence: [
    {
      label: "コントラスト階層",
      items: contrastTiers.map((item) => `${item.tier}: ${item.value} / ${item.target}`),
    },
    {
      label: "レンズ加齢データ",
      items: lensData
        .filter((row) => row.nm === 430 || row.nm === 450 || row.nm === 600)
        .map((row) => `${row.nm}nm ${row.zone}: 45歳=${row.y45}% / 65歳=${row.y65}% / 比=${row.ratio}`),
    },
    {
      label: "状態色の根拠",
      items: semanticColors.map((item) => `${item.state}: ${item.rationale}`),
    },
    {
      label: "検証マトリクス",
      items: verifyMatrix.map((row) => `${row.lux}: 3000K ${row.k3000} / 6500K ${row.k6500}`),
    },
    {
      label: "禁止ペア",
      items: forbiddenPairs.map((item) => `${item.label}: ${item.reason}`),
    },
  ],
};

export default visualEvidence;
