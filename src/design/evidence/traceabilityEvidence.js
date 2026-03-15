import { designPrinciples, verifyMatrix } from "../tokens";

const traceabilityEvidence = {
  researchSummary:
    "トレーサビリティでは、履歴を見える化すると説明責任と信頼が上がることを示す。OK例では、変更者、日時、前後値、変更理由、検索、ロールバック参照を見せる。",
  designPrinciples: [
    "重要変更には、読めて検索できる履歴が必要。",
    "前後値だけでなく、変更理由も同じくらい重要。",
    designPrinciples[3],
  ],
  okImprovements: [
    "見えない変更履歴を監査面として明示する。",
    "サポートに頼らず過去変更や差分を確認できる。",
    "ロールバック参照を付けて、何が起きたか説明しやすくする。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面9", href: "#reference-wireframe" },
    { label: "安全設計の検証観点", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "検証観点",
      items: verifyMatrix.map((item) => `${item.lux}: ${item.k3000} / ${item.k6500}`),
    },
  ],
};

export default traceabilityEvidence;
