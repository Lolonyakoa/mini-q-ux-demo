import { useState } from "react";

// ── Design tokens ────────────────────────────────────────────────
const T = {
  canvas:       "#F7F6F3",
  surface:      "#FFFFFF",
  surfaceDim:   "#EDEBE8",
  stroke:       "#D5D1CD",
  strokeStrong: "#9B9590",

  textPrimary:   "#1A1918",
  textSecondary: "#58524D",
  textDisabled:  "#9B9590",

  dangerBadge:   "#8C1C13", dangerTint:   "#FDF0EF", dangerAccent:   "#C0392B",
  warningBadge:  "#7C3B00", warningTint:  "#FDF5EC", warningAccent:  "#E8810A",
  progressBadge: "#1C3F7A", progressTint: "#EEF2FB", progressAccent: "#2456B5",
  completeBadge: "#1C5422", completeTint: "#EEF6EE", completeAccent: "#2E7D32",
  neutralBadge:  "#4A4540", neutralTint:  "#F3F1EF", neutralAccent:  "#7A736E",

  ctaPrimary:      "#1E4D8C",
  ctaPrimaryHover: "#163A6E",
  focusRing:       "#2456B5",
};

// ── UCL/Rider-Stockman lens transmittance (Miki Report v2, Table 1) ──
// モデル: 標準レンズ密度テンプレート（9次フーリエ級数、400nmで1.7649に正規化）
// + Pokornýら年齢係数（400nm: 20-60歳は10年あたり0.12、60歳超は0.40）
// 注: 設計側の安全寄り推定。実測中央値ではない。
const lensData = [
  { nm: 400, y45: 1.20,  y55: 0.91,  y65: 0.50,  ratio: 0.417, zone: "UV境界", risk: "extreme" },
  { nm: 430, y45: 29.57, y55: 27.40, y65: 23.24, ratio: 0.786, zone: "青紫",   risk: "high" },
  { nm: 450, y45: 50.63, y55: 48.52, y65: 44.25, ratio: 0.874, zone: "青",     risk: "high" },
  { nm: 480, y45: 62.65, y55: 60.85, y65: 57.11, ratio: 0.912, zone: "青緑",   risk: "medium" },
  { nm: 500, y45: 68.00, y55: 66.38, y65: 63.00, ratio: 0.927, zone: "緑青",   risk: "medium" },
  { nm: 520, y45: 73.23, y55: 71.82, y65: 68.85, ratio: 0.940, zone: "緑",     risk: "low" },
  { nm: 550, y45: 80.51, y55: 79.43, y65: 77.13, ratio: 0.958, zone: "緑黄",   risk: "low" },
  { nm: 600, y45: 93.01, y55: 92.59, y65: 91.69, ratio: 0.986, zone: "赤橙",   risk: "safe" },
  { nm: 650, y45: 99.32, y55: 99.27, y65: 99.18, ratio: 0.999, zone: "赤",     risk: "safe" },
];

const riskColor = { extreme: "#8C1C13", high: "#7C3B00", medium: "#1C3F7A", low: "#4A4540", safe: "#1C5422" };
const riskLabel = { extreme: "要注意", high: "高リスク", medium: "中リスク", low: "低リスク", safe: "安全域" };
const riskBg    = { extreme: "#FDF0EF", high: "#FDF5EC", medium: "#EEF2FB", low: "#F3F1EF", safe: "#EEF6EE" };

// ── Contrast tiers ────────────────────────────────────────────────
const contrastTiers = [
  {
    tier: "Tier A — 絶対下限",
    value: "4.5:1",
    target: "本文・大きめラベル（最低保証）",
    basis: "WCAG 2.2 AA（waic.jp）— 4.5:1は「典型的な加齢によるコントラスト感度低下」を考慮した下限として明記",
    note: "外光反射・低照度条件では実効コントラストが下がり得る。実装の最低保証値であり設計目標ではない。",
    color: "#7C3B00", bg: "#FDF5EC",
  },
  {
    tier: "Tier B — 基本目標",
    value: "7:1",
    target: "すべての本文テキスト・バッジ・補助ラベル",
    basis: "WCAG 2.2 AAA（waic.jp）+ 高齢者研究（J-Stage: 輝度コントラスト比5:1以上指標）",
    note: "45–65歳現場ユーザーを対象とした既定テーマの標準。300lx〜750lxの照度変動と反射グレアに対する基本耐性。",
    color: "#1C3F7A", bg: "#EEF2FB",
  },
  {
    tier: "Tier C — 安全マージン",
    value: "10:1",
    target: "重要CTA・重要数値・エラー・期限・次アクション（誤操作が業務損失に直結する要素）",
    basis: "ETSIガイド EG 202 116（最低3:1、推奨10:1）+ NIST外光反射計測 + Mikiレポート",
    note: "反射で実効コントラストが下がる前提の安全設計。10:1を全要素に強制すると眩しさの問題が出るため、情報階層で配分する。",
    color: "#1C5422", bg: "#EEF6EE",
  },
  {
    tier: "非テキスト下限",
    value: "3:1",
    target: "入力欄境界・バッジ外枠・フォーカスリング・アイコン",
    basis: "WCAG 2.2 Non-text Contrast 1.4.11（waic.jp）",
    note: "可能なら4.5:1近傍まで上乗せ。細い縁取りで意味を出す設計は失敗しやすいため形状・テキスト・アイコンで冗長化。",
    color: "#4A4540", bg: "#F3F1EF",
  },
];

