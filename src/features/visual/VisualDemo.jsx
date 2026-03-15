import { useEffect, useMemo, useState } from "react";
import ComparisonLayout from "../../components/ComparisonLayout";
import DemoFooter from "../../components/DemoFooter";
import SegmentedControl from "../../components/SegmentedControl";
import StatusLabel from "../../components/StatusLabel";
import useInteractionLog from "../../hooks/useInteractionLog";
import useMetrics from "../../hooks/useMetrics";
import visualEvidence from "../../design/evidence/visualEvidence";
import {
  contrastTiers,
  forbiddenPairs,
  lensData,
  riskBg,
  riskColor,
  riskLabel,
  semanticColors,
  T,
  verifyMatrix,
} from "../../design/tokens";
import { interactionTemplates } from "../../data/interactionTemplates";
import { bumpPercent, clamp } from "../../utils/scoring";

const agePenalty = { 20: 0, 45: 12, 55: 22, 65: 34 };
const kelvinPenalty = { "3000K": 7, "5000K": 0, "6500K": 9 };
const luxPenalty = { 100: 18, 300: 8, 500: 4, 750: 13 };
const toneLabels = { danger: "危険", warning: "警告", progress: "進行中", neutral: "保留" };

function getBlueTransmission(age) {
  const row = lensData.find((entry) => entry.nm === 450);
  if (!row || age === 20) {
    return { label: "20歳基準での青帯透過率", value: 100 };
  }

  return {
    label: `${age}歳条件の450nm透過率`,
    value: age === 45 ? row.y45 : age === 55 ? row.y55 : row.y65,
  };
}

