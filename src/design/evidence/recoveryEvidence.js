import { designPrinciples, semanticColors } from "../tokens";

const recoveryEvidence = {
  researchSummary:
    "不可逆な失敗状態と、戻れる運用フローを比較する。OK例では状態、原因、次の一手を示したうえで、元に戻すや版履歴へ進める。",
  designPrinciples: [
    designPrinciples[0],
    "安心感は、復旧手段が見えてはじめて回復する。",
    "何が変わったか確認でき、安全に戻せると運用上の信頼が上がる。",
  ],
  okImprovements: [
    "破壊的操作の前に確認を入れる。",
    "10秒のUndoと自動保存状態を可視化する。",
    "行き止まりではなく、履歴と次アクション付きのエラーを出す。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面3", href: "#reference-wireframe" },
    { label: "状態色ルール", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "状態色の支え",
      items: semanticColors.map((item) => `${item.state}: ${item.usage} / ${item.contrast}`),
    },
  ],
};

export default recoveryEvidence;