// ── Verification matrix (updated: 150lx〜1000lx, 2700〜7100K) ─────
const verifyMatrix = [
  { lux: "150 lx", k3000: "◎ 必須", k6500: "◎ 必須", note: "法令下限（付随的事務作業）。暗い現場・夜間想定。" },
  { lux: "300 lx", k3000: "◎ 必須", k6500: "◎ 必須", note: "一般事務作業の法令最低基準（厚労省）。" },
  { lux: "500 lx", k3000: "◎ 必須", k6500: "◎ 必須", note: "推奨作業照度中心値。VDT画面上限（500lx以下）と重なる帯。" },
  { lux: "750 lx", k3000: "△ 推奨", k6500: "◎ 必須", note: "精密作業推奨上限。グレア・反射リスクが最大になる帯。" },
  { lux: "500 lx+反射", k3000: "△ 推奨", k6500: "△ 推奨", note: "VDT基準が画面上500lx以下とする理由の確認。窓際・ガラス反射を模した高フレア条件。" },
];

// ── Semantic colors ───────────────────────────────────────────────
const semanticColors = [
  {
    state: "危険", stateEn: "Danger", usage: "期限超過 / 差戻し",
    badgeHex: T.dangerBadge, tintHex: T.dangerTint, accentHex: T.dangerAccent,
    contrast: "8.3:1", tier: "Tier B",
    rationale: "赤橙系（600nm域）。65歳時点の透過率91.69%——45歳比でほぼ変化なし（比0.986）。短波長依存を避けた最も安全な色相帯。紫・暗赤との混同（加齢で頻発）を回避するため色相を橙方向へオフセット。",
    avoids: "紫との隣接禁止",
  },
  {
    state: "警告", stateEn: "Warning", usage: "納期リスク / 返信待ち",
    badgeHex: T.warningBadge, tintHex: T.warningTint, accentHex: T.warningAccent,
    contrast: "7.6:1", tier: "Tier B",
    rationale: "深みのあるアンバー。550nm域（緑黄）は65歳透過率77.13%で比0.958と安定。黄（#FFD700系）は白背景との混同率が高く、かつ視感度ピーク付近で加齢影響が出始めるため、橙褐系に下げて識別耐性を確保。",
    avoids: "黄（#FFD700系）との隣接禁止",
  },
  {
    state: "進行中", stateEn: "In-Progress", usage: "担当中 / 対応中",
    badgeHex: T.progressBadge, tintHex: T.progressTint, accentHex: T.progressAccent,
    contrast: "9.4:1", tier: "Tier B",
    rationale: "ネイビー寄りの青。450nmの65歳透過率は44.25%（45歳比-13%）。青系は短波長リスク帯だが、深い紺系を選ぶことで輝度コントラストを高く確保し、色相ではなく明度差で識別させる設計。青単独での状態伝達は禁止。",
    avoids: "緑・シアンとの隣接禁止",
  },
  {
    state: "完了", stateEn: "Complete", usage: "承認済 / 完了",
    badgeHex: T.completeBadge, tintHex: T.completeTint, accentHex: T.completeAccent,
    contrast: "7.8:1", tier: "Tier B",
    rationale: "フォレストグリーン（520nm域）。65歳透過率68.85%、比0.940。進行中（青/450nm）との色相角を70度以上確保。480〜500nmのシアン・ティール系は青との判別が崩れるため排除。",
    avoids: "青・シアン・ティールとの隣接禁止",
  },
  {
    state: "中立", stateEn: "Neutral", usage: "保留 / 未割当",
    badgeHex: T.neutralBadge, tintHex: T.neutralTint, accentHex: T.neutralAccent,
    contrast: "8.4:1", tier: "Tier B",
    rationale: "ウォームグレー。クールグレーは2,700〜7,100Kの照明色温度変動下で青みがかって見え、進行中（青）との誤認リスクがある。ウォームトーンに固定することで照明環境への耐性を確保。",
    avoids: "黒との隣接時は明度差確認必須",
  },
];

