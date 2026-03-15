import { useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import notificationsEvidence from "../../design/evidence/notificationsEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpCount, bumpPercent, clamp } from "../../utils/scoring";

export default function NotificationsDemo({ config, showMetrics }) {
  const [showNgQueue, setShowNgQueue] = useState(false);
  const [showOkQueue, setShowOkQueue] = useState(false);
  const [snoozedIds, setSnoozedIds] = useState([]);
  const [interruptCount, setInterruptCount] = useState(0);
  const [taskResumeTime, setTaskResumeTime] = useState(18);
  const [notificationActionRate, setNotificationActionRate] = useState(24);
  const { entries, log } = useInteractionLog(["通知デモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 45,
    errorRate: 14,
    undoUsage: 3,
    decisionTime: 11.7,
    confidenceScore: 52,
    interruptCount,
    taskResumeTime,
    notificationActionRate,
  });

  function triggerNgQueue() {
    setShowNgQueue(true);
    setInterruptCount((current) => current + 3);
    setTaskResumeTime((current) => current + 7);
    log(interactionTemplates.notifications.trigger);
    bumpInteractions({
      interruptCount: (value) => bumpCount(value, 3),
      taskResumeTime: (value) => value + 7,
      confidenceScore: (value) => clamp(value - 6, 0, 100),
    });
  }

  function triggerOkQueue() {
    setShowOkQueue(true);
    setInterruptCount((current) => current + 1);
    setTaskResumeTime((current) => Math.max(current - 4, 4));
    log("P0即時 / P1まとめ / P2サイレントを適用");
    bumpInteractions({
      interruptCount: (value) => bumpCount(value, 1),
      taskResumeTime: (value) => Math.max(value - 4, 4),
      notificationActionRate: (value) => bumpPercent(value, 12),
      confidenceScore: (value) => clamp(value + 6, 0, 100),
    });
  }

  function snoozeNotification(id) {
    setSnoozedIds((current) => (current.includes(id) ? current : [...current, id]));
    log(interactionTemplates.notifications.snooze(id));
    bumpInteractions({
      interruptCount: (value) => Math.max(value - 1, 0),
      confidenceScore: (value) => clamp(value + 4, 0, 100),
    });
  }

  function openNotification(id) {
    setNotificationActionRate((current) => clamp(current + 14, 0, 100));
    log(interactionTemplates.notifications.open(id));
    bumpInteractions({
      notificationActionRate: (value) => bumpPercent(value, 14),
      completionRate: (value) => bumpPercent(value, 6),
    });
  }

  return (
    <ComparisonLayout
      title="通知"
      description="全部同じ強さで割り込む通知と、緊急度ごとに扱いを分けた通知を比較します。"
      leftTitle="全部が緊急に見える通知"
      leftDescription="完了通知も緊急案件も同じ強さで割り込み、今の作業が切れます。"
      rightTitle="優先度で扱いを分ける通知"
      rightDescription="P0は即時、P1はまとめ、P2は静かに蓄積し、理由と次アクションも示します。"
      left={
        <>
          <div className="demo-block">
            <StatusLabel tone="danger" label="全部が割り込む" />
            <p>完了通知、書類追加、期限超過が同じ調子で飛んでくるため、集中が切れやすくなります。</p>
            <button type="button" className="cta-secondary" onClick={triggerNgQueue}>
              全通知を発生
            </button>
            {showNgQueue ? (
              <div className="task-list">
                {demoRecords.notifications.map((item) => (
                  <div key={item.id} className="surface-note">
                    <strong>{item.title}</strong>
                    <p>{item.reason}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="danger" label="P0 即時" />
              <StatusLabel tone="warning" label="P1 まとめ" />
              <StatusLabel tone="neutral" label="P2 サイレント" />
            </div>
            <p>通知は理由と次アクション付きで届くため、今動くべきか後でよいかを短時間で判断できます。</p>
            <button type="button" className="cta-primary" onClick={triggerOkQueue}>
              優先度別通知を適用
            </button>
            {showOkQueue ? (
              <div className="task-list">
                {demoRecords.notifications.map((item) => {
                  const snoozed = snoozedIds.includes(item.id);
                  return (
                    <div key={item.id} className="surface-note">
                      <div className="meta-row">
                        <strong>
                          {item.priority} {item.title}
                        </strong>
                        <span className="tiny-text">{item.caseId}</span>
                      </div>
                      <p>{item.reason}</p>
                      <p className="muted">次アクション: {item.nextAction}</p>
                      <div className="button-row">
                        <button type="button" className="ghost-button" onClick={() => openNotification(item.id)}>
                          案件を開く
                        </button>
                        <button type="button" className="ghost-button" onClick={() => snoozeNotification(item.id)} disabled={snoozed}>
                          {snoozed ? "スヌーズ済み" : "スヌーズ"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={notificationsEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note="緊急度ラベルとまとめ通知があるだけで、割り込み負荷はかなり下がります。"
          extraMetrics={[
            { key: "interruptCount", label: "割り込み回数", value: interruptCount, formatter: (value) => String(value) },
            { key: "taskResumeTime", label: "作業復帰時間", value: taskResumeTime },
            { key: "notificationActionRate", label: "通知起点の行動率", value: notificationActionRate },
          ]}
          entries={entries}
        />
      }
    />
  );
}
