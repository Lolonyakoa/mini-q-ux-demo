import { useMemo, useRef, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import cognitiveEvidence from "../../design/evidence/cognitiveEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { clamp, deriveErrorRate } from "../../utils/scoring";

const targetTask = "返却依頼の一次判断";

export default function CognitiveLoadDemo({ config, showMetrics }) {
  const startRef = useRef(performance.now());
  const [firstClickTime, setFirstClickTime] = useState(null);
  const [decisionTime, setDecisionTime] = useState(null);
  const [errorCount, setErrorCount] = useState(0);
  const [selectedTask, setSelectedTask] = useState(null);
  const { entries, log } = useInteractionLog(["認知負荷デモを読み込み"]);
  const { metrics, updateMetrics, bumpInteractions } = useMetrics({
    completionRate: 46,
    errorRate: 28,
    undoUsage: 2,
    decisionTime: 21.4,
    confidenceScore: 42,
  });

  const focusedTasks = useMemo(() => demoRecords.todayTasks.slice(0, 4), []);

  function stampFirstClick() {
    if (firstClickTime === null) {
      const next = (performance.now() - startRef.current) / 1000;
      setFirstClickTime(next);
      updateMetrics({ firstClickTime: next });
    }
  }

  function handleChoice(label, isCorrect, context) {
    stampFirstClick();
    const elapsed = (performance.now() - startRef.current) / 1000;

    if (isCorrect) {
      setSelectedTask(label);
      setDecisionTime(elapsed);
      log(interactionTemplates.cognitive.task(label));
      bumpInteractions({
        completionRate: (value) => clamp(value + 15, 0, 100),
        confidenceScore: (value) => clamp(value + 14, 0, 100),
        decisionTime: elapsed,
        errorRate: (value, current) => deriveErrorRate(errorCount, (current.interactionCount || 0) + 1),
      });
      return;
    }

    setErrorCount((current) => current + 1);
    log(context === "ng" ? interactionTemplates.cognitive.wrongTask(label) : `主作業前に補助操作「${label}」を実行`);
    bumpInteractions({
      errorRate: (value, current) => deriveErrorRate(errorCount + 1, (current.interactionCount || 0) + 1),
      confidenceScore: (value) => clamp(value - (context === "ng" ? 8 : 3), 0, 100),
      decisionTime: (value) => value + (context === "ng" ? 2.4 : 0.6),
    });
  }

  return (
    <ComparisonLayout
      title="認知負荷"
      description="選択肢の数、一覧の密度、次アクションの見え方が、判断開始までの迷いと誤選択にどう効くかを比較します。"
      leftTitle="選択肢が多く、重みが揃いすぎた画面"
      leftDescription="12個のメニュー、密な一覧、次にやることが見えない状態です。"
      rightTitle="本日の仕事を絞った画面"
      rightDescription="主作業を1つに定め、今日処理すべき4件だけを見せます。"
      left={
        <>
          <div className="demo-block">
            <h4>全部が同じ重さに見える</h4>
            <div className="menu-grid">
              {demoRecords.crowdedTasks.map((item) => (
                <button key={item} type="button" className="cta-secondary" onClick={() => handleChoice(item, item === targetTask, "ng")}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="demo-block">
            <h4>情報が詰まりすぎた一覧</h4>
            <table className="table">
              <thead>
                <tr>
                  <th>案件</th>
                  <th>作業</th>
                  <th>状態</th>
                  <th>担当</th>
                  <th>期限</th>
                  <th>書類</th>
                </tr>
              </thead>
              <tbody>
                {demoRecords.cases.map((record, index) => (
                  <tr key={record.id}>
                    <td>{record.id}</td>
                    <td>{demoRecords.crowdedTasks[index]}</td>
                    <td>{record.statusLabel}</td>
                    <td>{record.owner}</td>
                    <td>{record.dueDate}</td>
                    <td>{index + 3}件</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="danger" label="最優先" />
            </div>
            <h4>次の一手カード</h4>
            <div className="surface-note">
              <strong>{targetTask}</strong>
              <p>顧客写真を確認し、引取可否を見て、午前中のうちに待ち先を決めます。</p>
            </div>
            <div className="button-row">
              <button type="button" className="cta-primary" onClick={() => handleChoice(targetTask, true, "ok")}>
                返却依頼を処理
              </button>
              <button type="button" className="ghost-button" onClick={() => handleChoice("テンプレートを開く", false, "ok")}>
                テンプレート
              </button>
              <button type="button" className="ghost-button" onClick={() => handleChoice("担当を振る", false, "ok")}>
                担当変更
              </button>
            </div>
          </div>

          <div className="demo-block">
            <h4>本日の作業だけを表示</h4>
            <div className="task-list">
              {focusedTasks.map((task) => (
                <button key={task.id} type="button" className="surface-note" onClick={() => handleChoice(task.title, task.title === targetTask, "ok")}>
                  <div className="meta-row">
                    <strong>{task.title}</strong>
                    <StatusLabel tone={task.statusTone} label={task.owner} />
                  </div>
                  <span className="tiny-text">{task.due}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={cognitiveEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note={selectedTask ? `選択した作業: ${selectedTask}` : "1件選んで、初回クリック時間と判断時間の差を確認してください。"}
          extraMetrics={[
            { key: "firstClickTime", label: "初回クリック時間", value: firstClickTime ?? metrics.firstClickTime ?? 0 },
            { key: "errorCount", label: "選択ミス数", value: errorCount },
            { key: "decisionTime", label: "判断完了時間", value: decisionTime ?? metrics.decisionTime },
          ]}
          entries={entries}
        />
      }
    />
  );
}
