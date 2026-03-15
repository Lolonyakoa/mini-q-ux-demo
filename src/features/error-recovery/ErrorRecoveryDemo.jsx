import { useEffect, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import recoveryEvidence from "../../design/evidence/recoveryEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpPercent, clamp } from "../../utils/scoring";

export default function ErrorRecoveryDemo({ config, showMetrics }) {
  const [ngDeleted, setNgDeleted] = useState(false);
  const [okDeleted, setOkDeleted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [undoCountdown, setUndoCountdown] = useState(0);
  const [ngSubmitState, setNgSubmitState] = useState("idle");
  const [okSubmitState, setOkSubmitState] = useState("idle");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [restoredVersion, setRestoredVersion] = useState(null);
  const { entries, log } = useInteractionLog(["エラー回復デモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 40,
    errorRate: 26,
    undoUsage: 10,
    decisionTime: 19.6,
    confidenceScore: 51,
    recoverySuccess: 34,
  });

  useEffect(() => {
    if (!undoCountdown) {
      return undefined;
    }

    const timerId = window.setTimeout(() => {
      setUndoCountdown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearTimeout(timerId);
  }, [undoCountdown]);

  function handleNgDelete() {
    setNgDeleted(true);
    log(interactionTemplates.recovery.delete("NG"));
    bumpInteractions({
      errorRate: (value) => clamp(value + 12, 0, 100),
      confidenceScore: (value) => clamp(value - 14, 0, 100),
      completionRate: (value) => clamp(value - 8, 0, 100),
    });
  }

  function handleOkDeleteRequest() {
    setConfirmDelete(true);
    log(interactionTemplates.recovery.delete("OK"));
    bumpInteractions();
  }

  function confirmOkDelete() {
    setOkDeleted(true);
    setConfirmDelete(false);
    setUndoCountdown(10);
    log("削除確認後にUndoを提供");
    bumpInteractions({
      confidenceScore: (value) => clamp(value - 2, 0, 100),
    });
  }

  function handleUndo() {
    setOkDeleted(false);
    setUndoCountdown(0);
    log(interactionTemplates.recovery.undo);
    bumpInteractions({
      undoUsage: (value) => bumpPercent(value, 24),
      recoverySuccess: (value) => bumpPercent(value, 26),
      confidenceScore: (value) => clamp(value + 14, 0, 100),
      completionRate: (value) => clamp(value + 8, 0, 100),
    });
  }

  function handleNgSubmit() {
    setNgSubmitState("error");
    log("NG側で原因不明の保存失敗を表示");
    bumpInteractions({
      errorRate: (value) => clamp(value + 10, 0, 100),
      confidenceScore: (value) => clamp(value - 10, 0, 100),
    });
  }

  function handleOkSubmit() {
    if (okSubmitState === "error") {
      setOkSubmitState("saved");
      log(interactionTemplates.recovery.retry);
      bumpInteractions({
        recoverySuccess: (value) => bumpPercent(value, 18),
        confidenceScore: (value) => clamp(value + 10, 0, 100),
        completionRate: (value) => clamp(value + 10, 0, 100),
      });
      return;
    }

    setOkSubmitState("error");
    log("OK側で原因と次アクションを表示");
    bumpInteractions({
      confidenceScore: (value) => clamp(value - 2, 0, 100),
    });
  }

  function handleRestore(versionId) {
    setRestoredVersion(versionId);
    log(interactionTemplates.recovery.version(versionId));
    bumpInteractions({
      recoverySuccess: (value) => bumpPercent(value, 12),
      confidenceScore: (value) => clamp(value + 8, 0, 100),
    });
  }

  return (
    <ComparisonLayout
      title="エラー回復"
      description="削除確認、Undo、自動保存、版履歴があるだけで、失敗後の安心感と再試行意欲がどう変わるかを比較します。"
      leftTitle="戻れない失敗経路"
      leftDescription="削除は即時、保存失敗は曖昧、履歴もUndoもありません。"
      rightTitle="戻れる運用フロー"
      rightDescription="確認、Undo、自動保存、版履歴、次アクション付きエラーを備えます。"
      left={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="danger" label="削除は即時" />
            </div>
            <h4>{demoRecords.cases[1].title}</h4>
            {ngDeleted ? <div className="surface-note" style={{ borderStyle: "solid" }}>案件は即時に消えました。戻す手段はありません。</div> : <p>添付書類を確認中でも、ワンクリックで依頼が消えてしまいます。</p>}
            <button type="button" className="cta-secondary" onClick={handleNgDelete}>
              今すぐ削除
            </button>
          </div>

          <div className="demo-block">
            <h4>保存時の挙動</h4>
            <button type="button" className="cta-secondary" onClick={handleNgSubmit}>
              変更を保存
            </button>
            {ngSubmitState === "error" ? <div className="surface-note" style={{ color: "var(--danger-badge)" }}>保存に失敗しました。再度お試しください。</div> : null}
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="progress" label="自動保存中" />
              <span className="tiny-text">最終自動保存 11:18</span>
            </div>
            <h4>{demoRecords.cases[1].title}</h4>
            {okDeleted ? <div className="surface-note">削除しました。あと {undoCountdown || 0} 秒は元に戻せます。</div> : <p>破壊的操作の前に確認し、削除後もしばらくはUndoを残します。</p>}

            {confirmDelete ? (
              <div className="surface-note">
                <strong>この依頼を削除しますか？</strong>
                <p>監査履歴と版参照は残るため、あとで追跡できます。</p>
                <div className="button-row">
                  <button type="button" className="cta-primary" onClick={confirmOkDelete}>
                    削除を確定
                  </button>
                  <button type="button" className="cta-secondary" onClick={() => setConfirmDelete(false)}>
                    キャンセル
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="cta-primary" onClick={handleOkDeleteRequest}>
                確認付きで削除
              </button>
            )}

            {undoCountdown ? (
              <button type="button" className="ghost-button" onClick={handleUndo}>
                元に戻す
              </button>
            ) : null}
          </div>

          <div className="demo-block">
            <div className="button-row">
              <button type="button" className="cta-secondary" onClick={handleOkSubmit}>
                {okSubmitState === "error" ? "再試行する" : "更新を送信"}
              </button>
              <button type="button" className="ghost-button" onClick={() => setHistoryOpen((current) => !current)}>
                {historyOpen ? "版履歴を閉じる" : "版履歴を開く"}
              </button>
            </div>
            {okSubmitState === "error" ? (
              <div className="surface-note" style={{ color: "var(--warning-badge)" }}>
                添付リンクの有効期限が切れているため、仕入先見積を同期できません。書類を更新して再試行してください。
              </div>
            ) : null}
            {okSubmitState === "saved" ? (
              <div className="surface-note" style={{ color: "var(--complete-badge)" }}>
                再試行に成功しました。自動保存と版履歴も引き続き利用できます。
              </div>
            ) : null}
            {historyOpen ? (
              <ul className="timeline">
                {demoRecords.versionHistory.map((version) => (
                  <li key={version.id} className="timeline__item">
                    <span className="timeline__time">{version.id}</span>
                    <div>
                      <strong>{version.label}</strong>
                      <p className="muted">{version.detail}</p>
                      <button type="button" className="link-button" onClick={() => handleRestore(version.id)}>
                        この版に戻す
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={recoveryEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note={undoCountdown ? `Undo可能時間: 残り ${undoCountdown} 秒` : "行き止まりの失敗と、戻れる運用フローを比較してください。"}
          extraMetrics={[
            { key: "recoverySuccess", label: "回復成功率", value: metrics.recoverySuccess ?? 34 },
            { key: "undoWindow", label: "元に戻せる時間", value: undoCountdown ? `${undoCountdown}秒` : "終了" },
            { key: "historyState", label: "復元した版", value: restoredVersion || "なし" },
          ]}
          entries={entries}
        />
      }
    />
  );
}
