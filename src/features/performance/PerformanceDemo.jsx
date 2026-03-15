import { useEffect, useRef, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import SegmentedControl from "../../components/SegmentedControl";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import performanceEvidence from "../../design/evidence/performanceEvidence";
import { interactionTemplates } from "../../data/interactionTemplates";
import { getLatencyMessage } from "../../utils/accessibility";
import { bumpCount, bumpPercent, clamp } from "../../utils/scoring";

const latencyOptions = [100, 1000, 3000, 10000];
const failureOptions = ["0%", "20%", "60%"];

function shouldFail(side, failureRate) {
  if (failureRate === "0%") {
    return false;
  }

  if (failureRate === "20%") {
    return side === "ng";
  }

  return true;
}

export default function PerformanceDemo({ config, showMetrics }) {
  const [latency, setLatency] = useState(1000);
  const [failureRate, setFailureRate] = useState("20%");
  const [ngState, setNgState] = useState("idle");
  const [okState, setOkState] = useState("idle");
  const [showProgress, setShowProgress] = useState(false);
  const [longWait, setLongWait] = useState(false);
  const [doubleSubmitCount, setDoubleSubmitCount] = useState(0);
  const [abandonRate, setAbandonRate] = useState(12);
  const timerIds = useRef([]);
  const { entries, log } = useInteractionLog(["パフォーマンスデモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 48,
    errorRate: 17,
    undoUsage: 2,
    decisionTime: 12.4,
    confidenceScore: 53,
    abandonRate,
    doubleSubmitCount,
  });

  useEffect(() => () => {
    timerIds.current.forEach((id) => window.clearTimeout(id));
  }, []);

  function trackTimer(callback, delay) {
    const id = window.setTimeout(callback, delay);
    timerIds.current.push(id);
  }

  function changeLatency(nextLatency) {
    setLatency(nextLatency);
    log(interactionTemplates.performance.latency(`${nextLatency}ms`));
    bumpInteractions({
      decisionTime: (value) => clamp(value + (nextLatency >= 3000 ? 1.2 : -0.3), 0, 999),
    });
  }

  function changeFailure(nextFailure) {
    setFailureRate(nextFailure);
    log(interactionTemplates.performance.failure(nextFailure));
    bumpInteractions();
  }

  function runNgAction() {
    if (ngState === "pending") {
      setDoubleSubmitCount((current) => current + 1);
      log("NG側で二重送信を受け付けた");
      bumpInteractions({
        doubleSubmitCount: (value) => bumpCount(value, 1),
        errorRate: (value) => clamp(value + 6, 0, 100),
      });
      return;
    }

    setNgState("pending");
    log(interactionTemplates.performance.submit("NG"));
    bumpInteractions();

    trackTimer(() => {
      setNgState(shouldFail("ng", failureRate) ? "error" : "saved");
      if (shouldFail("ng", failureRate)) {
        setAbandonRate((current) => clamp(current + 9, 0, 100));
        bumpInteractions({
          abandonRate: (value) => clamp(value + 9, 0, 100),
          confidenceScore: (value) => clamp(value - 9, 0, 100),
        });
      }
    }, latency);
  }

  function runOkAction() {
    if (okState === "pending") {
      log("OK側で二重送信をブロック");
      bumpInteractions({
        confidenceScore: (value) => clamp(value + 2, 0, 100),
      });
      return;
    }

    setOkState("pending");
    setShowProgress(false);
    setLongWait(false);
    log(interactionTemplates.performance.submit("OK"));
    bumpInteractions({
      confidenceScore: (value) => clamp(value + 3, 0, 100),
    });

    if (latency >= 1000) {
      trackTimer(() => setShowProgress(true), 1000);
    }
    if (latency >= 10000) {
      trackTimer(() => setLongWait(true), 9000);
    }

    trackTimer(() => {
      const failed = shouldFail("ok", failureRate) && failureRate === "60%";
      setOkState(failed ? "error" : "saved");
      if (failed) {
        bumpInteractions({
          confidenceScore: (value) => clamp(value - 4, 0, 100),
        });
      } else {
        setAbandonRate((current) => clamp(current - 5, 0, 100));
        bumpInteractions({
          completionRate: (value) => bumpPercent(value, 10),
          confidenceScore: (value) => clamp(value + 7, 0, 100),
          abandonRate: (value) => clamp(value - 5, 0, 100),
        });
      }
    }, latency);
  }

  function cancelLongWait() {
    setOkState("cancelled");
    setLongWait(false);
    log("長時間待機を中断し、代替経路へ切替");
    bumpInteractions({
      confidenceScore: (value) => clamp(value + 4, 0, 100),
      abandonRate: (value) => clamp(value - 2, 0, 100),
    });
  }

  function refreshList() {
    log(interactionTemplates.performance.refresh);
    bumpInteractions({
      completionRate: (value) => bumpPercent(value, 4),
    });
  }

  return (
    <ComparisonLayout
      title="パフォーマンス"
      description="無反応に感じる待ち時間と、受付通知・進捗・キャンセル導線・二重送信防止がある待ち時間を比較します。"
      controls={
        <>
          <SegmentedControl
            label="待ち時間"
            value={latency}
            onChange={changeLatency}
            options={latencyOptions.map((value) => ({ value, label: value === 1000 ? "1秒" : value === 3000 ? "3秒" : value === 10000 ? "10秒" : "100ms" }))}
          />
          <SegmentedControl label="失敗率" value={failureRate} onChange={changeFailure} options={failureOptions} />
        </>
      }
      leftTitle="無反応に見える待ち時間"
      leftDescription="ボタンが死んで見え、進捗が分からず、二重送信も起きます。"
      rightTitle="受付通知と保護がある待ち時間"
      rightDescription="クリック直後の反応、1秒後の進捗、長時間待機時の代替手段を備えます。"
      left={
        <>
          <div className="demo-block">
            <StatusLabel tone="danger" label="反応が見えない" />
            <h4>保存操作</h4>
            <p>押してもすぐ変化が見えないため、オペレーターはもう一度押したくなります。</p>
            <div className="button-row">
              <button type="button" className="cta-secondary" onClick={runNgAction}>
                依頼を保存
              </button>
              <button type="button" className="cta-secondary" onClick={refreshList}>
                一覧を更新
              </button>
            </div>
            {ngState === "error" ? <div className="surface-note" style={{ color: "var(--danger-badge)" }}>無言の待ち時間のあと、保存に失敗しました。</div> : null}
            {ngState === "saved" ? <div className="surface-note">保存はできましたが、待っている間の手応えがありませんでした。</div> : null}
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="progress" label="受付済み" />
              {showProgress ? <StatusLabel tone="warning" label="進捗表示中" /> : null}
            </div>
            <h4>保存操作</h4>
            <p>{getLatencyMessage(latency)}</p>
            <div className="button-row">
              <button type="button" className="cta-primary" onClick={runOkAction} disabled={okState === "pending"}>
                {okState === "pending" ? "保存中..." : "フィードバック付きで保存"}
              </button>
              <button type="button" className="cta-secondary" onClick={refreshList}>
                一覧を更新
              </button>
              {longWait ? (
                <button type="button" className="ghost-button" onClick={cancelLongWait}>
                  中断して代替手段へ
                </button>
              ) : null}
            </div>
            {okState === "pending" ? <div className="surface-note">{showProgress ? "仕入先状態を同期しながら添付も保存しています..." : "依頼を受け付けました。保存準備を開始します..."}</div> : null}
            {okState === "error" ? <div className="surface-note" style={{ color: "var(--warning-badge)" }}>通信断のため保存できませんでした。再試行するか、ローカル作業を続けてください。</div> : null}
            {okState === "saved" ? <div className="surface-note" style={{ color: "var(--complete-badge)" }}>保存しました。待ち時間中の二重送信は防止されています。</div> : null}
            {okState === "cancelled" ? <div className="surface-note">待ち時間を中断しました。状況を推測せず次へ進めます。</div> : null}
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={performanceEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note={getLatencyMessage(latency)}
          extraMetrics={[
            { key: "latencyPerception", label: "体感速度メモ", value: getLatencyMessage(latency) },
            { key: "abandonRate", label: "離脱率", value: abandonRate },
            { key: "doubleSubmitCount", label: "二重送信回数", value: doubleSubmitCount },
          ]}
          entries={entries}
        />
      }
    />
  );
}
