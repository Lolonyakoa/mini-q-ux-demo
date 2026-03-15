import { useRef, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import learningEvidence from "../../design/evidence/learningEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpPercent, clamp } from "../../utils/scoring";

export default function LearningOnboardingDemo({ config, showMetrics }) {
  const startRef = useRef(performance.now());
  const [step, setStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState(demoRecords.onboardingTemplates[0].name);
  const [helpCount, setHelpCount] = useState(0);
  const [timeToFirstValue, setTimeToFirstValue] = useState(null);
  const [stepCompletionRate, setStepCompletionRate] = useState(33);
  const { entries, log } = useInteractionLog(["学習・導入デモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 42,
    errorRate: 18,
    undoUsage: 3,
    decisionTime: 14.8,
    confidenceScore: 49,
    timeToFirstValue: 0,
    stepCompletionRate,
    helpDependency: 24,
  });

  function advanceStep() {
    const nextStep = Math.min(step + 1, 3);
    setStep(nextStep);
    setStepCompletionRate((nextStep / 3) * 100);
    log(interactionTemplates.learning.step(`ステップ${nextStep}`));

    if (nextStep === 2 && timeToFirstValue === null) {
      const elapsed = (performance.now() - startRef.current) / 1000;
      setTimeToFirstValue(elapsed);
      bumpInteractions({
        timeToFirstValue: elapsed,
      });
    }

    bumpInteractions({
      stepCompletionRate: (nextStep / 3) * 100,
      completionRate: (value) => bumpPercent(value, 7),
      confidenceScore: (value) => clamp(value + 5, 0, 100),
    });
  }

  function chooseTemplate(name) {
    setSelectedTemplate(name);
    log(interactionTemplates.learning.template(name));
    bumpInteractions({
      confidenceScore: (value) => clamp(value + 3, 0, 100),
    });
  }

  function openHelp() {
    setHelpCount((current) => current + 1);
    log(interactionTemplates.learning.help);
    bumpInteractions({
      helpDependency: (value) => clamp(value + 8, 0, 100),
      confidenceScore: (value) => clamp(value + 2, 0, 100),
    });
  }

  return (
    <ComparisonLayout
      title="学習・導入"
      description="最初から全部を覚えさせる導入と、段階的に最初の成功へ導く導入を比較します。"
      leftTitle="初回から全部入力させる導入"
      leftDescription="項目数が多く、専門語が多く、最初の成功まで遠い状態です。"
      rightTitle="最初の成功へ段階的に導く導入"
      rightDescription="最小入力、補助付き追加情報、実務フロー実行の3段階で進めます。"
      left={
        <>
          <div className="demo-block">
            <h4>初回登録フォーム</h4>
            <p className="muted">最初の案件登録前に、14項目近い入力を要求します。</p>
            <div className="pill-list">
              {["案件分類", "処理区分", "エスカレーション経路", "仕入先振分", "承認ゲート", "返却承認"].map((item) => (
                <div key={item} className="surface-note">
                  {item}
                </div>
              ))}
            </div>
            <button type="button" className="cta-secondary" onClick={() => log("初回から全項目フォームを開始")}>
              全項目入力を開始
            </button>
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="progress" label={`ステップ ${step} / 3`} />
              <span className="tiny-text">テンプレート: {selectedTemplate}</span>
            </div>
            <h4>ガイド付き導入</h4>
            <div className="stats-inline">
              <div>
                <span className="small-label">ステップ1</span>
                <p>案件名と期限だけ入力</p>
              </div>
              <div>
                <span className="small-label">ステップ2</span>
                <p>ガイド付きで追加入力し、テンプレートを選択</p>
              </div>
              <div>
                <span className="small-label">ステップ3</span>
                <p>最初の実務フローを実行して書類を添付</p>
              </div>
            </div>
            <div className="button-row">
              <button type="button" className="cta-primary" onClick={advanceStep} disabled={step === 3}>
                {step === 3 ? "初回フロー準備完了" : "次のステップへ"}
              </button>
              <button type="button" className="ghost-button" onClick={openHelp}>
                その場ヘルプ
              </button>
            </div>
          </div>

          <div className="demo-block">
            <h4>テンプレート選択</h4>
            <div className="task-list">
              {demoRecords.onboardingTemplates.map((template) => (
                <button key={template.id} type="button" className="surface-note" onClick={() => chooseTemplate(template.name)}>
                  <strong>{template.name}</strong>
                  <p>{template.description}</p>
                </button>
              ))}
            </div>
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={learningEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note="段階的に進めるだけで、最初の成功までの距離が短くなります。"
          extraMetrics={[
            { key: "timeToFirstValue", label: "最初の価値到達時間", value: timeToFirstValue ?? 0 },
            { key: "stepCompletionRate", label: "ステップ完了率", value: stepCompletionRate },
            { key: "helpDependency", label: "ヘルプ依存度", value: clamp(helpCount * 18, 0, 100) },
          ]}
          entries={entries}
        />
      }
    />
  );
}
