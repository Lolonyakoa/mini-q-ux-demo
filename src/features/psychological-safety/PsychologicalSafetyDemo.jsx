import { useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import psychologicalEvidence from "../../design/evidence/psychologicalEvidence";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpPercent, clamp } from "../../utils/scoring";

export default function PsychologicalSafetyDemo({ config, showMetrics }) {
  const [ngError, setNgError] = useState(false);
  const [okError, setOkError] = useState(false);
  const [practiceMode, setPracticeMode] = useState(false);
  const [helpUsage, setHelpUsage] = useState(0);
  const [retryRate, setRetryRate] = useState(38);
  const { entries, log } = useInteractionLog(["心理的安全デモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 44,
    errorRate: 21,
    undoUsage: 4,
    decisionTime: 15.1,
    confidenceScore: 47,
    retryRate,
  });

  function triggerError(side) {
    if (side === "ng") {
      setNgError(true);
      log("NG側で責める文言のエラーを表示");
      bumpInteractions({
        confidenceScore: (value) => clamp(value - 12, 0, 100),
        errorRate: (value) => clamp(value + 8, 0, 100),
      });
      return;
    }

    setOkError(true);
    log(interactionTemplates.psychological.validate);
    bumpInteractions({
      confidenceScore: (value) => clamp(value - 2, 0, 100),
    });
  }

  function openHelp() {
    setHelpUsage((current) => current + 1);
    log(interactionTemplates.psychological.help);
    bumpInteractions({
      confidenceScore: (value) => clamp(value + 6, 0, 100),
      completionRate: (value) => bumpPercent(value, 5),
    });
  }

  function retryOk() {
    const nextRetryRate = clamp(retryRate + 14, 0, 100);
    setRetryRate(nextRetryRate);
    setOkError(false);
    log("中立的な案内を見て再試行");
    bumpInteractions({
      retryRate: nextRetryRate,
      confidenceScore: (value) => clamp(value + 9, 0, 100),
      completionRate: (value) => bumpPercent(value, 10),
    });
  }

  function togglePracticeMode() {
    setPracticeMode((current) => !current);
    log(interactionTemplates.psychological.practice);
    bumpInteractions({
      confidenceScore: (value) => clamp(value + 4, 0, 100),
    });
  }

  return (
    <ComparisonLayout
      title="心理的安全"
      description="責めるエラー表現と、中立的な案内・回復方法・サポート導線がある画面を比較します。"
      leftTitle="責める表現が前に出る画面"
      leftDescription="失敗を操作した人の責任として強く見せ、助けを呼ぶ導線もありません。"
      rightTitle="状態説明と回復が先に見える画面"
      rightDescription="責任追及より先に状態説明と次アクションを示し、支援導線を固定します。"
      left={
        <>
          <div className="demo-block">
            <StatusLabel tone="danger" label="失敗を人に帰属" />
            <h4>入力チェック</h4>
            <p>返却依頼で1項目欠けたまま送信すると、原因よりもミスの責任が前面に出ます。</p>
            <button type="button" className="cta-secondary" onClick={() => triggerError("ng")}>
              不備ありで送信
            </button>
            {ngError ? (
              <div className="surface-note" style={{ color: "var(--danger-badge)", borderStyle: "solid" }}>
                入力が間違っています。修正するまで進めません。
              </div>
            ) : null}
          </div>

          <div className="demo-block">
            <h4>履歴の見え方</h4>
            <p className="muted">見える履歴が「誰が失敗したか」中心で、次にどう直すかは分かりません。</p>
            <div className="surface-note">10:42 入力ミスのため依頼差戻し</div>
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="warning" label="状態説明を先に表示" />
              {practiceMode ? <StatusLabel tone="complete" label="練習モード中" /> : null}
            </div>
            <h4>入力チェック</h4>
            <p>OK例では、状態、次アクション、サポート導線を同じ場に置きます。</p>
            <div className="button-row">
              <button type="button" className="cta-primary" onClick={() => triggerError("ok")}>
                ガイド付きエラーを表示
              </button>
              <button type="button" className="cta-secondary" onClick={togglePracticeMode}>
                {practiceMode ? "練習モードを終了" : "練習モードを開始"}
              </button>
            </div>
            {okError ? (
              <div className="surface-note">
                製番の末尾4桁が未入力のため、この依頼はまだ登録できません。不足分を追記するか、練習モードで操作手順を確認してください。
                <div className="button-row" style={{ marginTop: "10px" }}>
                  <button type="button" className="cta-primary" onClick={retryOk}>
                    案内どおりに再試行
                  </button>
                  <button type="button" className="ghost-button" onClick={openHelp}>
                    サポートを開く
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          <div className="demo-block">
            <h4>固定サポート導線</h4>
            <p>困ったときは {config.exampleRecords.supportPhone} へ連絡し、現在の案件状態を失わずに回復チェックリストを開けます。</p>
            <button type="button" className="ghost-button" onClick={openHelp}>
              サポート導線を開く
            </button>
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={psychologicalEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note="責める文言を減らし、回復方法を見せるだけで、再試行意欲は大きく変わります。"
          extraMetrics={[
            { key: "retryRate", label: "再試行率", value: retryRate },
            { key: "helpUsage", label: "ヘルプ利用回数", value: helpUsage, formatter: (value) => String(value) },
            { key: "practiceMode", label: "練習モード", value: practiceMode ? "有効" : "無効" },
          ]}
          entries={entries}
        />
      }
    />
  );
}
