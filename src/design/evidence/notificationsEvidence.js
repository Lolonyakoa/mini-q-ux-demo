import { designPrinciples, semanticColors } from "../tokens";

const notificationsEvidence = {
  researchSummary:
    "通知の質は割り込み制御として設計する。OK例では、緊急度ごとに即時・まとめ・サイレントを分け、なぜ通知されたかと次アクションを見せる。",
  designPrinciples: [
    "緊急度は色だけでなく、ラベル、出し方、飛び先で表現する。",
    "中程度の通知はまとめやスヌーズで作業復帰しやすくする。",
    designPrinciples[0],
  ],
  okImprovements: [
    "P0、P1、P2の扱いを分ける。",
    "理由と次アクション付きで対象案件へ1クリック遷移できる。",
    "まとめ通知とスヌーズで割り込み負荷を下げる。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面8", href: "#reference-wireframe" },
    { label: "状態色の根拠", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "通知状態の根拠",
      items: semanticColors.map((item) => `${item.state}: ${item.rationale}`),
    },
  ],
};

export default notificationsEvidence;