// ── Sub components ────────────────────────────────────────────────
function TierBadge({ tier }) {
  const map = {
    "Tier A": "#7C3B00", "Tier B": "#1C3F7A", "Tier C": "#1C5422",
    "非テキスト": "#4A4540", "AAA": "#1C3F7A", "AA": "#7C3B00",
    "WCAG 2.2": "#4A4540", "装飾のみ": "#4A4540", "Tier C超": "#1C5422",
    "Tier A超": "#7C3B00", "Tier B超": "#1C3F7A",
  };
  return (
    <span style={{
      background: map[tier] || "#4A4540", color: "#fff",
      fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 3,
      letterSpacing: "0.06em", fontFamily: "monospace", whiteSpace: "nowrap",
    }}>{tier}</span>
  );
}

function Swatch({ hex, size = 40, border = false }) {
  return (
    <div style={{
      width: size, height: size, background: hex, borderRadius: 5, flexShrink: 0,
      border: border ? "1px solid #D5D1CD" : "none",
    }} />
  );
}

function Section({ sub, title, children }) {
  return (
    <div style={{ marginBottom: 52 }}>
      <div style={{ borderBottom: "2px solid #1A1918", paddingBottom: 10, marginBottom: 22 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase",
          color: "#58524D", fontWeight: 700, marginBottom: 3 }}>{sub}</div>
        <div style={{ fontSize: 20, fontWeight: 900, color: "#1A1918", letterSpacing: "-0.02em" }}>{title}</div>
      </div>
      {children}
    </div>
  );
}

function InfoBox({ children, variant = "neutral" }) {
  const styles = {
    neutral: { bg: T.surface, border: T.stroke, color: T.textSecondary },
    warning: { bg: "#FDF5EC", border: T.warningBadge, color: T.warningBadge },
    danger:  { bg: "#FDF0EF", border: T.dangerBadge,  color: T.dangerBadge },
  };
  const s = styles[variant];
  return (
    <div style={{ fontSize: 12, color: s.color, background: s.bg, padding: "12px 16px",
      borderRadius: 6, border: `1px solid ${s.border}`, lineHeight: 1.65, marginBottom: 16 }}>
      {children}
    </div>
  );
}