export default function VisualDemo({ config, showMetrics }) {
  const [age, setAge] = useState(45);
  const [ambient, setAmbient] = useState("5000K");
  const [lux, setLux] = useState(300);
  const [activePane, setActivePane] = useState("ok");
  const { entries, log } = useInteractionLog(["視覚デモを読み込み"]);
  const { metrics, updateMetrics, bumpInteractions } = useMetrics({
    completionRate: 52,
    errorRate: 24,
    undoUsage: 5,
    decisionTime: 17.8,
    confidenceScore: 50,
  });

  const visibilityIndex = useMemo(() => clamp(100 - agePenalty[age] - kelvinPenalty[ambient] - luxPenalty[lux], 32, 97), [age, ambient, lux]);
  const blueTransmission = useMemo(() => getBlueTransmission(age), [age]);

  const contrastNote = useMemo(() => {
    if (visibilityIndex < 50) {
      return "短波長側の見分けがかなり落ちる条件です。細いリンクと薄い警告色から先に崩れます。";
    }
    if (visibilityIndex < 70) {
      return "読めなくはありませんが、弱い境界線や低コントラスト本文は反射下で急に遅くなります。";
    }
    return "比較的安定した条件ですが、設計基準はあくまでTier Bを標準とする前提です。";
  }, [visibilityIndex]);

  const visibilityWarnings = useMemo(() => {
    const notes = [];

    if (age >= 55) {
      notes.push("青系の意味付けは、この加齢条件ではさらに危険です。");
    }
    if (ambient === "6500K") {
      notes.push("昼光色ではクールグレーが青寄りに見えやすくなります。");
    }
    if (lux === 100 || lux === 750) {
      notes.push("極端に暗い条件か明るい条件では、実効コントラストの余裕が減ります。");
    }
    if (!notes.length) {
      notes.push("検証マトリクスの安定帯に近い条件です。");
    }

    return notes;
  }, [age, ambient, lux]);

  useEffect(() => {
    updateMetrics({
      completionRate: clamp(58 + (visibilityIndex - 55) * 0.45, 28, 96),
      errorRate: clamp(36 - (visibilityIndex - 55) * 0.4, 4, 62),
      decisionTime: clamp(24 - visibilityIndex * 0.09, 9.2, 26),
      confidenceScore: clamp(36 + visibilityIndex * 0.48, 24, 96),
    });
  }, [updateMetrics, visibilityIndex]);

  function handleAgeChange(nextAge) {
    setAge(nextAge);
    log(interactionTemplates.visual.age(nextAge));
    bumpInteractions();
  }

  function handleAmbientChange(nextAmbient) {
    setAmbient(nextAmbient);
    log(interactionTemplates.visual.ambient(nextAmbient));
    bumpInteractions();
  }

  function handleLuxChange(nextLux) {
    setLux(nextLux);
    log(interactionTemplates.visual.lux(nextLux));
    bumpInteractions();
  }

  function inspectPane(side) {
    setActivePane(side);
    log(interactionTemplates.visual.compare(side.toUpperCase()));
    bumpInteractions(
      side === "ok"
        ? {
            completionRate: (value) => bumpPercent(value, 8),
            confidenceScore: (value) => clamp(value + 8, 0, 100),
            errorRate: (value) => clamp(value - 6, 0, 100),
          }
        : {
            errorRate: (value) => clamp(value + 7, 0, 100),
            confidenceScore: (value) => clamp(value - 7, 0, 100),
            decisionTime: (value) => value + 1.4,
          },
    );
  }

  const footer = (
    <>
      <section className="demo-block card">
        <div className="panel-heading">
          <h3>現在条件での視認メモ</h3>
          <p>{contrastNote}</p>
        </div>
        <div className="stats-inline">
          <div>
            <span className="small-label">視認性指数</span>
            <strong className="metric-card__value">{Math.round(visibilityIndex)}/100</strong>
          </div>
          <div>
            <span className="small-label">NG本文コントラスト</span>
            <strong className="metric-card__value">{visibilityIndex < 55 ? "3.8:1" : "4.4:1"}</strong>
          </div>
          <div>
            <span className="small-label">OK本文コントラスト</span>
            <strong className="metric-card__value">{visibilityIndex < 55 ? "7.1:1" : "8.9:1"}</strong>
          </div>
        </div>
        <div className="pill-list">
          {visibilityWarnings.map((item) => (
            <div key={item} className="surface-note">
              {item}
            </div>
          ))}
        </div>
        <div className="evidence-chips">
          <section className="evidence-chip">
            <h4>コントラスト階層</h4>
            <ul className="list">
              {contrastTiers.slice(0, 3).map((tier) => (
                <li key={tier.tier}>
                  {tier.tier}: {tier.value} / {tier.target}
                </li>
              ))}
            </ul>
          </section>
          <section className="evidence-chip">
            <h4>禁止ペア</h4>
            <ul className="list">
              {forbiddenPairs.slice(0, 3).map((pair) => (
                <li key={pair.label}>
                  {pair.label}: {pair.reason}
                </li>
              ))}
            </ul>
          </section>
          <section className="evidence-chip">
            <h4>検証マトリクス</h4>
            <ul className="list">
              {verifyMatrix.slice(0, 3).map((row) => (
                <li key={row.lux}>
                  {row.lux}: 3000K {row.k3000} / 6500K {row.k6500}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>

      <DemoFooter
        evidence={visualEvidence}
        metrics={metrics}
        metricLabels={config.metricsLabels}
        showMetrics={showMetrics}
        note={`青帯透過率: ${blueTransmission.label} ${blueTransmission.value.toFixed(0)}%`}
        extraMetrics={[
          { key: "visibilityIndex", label: "視認性指数", value: Math.round(visibilityIndex), formatter: (value) => `${value}/100` },
          { key: "blueBand", label: "青帯透過率", value: `${blueTransmission.value.toFixed(0)}%` },
          { key: "activePane", label: "最後に確認した側", value: activePane === "ok" ? "OK" : "NG" },
        ]}
        entries={entries}
      />
    </>
  );

  return (
    <ComparisonLayout
      title="視覚"
      description="加齢視覚、照明色、照度条件を切り替えながら、低コントラストなUIとトークン準拠UIの差を比較します。"
      controls={
        <>
          <SegmentedControl
            label="レンズ加齢"
            value={age}
            onChange={handleAgeChange}
            options={[20, 45, 55, 65].map((value) => ({ value, label: `${value}` }))}
          />
          <SegmentedControl label="環境光" value={ambient} onChange={handleAmbientChange} options={["3000K", "5000K", "6500K"]} />
          <SegmentedControl label="照度" value={lux} onChange={handleLuxChange} options={[100, 300, 500, 750]} />
        </>
      }
      leftTitle="実地条件下で崩れる低コントラスト"
      leftDescription="細い青リンク、弱い境界線、密な表、黄寄り警告で、見分けの余裕が足りません。"
      rightTitle="トークン基準で整えた見やすい構造"
      rightDescription="本文はTier B以上、重要操作はTier C、状態は色だけでなくラベルでも読めます。"
      left={
        <>
          <div className="demo-block" style={{ background: "#f6f3ee" }}>
            <div className="meta-row">
              <span className="small-label" style={{ color: "#8f8a84" }}>
                本日の確認
              </span>
              <span style={{ color: "#8e8a86", fontSize: "0.82rem" }}>修理待ち案件キュー</span>
            </div>
            <p style={{ color: visibilityIndex < 55 ? "#a59f98" : "#7f7a74", fontSize: "0.94rem", lineHeight: 1.62 }}>
              見積送付後の顧客回答待ちです。添付のサービスメモを確認し、次の対応を判断してください。
            </p>
            <a
              href="#visual-ng-link"
              style={{
                color: visibilityIndex < 55 ? "#5c8de0" : "#356fce",
                fontSize: "0.86rem",
                textDecoration: "underline",
              }}
              onClick={(event) => event.preventDefault()}
            >
              顧客メモを開く
            </a>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                minHeight: "28px",
                padding: "0 10px",
                borderRadius: "999px",
                background: "#ffe59a",
                color: "#7c5500",
                fontWeight: 700,
                fontSize: "0.76rem",
              }}
            >
              警告
            </div>
            <div style={{ border: "1px solid #e5dfd8", borderRadius: "10px", padding: "8px 10px" }}>
              <span className="small-label" style={{ color: "#9b9590" }}>
                返信メモ
              </span>
              <p style={{ color: "#a09a95", fontSize: "0.82rem" }}>回答待ち</p>
            </div>
          </div>

          <div className="demo-block">
            <h4 style={{ color: "#6d6862", fontSize: "0.94rem" }}>小さく詰まった一覧</h4>
            <table className="table dense-table">
              <thead>
                <tr>
                  <th>案件</th>
                  <th>状態</th>
                  <th>期限</th>
                  <th>担当</th>
                  <th>メモ</th>
                </tr>
              </thead>
              <tbody>
                {config.exampleRecords.taskList.slice(0, 3).map((task) => (
                  <tr key={task.id} style={{ color: visibilityIndex < 55 ? "#948f89" : "#736d67" }}>
                    <td>{task.id}</td>
                    <td>{toneLabels[task.statusTone]}</td>
                    <td>{task.due}</td>
                    <td>{task.owner}</td>
                    <td>要確認</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="button" className="cta-secondary" onClick={() => inspectPane("ng")}>
            NG側を確認
          </button>
        </>
      }
      right={
        <>
          <div className="demo-block">
            <div className="meta-row">
              <StatusLabel tone="warning" label="返信待ち" />
              <StatusLabel tone="danger" label="期限注意" />
            </div>
            <h4 style={{ fontSize: "1.08rem" }}>{config.exampleRecords.featuredCase.title}</h4>
            <p>本文はTier B以上を維持し、警告は黄ではなく長波長寄りのアンバーで表現します。</p>
            <div className="stats-inline">
              <div>
                <span className="small-label">本文</span>
                <strong className="metric-card__value">7:1+</strong>
              </div>
              <div>
                <span className="small-label">重要操作</span>
                <strong className="metric-card__value">10:1</strong>
              </div>
              <div>
                <span className="small-label">境界線</span>
                <strong className="metric-card__value">3:1+</strong>
              </div>
            </div>
            <div style={{ border: `1.5px solid ${T.strokeStrong}`, borderRadius: "12px", padding: "12px" }}>
              <span className="small-label">次に必要な作業</span>
              <p>15時までに顧客へ確認連絡を入れ、改訂見積を承認するか判断してください。</p>
            </div>
          </div>

          <div className="demo-block">
            <h4>条件別の注意</h4>
            <p>{contrastNote}</p>
            <div className="pill-list">
              {semanticColors.slice(0, 3).map((item) => (
                <div key={item.state} className="surface-note">
                  <strong>{item.state}:</strong> {item.contrast} / {item.avoids}
                </div>
              ))}
            </div>
            <ul className="list">
              {lensData.slice(1, 4).map((row) => (
                <li key={row.nm} style={{ color: riskColor[row.risk], background: riskBg[row.risk], padding: "8px 10px", borderRadius: "12px" }}>
                  {row.nm}nm {row.zone}: {riskLabel[row.risk]}
                </li>
              ))}
            </ul>
          </div>

          <button type="button" className="cta-primary" onClick={() => inspectPane("ok")}>
            OK側を確認
          </button>
        </>
      }
      footer={footer}
    />
  );
}
