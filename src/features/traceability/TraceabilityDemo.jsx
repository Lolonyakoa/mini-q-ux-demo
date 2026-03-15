import { useRef, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import traceabilityEvidence from "../../design/evidence/traceabilityEvidence";
import { demoRecords } from "../../data/demoRecords";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpCount, bumpPercent, clamp } from "../../utils/scoring";

export default function TraceabilityDemo({ config, showMetrics }) {
  const searchStartRef = useRef(performance.now());
  const [query, setQuery] = useState("");
  const [selectedAudit, setSelectedAudit] = useState(null);
  const [reasonText, setReasonText] = useState("");
  const [savedReason, setSavedReason] = useState("");
  const [searchSuccessTime, setSearchSuccessTime] = useState(0);
  const [trustScore, setTrustScore] = useState(56);
  const [historyUsage, setHistoryUsage] = useState(0);
  const { entries, log } = useInteractionLog(["トレーサビリティデモを読み込み"]);
  const { metrics, bumpInteractions } = useMetrics({
    completionRate: 47,
    errorRate: 12,
    undoUsage: 5,
    decisionTime: 13.4,
    confidenceScore: 57,
    searchSuccessTime,
    trustScore,
    historyUsage,
  });

  function handleQueryChange(value) {
    setQuery(value);
    searchStartRef.current = performance.now();
  }

  function runSearch() {
    const result =
      demoRecords.auditTrail.find(
        (item) =>
          item.id.toLowerCase().includes(query.toLowerCase()) ||
          item.field.toLowerCase().includes(query.toLowerCase()) ||
          item.actor.toLowerCase().includes(query.toLowerCase()),
      ) || null;

    const elapsed = (performance.now() - searchStartRef.current) / 1000;
    setSearchSuccessTime(elapsed);
    setSelectedAudit(result);
    setHistoryUsage((current) => current + 1);
    log(interactionTemplates.traceability.search(query || "すべて"));
    bumpInteractions({
      searchSuccessTime: elapsed,
      historyUsage: (value) => bumpCount(value, 1),
      trustScore: (value) => clamp(value + (result ? 8 : -2), 0, 100),
    });
  }

  function inspectDiff(id) {
    const item = demoRecords.auditTrail.find((entry) => entry.id === id) || null;
    setSelectedAudit(item);
    log(interactionTemplates.traceability.diff(id));
    bumpInteractions({
      completionRate: (value) => bumpPercent(value, 5),
      trustScore: (value) => clamp(value + 6, 0, 100),
    });
  }

  function saveReason() {
    if (!reasonText.trim()) {
      return;
    }

    setSavedReason(reasonText.trim());
    setReasonText("");
    setTrustScore((current) => clamp(current + 6, 0, 100));
    log(interactionTemplates.traceability.reason);
    bumpInteractions({
      trustScore: (value) => clamp(value + 6, 0, 100),
      completionRate: (value) => bumpPercent(value, 4),
    });
  }

  function askSupport() {
    log("履歴が見えないためサポートへ確認");
    bumpInteractions({
      errorRate: (value) => clamp(value + 8, 0, 100),
      confidenceScore: (value) => clamp(value - 8, 0, 100),
    });
  }

  return (
    <ComparisonLayout
      title="トレーサビリティ"
      description="履歴が見えない案件と、変更者・日時・前後値・理由が見える監査履歴を比較します。"
      leftTitle="変更履歴が見えない画面"
      leftDescription="誰が何を変えたか、なぜ変えたか、顧客へどう説明するかが分かりません。"
      rightTitle="検索できる監査履歴"
      rightDescription="変更者、日時、理由、前後差分、ロールバック参照を一覧で扱えます。"
      left={
        <>
          <div className="demo-block">
            <StatusLabel tone="danger" label="履歴が見えない" />
            <h4>現在状態しか分からない</h4>
            <p>案件画面に、変更者、日時、理由ログが一切表示されません。</p>
            <button type="button" className="cta-secondary" onClick={askSupport}>
              何が変わったか確認する
            </button>
          </div>
          <div className="demo-block">
            <div className="surface-note">変更前後の比較なし。ロールバック参照なし。変更理由の記録なし。</div>
          </div>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="progress" label="監査履歴を表示" />
              <StatusLabel tone="neutral" label="理由記録あり" />
            </div>
            <div className="button-row">
              <input
                type="search"
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder="変更者、項目、監査IDで検索"
                style={{ flex: "1 1 220px", minHeight: "46px", borderRadius: "12px", border: "1px solid var(--stroke)", padding: "0 12px" }}
              />
              <button type="button" className="cta-primary" onClick={runSearch}>
                履歴を検索
              </button>
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>監査ID</th>
                  <th>変更者</th>
                  <th>項目</th>
                  <th>日時</th>
                  <th>理由</th>
                </tr>
              </thead>
              <tbody>
                {demoRecords.auditTrail.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <button type="button" className="link-button" onClick={() => inspectDiff(item.id)}>
                        {item.id}
                      </button>
                    </td>
                    <td>{item.actor}</td>
                    <td>{item.field}</td>
                    <td>{item.timestamp}</td>
                    <td>{item.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="demo-block">
            <h4>差分と理由</h4>
            {selectedAudit ? (
              <div className="surface-note">
                <strong>{selectedAudit.field}</strong>
                <p>
                  変更前: {selectedAudit.before}
                  <br />
                  変更後: {selectedAudit.after}
                </p>
                <p className="muted">
                  変更者: {selectedAudit.actor} | ロールバック参照: {selectedAudit.rollback}
                </p>
              </div>
            ) : (
              <p className="muted">履歴を検索するか行を選ぶと、変更前後の差分を確認できます。</p>
            )}
            <div className="field">
              <label htmlFor="reason-input">次の変更理由を記録</label>
              <textarea
                id="reason-input"
                value={reasonText}
                onChange={(event) => setReasonText(event.target.value)}
                rows={3}
                placeholder="例: 調達折返し後、顧客が改訂納期を了承"
                style={{ padding: "12px" }}
              />
            </div>
            <div className="button-row">
              <button type="button" className="cta-secondary" onClick={saveReason}>
                理由を保存
              </button>
              {savedReason ? <span className="tiny-text">保存済み: {savedReason}</span> : null}
            </div>
          </div>
        </>
      }
      footer={
        <DemoFooter
          evidence={traceabilityEvidence}
          metrics={metrics}
          metricLabels={config.metricsLabels}
          showMetrics={showMetrics}
          note="履歴が見えるだけで、誰が、いつ、なぜ変更したのかを説明しやすくなります。"
          extraMetrics={[
            { key: "searchSuccessTime", label: "履歴検索成功時間", value: searchSuccessTime },
            { key: "trustScore", label: "信頼スコア", value: trustScore },
            { key: "historyUsage", label: "履歴利用回数", value: historyUsage, formatter: (value) => String(value) },
          ]}
          entries={entries}
        />
      }
    />
  );
}
