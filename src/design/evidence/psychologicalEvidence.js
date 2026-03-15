import { designPrinciples, semanticColors } from "../tokens";

const psychologicalEvidence = {
  researchSummary:
    "心理的安全は文言、責め方の見せ方、サポート導線の有無で大きく変わる。OK例では責任追及より先に状態説明と回復方法を示す。",
  designPrinciples: [
    "業務画面では、責める文言を前面に出さない。",
    "エラーには必ず実務上の回復ルートを添える。",
    designPrinciples[0],
  ],
  okImprovements: [
    "責める言い方を、中立的な業務文言へ置き換える。",
    "困ったときの導線を固定位置に保つ。",
    "状態説明と個人責任の見せ方を分ける。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面5", href: "#reference-wireframe" },
    { label: "状態表示の考え方", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "状態表示の補助条件",
      items: semanticColors.map((item) => `${item.state}: ${item.avoids}`),
    },
  ],
};

export default psychologicalEvidence;
