import { demoClients, demoRecords } from "../data/demoRecords";

const tabLabels = {
  visual: "視覚",
  cognitiveLoad: "認知負荷",
  errorRecovery: "エラー回復",
  workflowFit: "業務フロー適合",
  psychologicalSafety: "心理的安全",
  performance: "パフォーマンス",
  learningOnboarding: "学習・導入",
  notifications: "通知",
  traceability: "トレーサビリティ",
};

const metricsLabels = {
  completionRate: "完了率",
  errorRate: "エラー率",
  undoUsage: "元に戻す利用率",
  decisionTime: "判断時間",
  confidenceScore: "確信度",
  interactionCount: "操作回数",
};

export const clientConfigs = {
  miniq: {
    id: "miniq",
    logoText: "MiniQ Ops",
    clientName: "MiniQ内部レビュー",
    tabLabels,
    microcopy: {
      headerNote: "現場エンジニアとバックオフィス担当者の実務条件に合わせたUX根拠を確認するためのデモです。",
      summary: "各タブで、設計判断がインタラクション、指標、追跡可能な証拠として見えるようにしています。",
    },
    metricsLabels,
    exampleRecords: {
      featuredCase: demoClients.miniq.featuredCase,
      supportPhone: demoClients.miniq.supportPhone,
      taskList: demoRecords.todayTasks,
    },
    featureVisibility: {
      evidence: true,
      metrics: true,
      interactionLog: true,
    },
  },
  fieldlink: {
    id: "fieldlink",
    logoText: "FieldLink Service",
    clientName: "FieldLinkパイロットデモ",
    tabLabels: {
      ...tabLabels,
      workflowFit: "業務フロー適合",
      notifications: "通知",
    },
    microcopy: {
      headerNote: "信頼、回復、引き継ぎのしやすさを中心に、クライアント向けに説明できる比較デモです。",
      summary: "汎用CRM的な見え方と、業務フローに沿った画面構造を比較しながら説明できます。",
    },
    metricsLabels,
    exampleRecords: {
      featuredCase: demoClients.fieldlink.featuredCase,
      supportPhone: demoClients.fieldlink.supportPhone,
      taskList: demoRecords.todayTasks,
    },
    featureVisibility: {
      evidence: true,
      metrics: true,
      interactionLog: true,
    },
  },
};

export const defaultClientId = "miniq";
