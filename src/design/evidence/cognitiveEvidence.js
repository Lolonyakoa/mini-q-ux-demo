import { contrastTiers, designPrinciples } from "../tokens";

const cognitiveEvidence = {
  researchSummary:
    "認知負荷は見た目の密度ではなく、判断に入るまでの迷いと誤選択の問題として扱う。OK例では選択肢を絞り、補助操作を減らし、次の一手を固定表示する。",
  designPrinciples: [
    ...designPrinciples.slice(0, 2),
    "判断を求める前に、画面上の選択肢を先に減らす。",
    "案件一覧全体を走査しなくても、次にやることが見える状態を保つ。",
  ],
  okImprovements: [
    "本日の仕事を4件までに圧縮し、主操作を1つに絞る。",
    "優先度の低い操作から等価な視覚強度を外す。",
    "一覧の初期表示を実務に必要な列だけへ削る。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面2", href: "#reference-wireframe" },
    { label: "コントラスト基準", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "読み分けの階層",
      items: contrastTiers.slice(0, 3).map((item) => `${item.tier}: ${item.target}`),
    },
  ],
};

export default cognitiveEvidence;
