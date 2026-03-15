import { designPrinciples, verifyMatrix } from "../tokens";

const performanceEvidence = {
  researchSummary:
    "パフォーマンスに対する信頼は、単純な応答速度だけでなく、待ち時間中のフィードバック品質で決まる。OK例では即時反応、1秒後の進捗表示、長時間待機時の代替手段を備える。",
  designPrinciples: [
    "まず操作を受け付けたことを即時に知らせる。",
    "待ち時間中は二重送信を防ぐ。",
    designPrinciples[3],
  ],
  okImprovements: [
    "無反応に見える待ち時間をなくす。",
    "長い待ち時間に進捗と代替操作を添える。",
    "連打による重複送信を防ぐ。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面6", href: "#reference-wireframe" },
    { label: "環境条件の検証基準", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "検証の前提条件",
      items: verifyMatrix.map((item) => `${item.lux}: ${item.note}`),
    },
  ],
};

export default performanceEvidence;
