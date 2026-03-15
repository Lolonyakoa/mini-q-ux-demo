import { designPrinciples, semanticColors } from "../tokens";

const workflowEvidence = {
  researchSummary:
    "業務フロー適合では、汎用営業CRMの構造と、現場業務に沿って現在状態・待ち先・期限・次アクションを1画面で扱える構造を比べる。",
  designPrinciples: [
    "画面は汎用ファネルではなく、実際の仕事の流れに合わせて構成する。",
    "引き継ぎが起きやすい業務では、担当、期限、履歴、書類を同じ面に置く。",
    designPrinciples[3],
  ],
  okImprovements: [
    "案件タイムラインを中心に置き、情報を複数タブへ散らさない。",
    "待ち先と次アクションを探さずに分かるようにする。",
    "見積、書類、期限を同じ運用面に集約する。",
  ],
  sources: [
    { label: "ワイヤーフレーム 画面4", href: "#reference-wireframe" },
    { label: "状態設計の基準", href: "/docs/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf" },
  ],
  tokenEvidence: [
    {
      label: "状態命名",
      items: semanticColors.map((item) => `${item.state}: ${item.usage}`),
    },
  ],
};

export default workflowEvidence;