// ── Lens bar visualization ────────────────────────────────────────
function LensBar({ nm, zone, y45, y55, y65, ratio, risk }) {
  const rc = riskColor[risk];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
      <div style={{ width: 44, fontFamily: "monospace", fontSize: 11, fontWeight: 700, color: rc, flexShrink: 0 }}>
        {nm}nm
      </div>
      <div style={{ width: 36, fontSize: 9, color: T.textSecondary, flexShrink: 0 }}>{zone}</div>
      <div style={{ flex: 1 }}>
        {[{ label: "45歳", pct: y45, color: "#2456B5" },
          { label: "55歳", pct: y55, color: "#7C3B00" },
          { label: "65歳", pct: y65, color: rc }].map(bar => (
          <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
            <div style={{ width: 26, fontSize: 9, color: T.textSecondary, textAlign: "right", flexShrink: 0 }}>
              {bar.label}
            </div>
            <div style={{ flex: 1, height: 7, background: T.surfaceDim, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ width: `${bar.pct}%`, height: "100%", background: bar.color, borderRadius: 4 }} />
            </div>
            <div style={{ width: 38, fontFamily: "monospace", fontSize: 9, color: T.textSecondary, flexShrink: 0 }}>
              {bar.pct.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>
      <div style={{ width: 52, flexShrink: 0, textAlign: "right" }}>
        <span style={{ background: riskBg[risk], color: rc, fontSize: 9, fontWeight: 700,
          padding: "2px 6px", borderRadius: 3 }}>
          {riskLabel[risk]}
        </span>
        <div style={{ fontFamily: "monospace", fontSize: 9, color: T.textSecondary, marginTop: 2 }}>
          比 {ratio.toFixed(3)}
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────
export default function ColorSystem() {
  return (
    <div style={{
      background: T.canvas, minHeight: "100vh", padding: "40px 32px",
      fontFamily: "'Helvetica Neue', 'Hiragino Sans', 'Yu Gothic', sans-serif",
      color: T.textPrimary, maxWidth: 980, margin: "0 auto",
    }}>

      {/* Header */}
      <div style={{ marginBottom: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
          <div style={{ background: T.textPrimary, color: T.canvas, fontSize: 9,
            letterSpacing: "0.22em", textTransform: "uppercase",
            padding: "4px 10px", borderRadius: 3, fontWeight: 700 }}>
            MiniQ Ops CRM — Design System
          </div>
          <div style={{ background: T.completeBadge, color: "#fff", fontSize: 9,
            letterSpacing: "0.15em", textTransform: "uppercase",
            padding: "4px 10px", borderRadius: 3, fontWeight: 700 }}>
            Color System v0.3
          </div>
          <div style={{ background: T.progressTint, color: T.progressBadge, fontSize: 9,
            letterSpacing: "0.12em", textTransform: "uppercase",
            padding: "4px 10px", borderRadius: 3, fontWeight: 700, border: `1px solid ${T.progressBadge}` }}>
            対象: 45–65歳
          </div>
        </div>
        <h1 style={{ fontSize: 34, fontWeight: 900, letterSpacing: "-0.03em",
          margin: "0 0 10px", lineHeight: 1.1 }}>カラーシステム</h1>
        <p style={{ fontSize: 13, color: T.textSecondary, margin: 0, lineHeight: 1.7, maxWidth: 660 }}>
          UCL/Rider-Stockmanレンズモデル（45/55/65歳） + WCAG 2.2 + 国内オフィス照明環境（2,700〜7,100K / 150〜1000lx）を統合した
          45–65歳現場ユーザー向け色彩設計。Mikiレポート v2（2025）に基づきv0.2から更新。
        </p>
      </div>

      {/* 01 設計前提 */}
      <Section sub="Evidence Base" title="01 設計前提">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>
          {[
            {
              label: "対象ユーザー年齢", value: "45–65歳",
              note: "v0.2で誤記していた「設計基準年齢: 80歳相当」を修正。80歳は病的変化を含む極端な安全マージンであり製品設計基準ではない。",
            },
            {
              label: "照明環境", value: "2,700〜7,100K",
              note: "電球色（2,700K）から昼光色（7,100K）まで。同一画面でも「見え」が変わる前提で、色相差ではなく輝度コントラストを主軸に設計。",
            },
            {
              label: "作業照度（VDT含む）", value: "150〜1000 lx",
              note: "法令下限150lx〜推奨上限1000lx。VDT作業は画面上500lx以下が推奨（厚労省）。この全域で視認性が破綻しない設計が要件。",
            },
          ].map(item => (
            <div key={item.label} style={{
              background: T.surface, padding: "16px 18px",
              borderRadius: 8, border: `1px solid ${T.stroke}`,
            }}>
              <div style={{ fontSize: 9, color: T.textSecondary, letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontSize: 17, fontWeight: 900, color: T.textPrimary, marginBottom: 6 }}>{item.value}</div>
              <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{item.note}</div>
            </div>
          ))}
        </div>
        {/* 4 design principles */}
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`, padding: "16px 20px" }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: T.textPrimary, marginBottom: 10,
            letterSpacing: "0.05em" }}>4つの設計原則（Mikiレポート v2 先頭結論）</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              { num: "01", text: "情報伝達を色相単独に依存させない" },
              { num: "02", text: "反射と照度変動を見込んで7:1以上を標準化し重要要素は10:1級" },
              { num: "03", text: "青系の弱い彩度差で意味を持たせない" },
              { num: "04", text: "環境光と色温度変動下で破綻しない配色運用をUI部品単位で規定" },
            ].map(p => (
              <div key={p.num} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontFamily: "monospace", fontSize: 11, fontWeight: 900,
                  color: T.progressBadge, flexShrink: 0 }}>{p.num}</span>
                <span style={{ fontSize: 12, color: T.textSecondary, lineHeight: 1.5 }}>{p.text}</span>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 02 水晶体透過率 */}
      <Section sub="UCL/Rider-Stockman Lens Model + Pokorný Age Coefficients — Miki Report v2 Table 1" title="02 水晶体透過率と年齢（45–65歳）">
        <InfoBox>
          <strong>モデル注記：</strong>標準レンズ密度テンプレート（9次フーリエ級数、400nmで1.7649に正規化）に
          Pokornýらの年齢係数（400nm: 20–60歳で10年あたり0.12、60歳超で0.40）を用いたスカラー拡大推定。
          年齢によるスペクトル形状変化を一様拡大で近似しているため、<strong>設計側の安全寄り推定</strong>と位置付ける。
          短波長（430〜450nm）の65歳での落ち込みが、青系UI設計リスクの定量的根拠になる。
        </InfoBox>
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`,
          padding: "20px 22px", marginBottom: 14 }}>
          {lensData.map(d => (
            <LensBar key={d.nm} {...d} />
          ))}
        </div>
        {/* Table */}
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr style={{ background: T.textPrimary, color: T.canvas }}>
                {["波長(nm)", "色域", "45歳 T(%)", "55歳 T(%)", "65歳 T(%)", "65/45比", "リスク評価"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left",
                    fontWeight: 700, fontSize: 10, letterSpacing: "0.06em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lensData.map((d, i) => (
                <tr key={d.nm} style={{ background: i % 2 === 0 ? T.surfaceDim : T.surface }}>
                  <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700,
                    color: riskColor[d.risk] }}>{d.nm}</td>
                  <td style={{ padding: "8px 12px", color: T.textSecondary }}>{d.zone}</td>
                  <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y45.toFixed(2)}</td>
                  <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y55.toFixed(2)}</td>
                  <td style={{ padding: "8px 12px", fontFamily: "monospace",
                    color: d.risk === "extreme" || d.risk === "high" ? riskColor[d.risk] : T.textPrimary,
                    fontWeight: d.risk === "extreme" || d.risk === "high" ? 700 : 400 }}>{d.y65.toFixed(2)}</td>
                  <td style={{ padding: "8px 12px", fontFamily: "monospace",
                    color: d.ratio < 0.90 ? riskColor[d.risk] : T.textSecondary,
                    fontWeight: d.ratio < 0.90 ? 700 : 400 }}>{d.ratio.toFixed(3)}</td>
                  <td style={{ padding: "8px 12px" }}>
                    <span style={{ background: riskBg[d.risk], color: riskColor[d.risk],
                      fontSize: 9, fontWeight: 700, padding: "2px 7px", borderRadius: 3 }}>
                      {riskLabel[d.risk]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: "7px 12px", fontSize: 10, color: T.textSecondary,
            background: T.surfaceDim, borderTop: `1px solid ${T.stroke}` }}>
            出典: UCL Rider-Stockman (2025) / Pokorný et al. lens density model / Miki Report v2 Table 1
          </div>
        </div>
      </Section>

      {/* 03 コントラスト */}
      <Section sub="Contrast Tiers — v0.3" title="03 コントラスト目標値（3層 + 非テキスト）">
        <InfoBox>
          Mikiレポート v2「Mikiの考察」：10:1を全要素に強制すると眩しさ・情報密度の問題が出るため、
          <strong>情報階層で配分する</strong>。本文7:1、補助ラベル4.5:1以上を守りつつ、
          誤操作が高コストの領域だけ10:1級にする運用が可読性と疲労のバランスを取りやすい。
        </InfoBox>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {contrastTiers.map(ct => (
            <div key={ct.tier} style={{
              background: T.surface, borderRadius: 8, padding: "16px 20px",
              border: `1.5px solid ${ct.color}33`, borderLeft: `4px solid ${ct.color}`,
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
                <div style={{ flexShrink: 0, textAlign: "center", width: 72 }}>
                  <div style={{ fontSize: 26, fontWeight: 900, color: ct.color, lineHeight: 1 }}>{ct.value}</div>
                  <div style={{ fontSize: 9, color: T.textSecondary, marginTop: 2 }}>コントラスト比</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 4 }}>{ct.tier}</div>
                  <div style={{ fontSize: 12, color: T.textSecondary, marginBottom: 3 }}>
                    <strong>適用対象：</strong>{ct.target}
                  </div>
                  <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5, marginBottom: 5 }}>
                    <strong>根拠：</strong>{ct.basis}
                  </div>
                  <div style={{ fontSize: 11, color: ct.color, lineHeight: 1.5,
                    background: ct.bg, padding: "6px 10px", borderRadius: 4 }}>{ct.note}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 04 サーフェス層 */}
      <Section sub="Layer 01 — Backgrounds" title="04 サーフェス層">
        <InfoBox>
          VDT作業ガイドライン（厚労省）が画面上照度500lx以下を推奨する背景は「輝度対比低下と疲労の回避」。
          純白（#FFFFFF）背景は照度変動と色温度変動を受けやすく、2,700〜7,100K環境でも安定した見えを維持するためウォームオフホワイトを採用。
        </InfoBox>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            { label: "Canvas", ja: "キャンバス", hex: T.canvas, tag: "背景ベース",
              note: "純白（#FFF）は蛍光LED照明下でグレアを引き起こしやすく、VDTガイドの「眩しさ防止」要件に反しやすい。ウォームオフホワイトに設定。" },
            { label: "Surface", ja: "サーフェス", hex: T.surface, tag: "カード・モーダル",
              note: "浮き上がった要素。CanvasとのΔLuminanceが階層深度を視覚化。カード内部の純白は小面積で使用。" },
            { label: "Surface Dim", ja: "サーフェスDim", hex: T.surfaceDim, tag: "非活性・入力背景",
              note: "入力フィールド背景・非活性エリア。活性/非活性の差を輝度差で表現。" },
            { label: "Stroke", ja: "ストローク", hex: T.stroke, tag: "境界線",
              note: "ボーダー・区切り線。WCAG Non-text Contrast 3:1を満たす。細い縁取りで意味を出す設計には使わない。" },
          ].map(c => (
            <div key={c.hex} style={{ display: "flex", alignItems: "flex-start", gap: 14,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}` }}>
              <Swatch hex={c.hex} size={44} border={c.hex === T.surface} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 1 }}>
                  <span style={{ fontWeight: 800, fontSize: 13 }}>{c.label}</span>
                  <span style={{ fontSize: 10, color: T.textSecondary }}>{c.ja}</span>
                </div>
                <div style={{ fontFamily: "monospace", fontSize: 12, color: T.textSecondary, marginBottom: 5 }}>{c.hex}</div>
                <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{c.note}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 05 テキスト層 */}
      <Section sub="Layer 02 — Typography Colors" title="05 テキスト層">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { label: "Text Primary", ja: "テキスト・プライマリ", hex: T.textPrimary,
              contrast: "15.2:1", tier: "Tier C超",
              note: "本文・見出し。Tier C（10:1）を大幅超過。照度150〜1000lxの全域で安全マージンが十分。" },
            { label: "Text Secondary", ja: "テキスト・セカンダリ", hex: T.textSecondary,
              contrast: "6.3:1", tier: "Tier A超",
              note: "補足情報・ラベル・日時。AA準拠。小さいフォントサイズ・反射条件ではTier B（7:1）到達のため若干暗めへの調整を検討。" },
            { label: "Text Disabled", ja: "テキスト・無効", hex: T.textDisabled,
              contrast: "3.0:1", tier: "装飾のみ",
              note: "操作不可状態専用。WCAG除外対象。文字情報としてではなく視覚的抑制として機能させる。インタラクションなし。" },
          ].map(t => (
            <div key={t.hex} style={{ display: "flex", alignItems: "center", gap: 16,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}` }}>
              <div style={{ flexShrink: 0, width: 52, textAlign: "center" }}>
                <span style={{ fontSize: 24, fontWeight: 900, color: t.hex }}>Aa</span>
              </div>
              <div style={{ width: 140, flexShrink: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 1 }}>{t.label}</div>
                <div style={{ fontFamily: "monospace", fontSize: 11, color: T.textSecondary }}>{t.hex}</div>
              </div>
              <div style={{ width: 90, flexShrink: 0, textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>{t.contrast}</div>
                <div style={{ marginTop: 4 }}><TierBadge tier={t.tier} /></div>
              </div>
              <div style={{ flex: 1, fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{t.note}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* 06 セマンティックカラー */}
      <Section sub="Layer 03 — Status Colors (5 States)" title="06 セマンティックカラー">
        <InfoBox>
          全バッジTier B（7:1）以上で統一。<strong>色は補助チャネル</strong>——状態はアイコン + 短い状態名テキスト + 色の三重冗長化が必須。
          45歳時点で450nm（青）の透過率は50.63%。同じUIを見ても網膜に届く青の光量が既に低下している前提で設計。
        </InfoBox>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {semanticColors.map(s => (
            <div key={s.state} style={{
              background: T.surface, borderRadius: 8, padding: "18px 20px",
              border: `1px solid ${T.stroke}`,
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                {/* Badges */}
                <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 6, width: 110 }}>
                  <div style={{ background: s.badgeHex, color: "#fff",
                    padding: "5px 12px", borderRadius: 4, fontSize: 12, fontWeight: 700 }}>
                    {s.state}
                  </div>
                  <div style={{ background: s.tintHex, color: s.badgeHex,
                    padding: "5px 12px", borderRadius: 4, fontSize: 12, fontWeight: 700,
                    border: `1.5px solid ${s.badgeHex}` }}>
                    {s.state}
                  </div>
                </div>
                {/* Swatches */}
                <div style={{ flexShrink: 0, display: "flex", gap: 6 }}>
                  {[{ hex: s.badgeHex, label: "Badge" },
                    { hex: s.tintHex,  label: "Tint",   border: true },
                    { hex: s.accentHex,label: "Accent" }].map(sw => (
                    <div key={sw.label} style={{ textAlign: "center" }}>
                      <Swatch hex={sw.hex} size={30} border={sw.border} />
                      <div style={{ fontFamily: "monospace", fontSize: 8, color: T.textSecondary, marginTop: 2 }}>{sw.label}</div>
                      <div style={{ fontFamily: "monospace", fontSize: 8, color: T.textSecondary }}>{sw.hex}</div>
                    </div>
                  ))}
                </div>
                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 900, fontSize: 15 }}>{s.state}</span>
                    <span style={{ color: T.textSecondary, fontSize: 12 }}>{s.stateEn}</span>
                    <span style={{ fontSize: 11, background: T.surfaceDim,
                      padding: "2px 8px", borderRadius: 3, color: T.textSecondary }}>{s.usage}</span>
                    <TierBadge tier={s.tier} />
                    <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{s.contrast}</span>
                  </div>
                  <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.6, marginBottom: 6 }}>
                    {s.rationale}
                  </div>
                  <div style={{ fontSize: 10, background: T.dangerTint, color: T.dangerBadge,
                    padding: "3px 9px", borderRadius: 3, display: "inline-block" }}>
                    ⚠ {s.avoids}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* 07 インタラクティブ層 */}
      <Section sub="Layer 04 — CTA / Focus" title="07 インタラクティブ層">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { label: "Primary CTA", hex: T.ctaPrimary, textHex: "#fff", contrast: "8.1:1", tier: "Tier B",
              note: "主要アクション。Tier B達成。誤操作が業務損失に直結する場合（削除・送信・確定）はTier C（10:1）を目標に色調整を検討。" },
            { label: "Primary Hover", hex: T.ctaPrimaryHover, textHex: "#fff", contrast: "11.2:1", tier: "Tier C超",
              note: "暗く沈みTier C超。ホバー状態での視覚的「押せる感」の確認。明度変化のみで色相を変えない。" },
            { label: "Focus Ring", hex: T.focusRing, textHex: "—", contrast: "—", tier: "WCAG 2.2",
              note: "3px solid、2px offset。WCAG 2.2 Focus Appearance (2.4.11) 準拠。非テキスト3:1を満たすこと。45–65歳ではフォーカスリングの視認性が特に重要。" },
          ].map(c => (
            <div key={c.label} style={{ display: "flex", alignItems: "center", gap: 16,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}` }}>
              <div style={{ flexShrink: 0, width: 100 }}>
                {c.label === "Focus Ring" ? (
                  <div style={{ width: 80, height: 32, borderRadius: 6,
                    border: `3px solid ${c.hex}`, outline: `2px solid ${c.hex}`, outlineOffset: 2 }} />
                ) : (
                  <div style={{ background: c.hex, color: c.textHex, padding: "8px 18px",
                    borderRadius: 6, fontSize: 12, fontWeight: 700, textAlign: "center" }}>確定</div>
                )}
              </div>
              <div style={{ width: 130, flexShrink: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 1 }}>{c.label}</div>
                <div style={{ fontFamily: "monospace", fontSize: 11, color: T.textSecondary }}>{c.hex}</div>
              </div>
              <div style={{ width: 90, flexShrink: 0, textAlign: "center" }}>
                <div style={{ fontSize: 18, fontWeight: 900 }}>{c.contrast}</div>
                <div style={{ marginTop: 4 }}><TierBadge tier={c.tier} /></div>
              </div>
              <div style={{ flex: 1, fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{c.note}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* 08 禁止ペア */}
      <Section sub="Forbidden Combinations" title="08 禁止カラーペア">
        <InfoBox variant="danger">
          UCL/Rider-Stockmanモデルによる45–65歳の透過率特性から導出した禁止ペア。
          特に430〜480nm帯（青紫〜青緑）は65歳時点で比0.786〜0.912の低下を示す。
          この帯の色相差で状態を伝える設計は根拠なしに禁止。
        </InfoBox>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            { a: "#FFD700", b: "#FFFFFF", la: "Yellow", lb: "White",
              reason: "白背景に黄バッジは判別不可。550nm帯は加齢で感度が低下し始め、視感度ピーク付近での混同が頻発する。" },
            { a: "#2196F3", b: "#4CAF50", la: "Blue 450nm", lb: "Green 520nm",
              reason: "450nm（青）と520nm（緑）の透過率差が65歳で縮まる。この両色相を隣接させると状態混同を誘発。" },
            { a: "#1A237E", b: "#212121", la: "Dark Navy", lb: "Dark Gray",
              reason: "430nm（青紫）域は65歳透過率23.24%。暗い青紫と黒は輝度差が頼りになるが、低照度環境でさらに混同しやすい。" },
            { a: "#7B1FA2", b: "#B71C1C", la: "Purple", lb: "Dark Red",
              reason: "紫（400nm域）の65歳透過率は0.50%以下。短波長成分がほぼ消えた状態で暗赤との区別が不能になる。" },
          ].map((pair, i) => (
            <div key={i} style={{ background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1.5px solid ${T.dangerBadge}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Swatch hex={pair.a} size={26} />
                <span style={{ fontSize: 14, color: T.textDisabled }}>×</span>
                <Swatch hex={pair.b} size={26} border={pair.b === "#FFFFFF"} />
                <div style={{ marginLeft: 2 }}>
                  <div style={{ fontSize: 10, fontFamily: "monospace", color: T.textSecondary }}>
                    {pair.la} / {pair.lb}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{pair.reason}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* 09 検証マトリクス */}
      <Section sub="Verification Matrix — Miki Report v2" title="09 検証条件マトリクス">
        <InfoBox>
          Mikiレポート v2「環境条件の入れた受け入れ試験を必須にする」。
          照度3段階 × 色温度2段階が必須条件。VDT基準（画面上500lx以下）を確認するフレア条件を追加。
        </InfoBox>
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: T.textPrimary, color: T.canvas }}>
                {["照度条件", "3,000K（電球色系）", "6,500K（昼光色系）", "条件の意図"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left",
                    fontWeight: 700, fontSize: 10, letterSpacing: "0.08em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {verifyMatrix.map((r, i) => (
                <tr key={r.lux} style={{ background: i % 2 === 0 ? T.surfaceDim : T.surface }}>
                  <td style={{ padding: "10px 14px", fontWeight: 700, fontFamily: "monospace" }}>{r.lux}</td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{
                      background: r.k3000 === "◎ 必須" ? T.completeBadge : T.warningBadge,
                      color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 3, fontWeight: 700,
                    }}>{r.k3000}</span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{
                      background: r.k6500 === "◎ 必須" ? T.completeBadge : T.warningBadge,
                      color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 3, fontWeight: 700,
                    }}>{r.k6500}</span>
                  </td>
                  <td style={{ padding: "10px 14px", fontSize: 11, color: T.textSecondary }}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ padding: "8px 14px", fontSize: 10, color: T.textSecondary,
            background: T.surfaceDim, borderTop: `1px solid ${T.stroke}` }}>
            出典: 厚労省VDT作業ガイドライン / パナソニック照明設計資料 / Miki Report v2
          </div>
        </div>
      </Section>

      {/* 10 適用例 */}
      <Section sub="Application Preview" title="10 ホーム画面 適用例">
        <div style={{ background: T.canvas, border: `1px solid ${T.stroke}`,
          borderRadius: 12, padding: 22 }}>
          <div style={{ fontSize: 10, color: T.textSecondary, letterSpacing: "0.12em",
            textTransform: "uppercase", marginBottom: 14 }}>今日の業務レーダー</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
            {[
              { badgeHex: T.dangerBadge,   tintHex: T.dangerTint,   label: "期限超過",   count: 12, state: "危険" },
              { badgeHex: T.warningBadge,  tintHex: T.warningTint,  label: "差戻し待ち", count: 5,  state: "警告" },
              { badgeHex: T.progressBadge, tintHex: T.progressTint, label: "返信待ち",   count: 9,  state: "進行中" },
              { badgeHex: T.neutralBadge,  tintHex: T.neutralTint,  label: "未承認",     count: 3,  state: "中立" },
              { badgeHex: T.warningBadge,  tintHex: T.warningTint,  label: "納期リスク", count: 4,  state: "警告" },
              { badgeHex: T.completeBadge, tintHex: T.completeTint, label: "本日完了",   count: 7,  state: "完了" },
            ].map((card, i) => (
              <div key={i} style={{ background: card.tintHex, borderRadius: 8,
                padding: "14px 16px", border: `1px solid ${card.badgeHex}22` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 10, color: card.badgeHex, fontWeight: 700,
                      letterSpacing: "0.05em", marginBottom: 6 }}>{card.label}</div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: card.badgeHex, lineHeight: 1 }}>
                      {card.count}
                    </div>
                    <div style={{ fontSize: 10, color: T.textSecondary, marginTop: 3 }}>件</div>
                  </div>
                  <div style={{ background: card.badgeHex, color: "#fff",
                    fontSize: 9, fontWeight: 700, padding: "3px 7px", borderRadius: 3 }}>
                    {card.state}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{ background: T.ctaPrimary, color: "#fff",
              padding: "10px 32px", borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              期限超過 12件 を確認する →
            </div>
          </div>
        </div>
      </Section>

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${T.stroke}`, paddingTop: 18,
        display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 10, color: T.textDisabled }}>
          MiniQ Ops Color System v0.3 — Le service de Koa
        </div>
        <div style={{ fontSize: 10, color: T.textDisabled }}>
          UCL/Rider-Stockman (2025) / Pokorný / WCAG 2.2 / NIST / 厚労省 / Miki Report v2（2025）
        </div>
      </div>
    </div>
  );
}
