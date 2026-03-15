import { contrastTiers, designPrinciples } from "../tokens";

const learningEvidence = {
  researchSummary:
    "導入では、最初から全部覚えさせる構造と、段階的に最初の成功体験へ導く構造を比較する。OK例は小さな段階、テンプレート、進捗表示で負荷を下げる。",
  designPrinciples: [
    "最初の案件登録成功をできるだけ早く置く。",
    "説明文だけでなく、進捗そのものを見せる。",
    designPrinciples[1],
  ],
  okImprovements: [
    "導入を3段階に分けて負荷を下げる。",
    "テンプレートとその場ヘルプで専門用語の壁を下げる。",
    "長いチュートリアルではなく、実務上の最初の成功へ進ませる。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面7", href: "#reference-wireframe" },
    { label: "案内表示の視認基準", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "案内文のコントラスト階層",
      items: contrastTiers.slice(0, 2).map((item) => `${item.tier}: ${item.value}`),
    },
  ],
};

export default learningEvidence;
