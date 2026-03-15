import VisualDemo from "../features/visual/VisualDemo";
import CognitiveLoadDemo from "../features/cognitive-load/CognitiveLoadDemo";
import ErrorRecoveryDemo from "../features/error-recovery/ErrorRecoveryDemo";
import WorkflowFitDemo from "../features/workflow-fit/WorkflowFitDemo";
import PsychologicalSafetyDemo from "../features/psychological-safety/PsychologicalSafetyDemo";
import PerformanceDemo from "../features/performance/PerformanceDemo";
import LearningOnboardingDemo from "../features/learning-onboarding/LearningOnboardingDemo";
import NotificationsDemo from "../features/notifications/NotificationsDemo";
import TraceabilityDemo from "../features/traceability/TraceabilityDemo";

export const routes = [
  { id: "visual", label: "視覚", component: VisualDemo },
  { id: "cognitiveLoad", label: "認知負荷", component: CognitiveLoadDemo },
  { id: "errorRecovery", label: "エラー回復", component: ErrorRecoveryDemo },
  { id: "workflowFit", label: "業務フロー適合", component: WorkflowFitDemo },
  { id: "psychologicalSafety", label: "心理的安全", component: PsychologicalSafetyDemo },
  { id: "performance", label: "パフォーマンス", component: PerformanceDemo },
  { id: "learningOnboarding", label: "学習・導入", component: LearningOnboardingDemo },
  { id: "notifications", label: "通知", component: NotificationsDemo },
  { id: "traceability", label: "トレーサビリティ", component: TraceabilityDemo },
];
