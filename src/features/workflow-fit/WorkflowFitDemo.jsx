import { useMemo, useRef, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import SegmentedControl from "../../components/SegmentedControl";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import workflowEvidence from "../../design/evidence/workflowEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpPercent, clamp } from "../../utils/scoring";

const owners = ["バックオフィス", "調達", "フィールドエンジニア"];

export default function WorkflowFitDemo({ config, showMetrics }) {
  const ownerSearchStart = useRef(performance.now());
  const [genericView, setGenericView] = useState("概要");
  const [waitingOwner, setWaitingOwner] = useState(demoRecords.cases[0].waitingOwner);
  const [dueDate, setDueDate] = useState(demoRecords.cases[0].dueDate);
  const [estimateSent, setEstimateSent] = useState(false);
  const [workflowActions, setWorkflowActions] = useState([]);
  const [waitingOwnerTime, setWaitingOwnerTime] = useState(null);
  const { entries, log } = useInteractionLog(["業務フロー適合デモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 49,
    errorRate: 18,
    undoUsage: 6,
    decisionTime: 19.8,
    confidenceScore: 55,
  });

  const workflowPath = useMemo(() => `${workflowActions.length}/4 ステップ`, [workflowActions.length]);

  function addWorkflowAction(action, updater) {
    setWorkflowActions((current) => (current.includes(action) ? current : [...current, action]));
    if (updater) {
      updater();
    }
    log(action);
    bumpInteractions({
      completionRate: (value) => bumpPercent(value, 9),
      confidenceScore: (value) => clamp(value + 6, 0, 100),
    });
  }

  function inspectWaitingOwner(side) {
    const elapsed = (performance.now() - ownerSearchStart.current) / 1000;
    if (side === "ok") {
      setWaitingOwnerTime(elapsed);
      log(interactionTemplates.workflow.ownerCheck);
      bumpInteractions({
        completionRate: (value) => bumpPercent(value, 7),
        decisionTime: elapsed,
        confidenceScore: (value) => clamp(value + 7, 0, 100),
      });
      return;
    }

    log("汎用CRMタブを移動しながら待ち先を探した");
    bumpInteractions({
      errorRate: (value) => clamp(value + 8, 0, 100),
      decisionTime: (value) => value + 2.8,
      confidenceScore: (value) => clamp(value - 6, 0, 100),
    });
  }

  function handleHandoff(nextOwner) {
    setWaitingOwner(nextOwner);
    addWorkflowAction(interactionTemplates.workflow.handoff(nextOwner));
  }

  function handleDueDateUpdate() {
    const nextDate = dueDate === "2026-03-18" ? "2026-03-20" : "2026-03-18";
    setDueDate(nextDate);
    addWorkflowAction(interactionTemplates.workflow.dueDate(nextDate));
  }

  function handleEstimateSend() {
    setEstimateSent(true);
    addWorkflowAction(interactionTemplates.workflow.estimate);
  }

  return (
    <ComparisonLayout
      title="業務フロー適合"
      description="汎用CRM風のフォーム中心画面と、現場業務の流れに合わせた案件中心画面を比較します。"
      controls={
        <SegmentedControl
          label="汎用CRM側の表示タブ"
          value={genericView}
          onChange={(value) => {
            setGenericView(value);
            log(`汎用CRMタブを「${value}」へ切替`);
            bumpInteractions();
          }}
          options={["概要", "見積", "メール", "期限"]}
        />
      }
      leftTitle="汎用CRMの構造"
      leftDescription="状態、担当、見積、期限が分散し、誰待ちかが一目で分かりません。"
      rightTitle="業務に沿った案件画面"
      rightDescription="現在状態、待ち先、次アクション、履歴、書類を1画面にまとめます。"
      left={
        <>
          <div className="demo-block">
            <h4>{genericView}タブ</h4>
            <p>概要、見積、メール、期限を行き来しないと、今どういう案件状態かを復元できません。</p>
            <div className="button-row">
              <button type="button" className="cta-secondary" onClick={() => inspectWaitingOwner("ng")}>
                誰待ちか探す
              </button>
              <button type="button" className="cta-secondary" onClick={() => setGenericView("見積")}>
                見積タブを開く
              </button>
              <button type="button" className="cta-secondary" onClick={() => setGenericView("メール")}>
                メールタブを開く
              </button>
            </div>
            <div className="surface-note">
              <strong>問題点:</strong> 次アクションと待ち先が、散在する項目から推測するしかありません。
            </div>
          </div>

          <div className="demo-block">
            <table className="table">
              <tbody>
                <tr>
                  <th>案件状態</th>
                  <td>進行中</td>
                </tr>
                <tr>
                  <th>担当</th>
                  <td>{demoRecords.cases[0].owner}</td>
                </tr>
                <tr>
                  <th>見積</th>
                  <td>見積タブを参照</td>
                </tr>
                <tr>
                  <th>期限</th>
                  <td>期限タブを参照</td>
                </tr>
                <tr>
                  <th>待ち先</th>
                  <td>表示なし</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="progress" label="現在状態: 見積確認中" />
              <StatusLabel tone="warning" label={`待ち先: ${waitingOwner}`} />
            </div>
            <h4>{demoRecords.cases[0].title}</h4>
            <div className="surface-note">
              <strong>次に必要な作業</strong>
              <p>返却依頼を処理し、調達の回答を確認したうえで、期限前に見積を送付します。</p>
            </div>
            <div className="button-row">
              <button type="button" className="cta-primary" onClick={() => addWorkflowAction("返却依頼に対応")}>
                差戻しへ対応
              </button>
              <button type="button" className="cta-secondary" onClick={handleDueDateUpdate}>
                期限を更新
              </button>
              <button type="button" className="cta-secondary" onClick={handleEstimateSend}>
                見積を送付
              </button>
              <button type="button" className="ghost-button" onClick={() => inspectWaitingOwner("ok")}>
                待ち先を確認
              </button>
            </div>
          </div>

          <div className="demo-block">
            <div className="meta-row">
              <span className="small-label">案件タイムライン</span>
              <SegmentedControl label="引き継ぎ先" value={waitingOwner} onChange={handleHandoff} options={owners} />
            </div>
            <ul className="timeline">
              {demoRecords.workflowTimeline.map((item) => (
                <li key={`${item.time}-${item.label}`} className="timeline__item">
                  <span className="timeline__time">{item.time}</span>
                  <div>
                    <strong>{item.label}</strong>
                    <p className="muted">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="surface-note">
              <strong>期限:</strong> {dueDate}
              <br />
              <strong>見積:</strong> {estimateSent ? "顧客へ送付済み" : "未送付"}
            </div>
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={workflowEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note="OK側では、待ち先、次アクション、期限、履歴が同じ運用面に載っています。"
          extraMetrics={[
            { key: "workflowPath", label: "進行した業務ステップ", value: workflowPath },
            { key: "waitingOwnerTime", label: "誰待ちか判別する時間", value: waitingOwnerTime ?? 0 },
            { key: "estimateState", label: "見積状態", value: estimateSent ? "送付済み" : "未送付" },
          ]}
          entries={entries}
        />
      }
    />
  );
}
