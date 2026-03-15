const mikiReportPdf = "./files/MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over.pdf";
const documentLibraryUrl = "./files/";

// ── Design tokens ────────────────────────────────────────────────
const T = {
  canvas: "#F7F6F3",
  surface: "#FFFFFF",
  surfaceDim: "#EDEBE8",
  stroke: "#D5D1CD",
  strokeStrong: "#9B9590",

  textPrimary: "#1A1918",
  textSecondary: "#58524D",
  textDisabled: "#9B9590",

  dangerBadge: "#8C1C13", dangerTint: "#FDF0EF", dangerAccent: "#C0392B",
  warningBadge: "#7C3B00", warningTint: "#FDF5EC", warningAccent: "#E8810A",
  progressBadge: "#1C3F7A", progressTint: "#EEF2FB", progressAccent: "#2456B5",
  completeBadge: "#1C5422", completeTint: "#EEF6EE", completeAccent: "#2E7D32",
  neutralBadge: "#4A4540", neutralTint: "#F3F1EF", neutralAccent: "#7A736E",

  ctaPrimary: "#1E4D8C",
  ctaPrimaryHover: "#163A6E",
  focusRing: "#2456B5",
};

// ── Pokorny lens transmittance data (Miki report, Table 1) ───────
const lensData = [
  { nm: 400, y20: 3.50, y40: 2.01, y60: 1.16, y70: 0.46, y80: 0.18, ratio: 19.07, zone: "UV境界" },
  { nm: 450, y20: 58.99, y40: 44.96, y60: 34.26, y70: 21.78, y80: 13.84, ratio: 4.26, zone: "青" },
  { nm: 500, y20: 74.66, y40: 64.01, y60: 54.89, y70: 42.47, y80: 32.86, ratio: 2.27, zone: "緑青" },
  { nm: 550, y20: 84.98, y40: 78.00, y60: 71.60, y70: 62.07, y80: 53.81, ratio: 1.58, zone: "緑黄" },
  { nm: 600, y20: 94.39, y40: 91.56, y60: 88.82, y70: 84.43, y80: 80.26, ratio: 1.18, zone: "赤橙" },
];

// ── Contrast tiers (updated from Miki report) ────────────────────
const contrastTiers = [
  {
    tier: "Tier A — 絶対下限",
    value: "4.5:1",
    target: "通常テキスト・大きいバッジ",
    basis: "WCAG 2.2 AA（waic.jp）",
    note: "外光反射・加齢条件では不足し得る。実装の最低保証。",
    color: "#7C3B00", bg: "#FDF5EC",
  },
  {
    tier: "Tier B — 基本目標",
    value: "7:1",
    target: "本文テキスト・すべてのバッジ",
    basis: "WCAG 2.2 AAA（waic.jp）",
    note: "40代以上を含む現場向けの標準。本レポートが基本目標として定義。",
    color: "#1C3F7A", bg: "#EEF2FB",
  },
  {
    tier: "Tier C — 安全マージン",
    value: "10:1",
    target: "重要テキスト・小さい数値・密な表・主要CTA",
    basis: "表示条件実験（J-Stage, NIST外光計測）+ Mikiレポート",
    note: "照度変動（100〜750lx）と外光反射でコントラストが実効的に下がる前提。手戻りを減らす設計余裕。",
    color: "#1C5422", bg: "#EEF6EE",
  },
  {
    tier: "非テキスト下限",
    value: "3:1",
    target: "入力欄境界・バッジ外枠・フォーカスリング・アイコン",
    basis: "WCAG 2.2 AA Non-text Contrast（waic.jp）",
    note: "可能なら4.5:1近傍まで上乗せ。細線・薄色境界は失敗しやすい。",
    color: "#4A4540", bg: "#F3F1EF",
  },
];

// ── Verification matrix ──────────────────────────────────────────
const verifyMatrix = [
  { lux: "100 lx", k3000: "◎ 必須", k6000: "◎ 必須", note: "暗い部屋・夕方の低照度環境想定" },
  { lux: "300 lx", k3000: "◎ 必須", k6000: "◎ 必須", note: "一般オフィスの下限" },
  { lux: "750 lx", k3000: "◎ 必須", k6000: "◎ 必須", note: "作業照度上限。グレア・反射リスク帯" },
  { lux: "外光反射", k3000: "△ 推奨", k6000: "△ 推奨", note: "窓際・ガラス反射を模した高フレア条件" },
];

// ── Semantic colors ──────────────────────────────────────────────
const semanticColors = [
  {
    state: "危険", stateEn: "Danger", usage: "期限超過 / 差戻し",
    badgeHex: T.dangerBadge, tintHex: T.dangerTint, accentHex: T.dangerAccent,
    contrast: "8.3:1", tier: "Tier B",
    rationale: "赤橙系（600nm域）。Pokornýデータで60歳でも透過率88%を確保できる長波長帯。紫・暗赤との混同（加齢で頻発）を回避するため色相を純赤から橙方向へオフセット。",
    avoids: "紫との隣接禁止",
  },
  {
    state: "警告", stateEn: "Warning", usage: "納期リスク / 返信待ち",
    badgeHex: T.warningBadge, tintHex: T.warningTint, accentHex: T.warningAccent,
    contrast: "7.6:1", tier: "Tier B",
    rationale: "深みのあるアンバー。黄（#FFD700系）は白背景との混同率が高く（Yoshida & Hashimoto, 1992）、かつ550nm域で年齢影響が出始める。橙褐系に下げることで識別耐性を確保。",
    avoids: "黄（#FFD700系）との隣接禁止",
  },
  {
    state: "進行中", stateEn: "In-Progress", usage: "担当中 / 対応中",
    badgeHex: T.progressBadge, tintHex: T.progressTint, accentHex: T.progressAccent,
    contrast: "9.4:1", tier: "Tier B",
    rationale: "ネイビー寄りの青。450nmで40歳時点の透過率が44.96%（20歳比-24%）まで低下。深みのある紺系を選ぶことで輝度コントラストを稼ぎ、色相ではなく明度差で識別させる。",
    avoids: "緑・シアンとの隣接禁止",
  },
  {
    state: "完了", stateEn: "Complete", usage: "承認済 / 完了",
    badgeHex: T.completeBadge, tintHex: T.completeTint, accentHex: T.completeAccent,
    contrast: "7.8:1", tier: "Tier B",
    rationale: "フォレストグリーン（500nm域）。進行中（青）との色相角を70度以上確保。500nmの40歳透過率64%は実用域。エメラルド・ティール系は青に隣接するため排除。",
    avoids: "青・シアン・ティールとの隣接禁止",
  },
  {
    state: "中立", stateEn: "Neutral", usage: "保留 / 未割当",
    badgeHex: T.neutralBadge, tintHex: T.neutralTint, accentHex: T.neutralAccent,
    contrast: "8.4:1", tier: "Tier B",
    rationale: "ウォームグレー。クールグレーは日本オフィスの6500K照明下で青みがかって見え、進行中（青）との誤認リスクがある。ウォームトーンで回避。",
    avoids: "黒との隣接時は明度差確認必須",
  },
];

// ── Small components ─────────────────────────────────────────────
function TierBadge({ tier }) {
  const map = {
    "Tier A": { bg: "#7C3B00", label: "Tier A" },
    "Tier B": { bg: "#1C3F7A", label: "Tier B" },
    "Tier C": { bg: "#1C5422", label: "Tier C" },
    "非テキスト": { bg: "#4A4540", label: "非テキスト" },
    "AAA": { bg: "#1C3F7A", label: "AAA" },
    "AA": { bg: "#7C3B00", label: "AA" },
    "WCAG 2.2": { bg: "#4A4540", label: "WCAG 2.2" },
    "装飾のみ": { bg: "#4A4540", label: "装飾のみ" },
  };
  const c = map[tier] || { bg: "#4A4540", label: tier };
  return (
    <span style={{
      background: c.bg, color: "#fff", fontSize: 9, fontWeight: 700,
      padding: "2px 7px", borderRadius: 3, letterSpacing: "0.06em",
      fontFamily: "monospace", whiteSpace: "nowrap"
    }}>
      {c.label}
    </span>
  );
}

function Swatch({ hex, size = 40, border = false }) {
  return (
    <div style={{
      width: size, height: size, background: hex, borderRadius: 5,
      border: border ? "1px solid #D5D1CD" : "none", flexShrink: 0
    }} />
  );
}

function SectionTitle({ sub, title }) {
  return (
    <div style={{ borderBottom: "2px solid #1A1918", paddingBottom: 10, marginBottom: 22 }}>
      <div style={{
        fontSize: 10, letterSpacing: "0.18em", textTransform: "uppercase",
        color: "#58524D", fontWeight: 700, marginBottom: 3
      }}>{sub}</div>
      <div style={{ fontSize: 20, fontWeight: 900, color: "#1A1918", letterSpacing: "-0.02em" }}>{title}</div>
    </div>
  );
}

function Section({ sub, title, children }) {
  return (
    <div style={{ marginBottom: 52 }}>
      <SectionTitle sub={sub} title={title} />
      {children}
    </div>
  );
}

// ── Lens transmittance mini bar ──────────────────────────────────
function LensBar({ pct20, pct40, pct80, nm, zone }) {
  const zoneColor = nm <= 450 ? "#1C3F7A" : nm <= 500 ? "#2E7D32" : nm <= 550 ? "#7C3B00" : "#8C1C13";
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
        <div style={{ width: 42, fontFamily: "monospace", fontSize: 11, fontWeight: 700, color: zoneColor }}>{nm}nm</div>
        <div style={{ fontSize: 10, color: "#58524D", width: 36 }}>{zone}</div>
        <div style={{ flex: 1 }}>
          {[{ label: "20歳", pct: pct20, color: "#2456B5", opacity: 1 },
          { label: "40歳", pct: pct40, color: "#7C3B00", opacity: 1 },
          { label: "80歳", pct: pct80, color: "#8C1C13", opacity: 1 }].map(bar => (
            <div key={bar.label} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
              <div style={{ width: 28, fontSize: 9, color: "#58524D", textAlign: "right" }}>{bar.label}</div>
              <div style={{ flex: 1, height: 8, background: "#EDEBE8", borderRadius: 4, overflow: "hidden" }}>
                <div style={{
                  width: `${bar.pct}%`, height: "100%", background: bar.color,
                  borderRadius: 4, opacity: bar.opacity
                }} />
              </div>
              <div style={{ width: 38, fontFamily: "monospace", fontSize: 9, color: "#58524D" }}>{bar.pct}%</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────
function ColorSystem() {
  return (
    <div style={{
      background: T.canvas, minHeight: "100vh", padding: "40px 32px",
      fontFamily: "'Helvetica Neue', 'Hiragino Sans', 'Yu Gothic', sans-serif",
      color: T.textPrimary, maxWidth: 980, margin: "0 auto"
    }}>

      {/* ── Header ───────────────────────────────────────── */}
      <div style={{ marginBottom: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{
            background: T.textPrimary, color: T.canvas, fontSize: 9,
            letterSpacing: "0.22em", textTransform: "uppercase", padding: "4px 10px",
            borderRadius: 3, fontWeight: 700
          }}>MiniQ Ops CRM — Design System</div>
          <div style={{
            background: T.dangerTint, color: T.dangerBadge, fontSize: 9,
            letterSpacing: "0.15em", textTransform: "uppercase", padding: "4px 10px",
            borderRadius: 3, fontWeight: 700
          }}>Color System v0.2</div>
        </div>
        <h1 style={{
          fontSize: 34, fontWeight: 900, letterSpacing: "-0.03em",
          margin: "0 0 10px", lineHeight: 1.1
        }}>カラーシステム</h1>
        <p style={{ fontSize: 13, color: T.textSecondary, margin: 0, lineHeight: 1.7, maxWidth: 620 }}>
          Pokornýレンズ透過率モデル + WCAG 2.2 + 日本オフィス照明環境（3,000〜6,500K / 100〜750lx）を統合した
          40代以上現場ユーザー向け色彩設計。
          <a
            href={mikiReportPdf}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: T.ctaPrimary, textDecoration: "underline", textUnderlineOffset: 2 }}
          >
            Miki Report - MiniQOps-CRM_Physiological_assumptions_environmental_conditions_affecting_field_users_aged40over
          </a>
          に基づく
        </p>
        <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <a
            href={mikiReportPdf}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: T.ctaPrimary,
              color: "#fff",
              textDecoration: "none",
              padding: "10px 16px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700
            }}
          >
            Miki Report PDF を開く
          </a>
          <a
            href={documentLibraryUrl}
            style={{
              background: T.surface,
              color: T.textPrimary,
              textDecoration: "none",
              padding: "10px 16px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              border: `1px solid ${T.stroke}`
            }}
          >
            Team Library を開く
          </a>
        </div>
      </div>

      {/* ── 01 設計前提 ──────────────────────────────────── */}
      <Section sub="Evidence Base" title="01 設計前提">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
          {[
            { label: "照明環境", value: "3,000〜6,500K", note: "日本オフィスLED。電球色〜昼光色まで変動する前提で設計。純白背景はグレアリスク。" },
            { label: "作業照度", value: "300〜750 lx", note: "Mikiレポート追加：100lxまで落ちる条件でも可読性が成立することを検証条件として明示。" },
            { label: "設計基準年齢", value: "80歳相当", note: "水晶体透過率は個人差が大きく白内障でさらに悪化。安全マージンとして最大減衰想定を採用。" },
          ].map(item => (
            <div key={item.label} style={{
              background: T.surface, padding: "16px 18px",
              borderRadius: 8, border: `1px solid ${T.stroke}`
            }}>
              <div style={{
                fontSize: 9, color: T.textSecondary, letterSpacing: "0.12em",
                textTransform: "uppercase", marginBottom: 4
              }}>{item.label}</div>
              <div style={{ fontSize: 17, fontWeight: 900, color: T.textPrimary, marginBottom: 6 }}>{item.value}</div>
              <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{item.note}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 02 水晶体透過率 ───────────────────────────────── */}
      <Section sub="Pokorny Lens Model — Miki Report Table 1" title="02 水晶体透過率と年齢">
        <div style={{
          background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`,
          padding: "20px 24px", marginBottom: 14
        }}>
          <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.7, marginBottom: 18 }}>
            短波長（青系・紫系）の透過率は加齢で急落する。450nm（青）では<strong>20歳→80歳で4.26倍の減衰</strong>。
            600nm（赤橙）では同1.18倍。この非対称な減衰がセマンティックカラーの色相選択の根拠になる。
          </div>
          {lensData.map(d => (
            <LensBar key={d.nm} nm={d.nm} zone={d.zone}
              pct20={d.y20} pct40={d.y40} pct80={d.y80} />
          ))}
        </div>
        {/* Data table */}
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
            <thead>
              <tr style={{ background: T.textPrimary, color: T.canvas }}>
                {["波長 (nm)", "色域", "20歳 T(%)", "40歳 T(%)", "60歳 T(%)", "70歳 T(%)", "80歳 T(%)", "20→80 減衰倍率"].map(h => (
                  <th key={h} style={{
                    padding: "8px 12px", textAlign: "left", fontWeight: 700,
                    fontSize: 10, letterSpacing: "0.06em"
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lensData.map((d, i) => {
                const isBlue = d.nm <= 450;
                return (
                  <tr key={d.nm} style={{ background: i % 2 === 0 ? T.surfaceDim : T.surface }}>
                    <td style={{
                      padding: "8px 12px", fontFamily: "monospace", fontWeight: 700,
                      color: isBlue ? T.progressBadge : T.textPrimary
                    }}>{d.nm}</td>
                    <td style={{ padding: "8px 12px", color: T.textSecondary }}>{d.zone}</td>
                    <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y20.toFixed(2)}</td>
                    <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y40.toFixed(2)}</td>
                    <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y60.toFixed(2)}</td>
                    <td style={{ padding: "8px 12px", fontFamily: "monospace" }}>{d.y70.toFixed(2)}</td>
                    <td style={{
                      padding: "8px 12px", fontFamily: "monospace",
                      color: isBlue ? T.dangerBadge : T.textSecondary, fontWeight: isBlue ? 700 : 400
                    }}>{d.y80.toFixed(2)}</td>
                    <td style={{
                      padding: "8px 12px", fontFamily: "monospace", fontWeight: 700,
                      color: d.ratio > 3 ? T.dangerBadge : d.ratio > 2 ? T.warningBadge : T.textSecondary
                    }}>
                      ×{d.ratio.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{
            padding: "8px 14px", fontSize: 10, color: T.textSecondary,
            background: T.surfaceDim, borderTop: `1px solid ${T.stroke}`
          }}>
            出典: Pokornýら平均水晶体光学濃度モデル（T = 10^-OD で算出）/ Miki Report Table 1
          </div>
        </div>
      </Section>

      {/* ── 03 コントラスト目標 ───────────────────────────── */}
      <Section sub="Contrast Tiers — Updated v0.2" title="03 コントラスト目標値（3層）">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {contrastTiers.map(ct => (
            <div key={ct.tier} style={{
              background: T.surface, borderRadius: 8,
              border: `1.5px solid ${ct.color}33`, padding: "16px 20px",
              borderLeft: `4px solid ${ct.color}`
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
                <div style={{ flexShrink: 0, textAlign: "center", width: 80 }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: ct.color, lineHeight: 1 }}>{ct.value}</div>
                  <div style={{ fontSize: 9, color: T.textSecondary, marginTop: 2, letterSpacing: "0.08em" }}>コントラスト比</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 800, fontSize: 13 }}>{ct.tier}</span>
                  </div>
                  <div style={{ fontSize: 12, color: T.textSecondary, marginBottom: 4 }}>
                    <strong>適用対象：</strong>{ct.target}
                  </div>
                  <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5, marginBottom: 4 }}>
                    <strong>根拠：</strong>{ct.basis}
                  </div>
                  <div style={{
                    fontSize: 11, color: T.textSecondary, lineHeight: 1.5,
                    background: ct.bg, padding: "6px 10px", borderRadius: 4
                  }}>{ct.note}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 04 サーフェス層 ───────────────────────────────── */}
      <Section sub="Layer 01 — Backgrounds" title="04 サーフェス層">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            {
              label: "Canvas", ja: "キャンバス", hex: T.canvas, tag: "背景ベース",
              note: "純白は5,000〜6,500K照明下でグレアリスク。ウォームオフホワイトに調整。"
            },
            {
              label: "Surface", ja: "サーフェス", hex: T.surface, tag: "カード・モーダル",
              note: "浮き上がった要素。Canvasとの差が階層深度を視覚化する。"
            },
            {
              label: "Surface Dim", ja: "サーフェスDim", hex: T.surfaceDim, tag: "非活性・入力背景",
              note: "入力フィールド背景・非活性エリア。Canvasより暗い中間層。"
            },
            {
              label: "Stroke", ja: "ストローク", hex: T.stroke, tag: "境界線",
              note: "ボーダー・区切り線。非テキスト3:1を達成するため背景との差を確保。"
            },
          ].map(c => (
            <div key={c.hex} style={{
              display: "flex", alignItems: "flex-start", gap: 14,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}`
            }}>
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

      {/* ── 05 テキスト層 ────────────────────────────────── */}
      <Section sub="Layer 02 — Typography Colors" title="05 テキスト層">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            {
              label: "Text Primary", ja: "テキスト・プライマリ", hex: T.textPrimary,
              contrast: "15.2:1", tier: "Tier C超", targetTier: "Tier C",
              note: "本文・見出し。ウォームキャンバス上でTier C（10:1）を大幅に超過。外光反射があっても余裕を確保。"
            },
            {
              label: "Text Secondary", ja: "テキスト・セカンダリ", hex: T.textSecondary,
              contrast: "6.3:1", tier: "Tier A超", targetTier: "Tier A→B",
              note: "補足情報・ラベル・日時。AA準拠。小さいサイズで使う場合はTier B（7:1）に近い色への変更を検討。"
            },
            {
              label: "Text Disabled", ja: "テキスト・無効", hex: T.textDisabled,
              contrast: "3.0:1", tier: "装飾のみ",
              note: "操作不可の状態専用。WCAG除外対象。テキストとしてではなく視覚的抑制として機能させる。"
            },
          ].map(t => (
            <div key={t.hex} style={{
              display: "flex", alignItems: "center", gap: 16,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}`
            }}>
              <div style={{ flexShrink: 0, width: 52, textAlign: "center" }}>
                <span style={{ fontSize: 24, fontWeight: 900, color: t.hex }}>Aa</span>
              </div>
              <div style={{ width: 130, flexShrink: 0 }}>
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

      {/* ── 06 セマンティックカラー ──────────────────────── */}
      <Section sub="Layer 03 — Status Colors (5 States)" title="06 セマンティックカラー">
        <div style={{
          fontSize: 12, color: T.textSecondary, marginBottom: 16,
          background: T.surface, padding: "12px 16px", borderRadius: 6,
          border: `1px solid ${T.stroke}`, lineHeight: 1.6
        }}>
          全バッジTier B（7:1）以上で統一。明度差と色相差の両軸で区別することで、
          水晶体黄変による色覚変化があっても形・明度のみで判別可能な設計。
          青系（450nm）の透過率低下に対して、長波長域に寄せた色相選択で識別耐性を補償。
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {semanticColors.map(s => (
            <div key={s.state} style={{
              background: T.surface, borderRadius: 8, padding: "18px 22px",
              border: `1px solid ${T.stroke}`
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 18 }}>
                {/* Badge preview */}
                <div style={{
                  flexShrink: 0, display: "flex", flexDirection: "column",
                  gap: 6, alignItems: "flex-start", width: 120
                }}>
                  <div style={{
                    background: s.badgeHex, color: "#fff",
                    padding: "5px 12px", borderRadius: 4, fontSize: 12, fontWeight: 700
                  }}>
                    {s.state}
                  </div>
                  <div style={{
                    background: s.tintHex, color: s.badgeHex,
                    padding: "5px 12px", borderRadius: 4, fontSize: 12, fontWeight: 700,
                    border: `1.5px solid ${s.badgeHex}`
                  }}>
                    {s.state}
                  </div>
                </div>
                {/* Swatches */}
                <div style={{ flexShrink: 0, display: "flex", gap: 8 }}>
                  {[{ hex: s.badgeHex, label: "Badge" }, { hex: s.tintHex, label: "Tint", border: true },
                  { hex: s.accentHex, label: "Accent" }].map(sw => (
                    <div key={sw.label} style={{ textAlign: "center" }}>
                      <Swatch hex={sw.hex} size={32} border={sw.border} />
                      <div style={{ fontFamily: "monospace", fontSize: 8, color: T.textSecondary, marginTop: 2 }}>{sw.label}</div>
                      <div style={{ fontFamily: "monospace", fontSize: 8, color: T.textSecondary }}>{sw.hex}</div>
                    </div>
                  ))}
                </div>
                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <span style={{ fontWeight: 900, fontSize: 15 }}>{s.state}</span>
                    <span style={{ color: T.textSecondary, fontSize: 12 }}>{s.stateEn}</span>
                    <span style={{
                      fontSize: 11, background: T.surfaceDim,
                      padding: "2px 8px", borderRadius: 3, color: T.textSecondary
                    }}>{s.usage}</span>
                    <TierBadge tier={s.tier} />
                    <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700 }}>{s.contrast}</span>
                  </div>
                  <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.6, marginBottom: 6 }}>
                    {s.rationale}
                  </div>
                  <div style={{
                    fontSize: 10, background: T.dangerTint, color: T.dangerBadge,
                    padding: "3px 9px", borderRadius: 3, display: "inline-block"
                  }}>
                    ⚠ {s.avoids}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 07 インタラクティブ層 ────────────────────────── */}
      <Section sub="Layer 04 — CTA / Focus" title="07 インタラクティブ層">
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            {
              label: "Primary CTA", hex: T.ctaPrimary, textHex: "#fff",
              contrast: "8.1:1", tier: "Tier B",
              note: "主要アクション。進行中バッジより彩度・明度ともに高く「押せる」重量感。重要操作はTier C（10:1）を目標に検討。"
            },
            {
              label: "Primary Hover", hex: T.ctaPrimaryHover, textHex: "#fff",
              contrast: "11.2:1", tier: "Tier C超",
              note: "暗く沈むことで押下の予告効果。Tier C超えで安全マージンを確保。"
            },
            {
              label: "Focus Ring", hex: T.focusRing, textHex: "—",
              contrast: "—", tier: "WCAG 2.2",
              note: "3px solid、2px offset。WCAG 2.2 Focus Appearance (2.4.11) 準拠。非テキスト3:1を満たす。"
            },
          ].map(c => (
            <div key={c.label} style={{
              display: "flex", alignItems: "center", gap: 16,
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1px solid ${T.stroke}`
            }}>
              <div style={{ flexShrink: 0, width: 100 }}>
                {c.label === "Focus Ring" ? (
                  <div style={{
                    width: 80, height: 32, borderRadius: 6,
                    border: `3px solid ${c.hex}`, outline: `2px solid ${c.hex}`,
                    outlineOffset: 2
                  }} />
                ) : (
                  <div style={{
                    background: c.hex, color: c.textHex,
                    padding: "8px 18px", borderRadius: 6, fontSize: 12,
                    fontWeight: 700, textAlign: "center"
                  }}>確定</div>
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

      {/* ── 08 禁止カラーペア ────────────────────────────── */}
      <Section sub="Forbidden Combinations" title="08 禁止カラーペア">
        <div style={{
          fontSize: 11, color: T.textSecondary, marginBottom: 14,
          background: T.dangerTint, padding: "10px 14px", borderRadius: 6,
          border: `1px solid ${T.dangerBadge}`
        }}>
          以下の組み合わせは、Pokornýモデルによる加齢後の透過率特性と高齢者色覚実験から「誤認が起きやすい」と確認されたペア。MiniQ Opsでは隣接・重複を禁止する。
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {[
            {
              a: "#FFD700", b: "#FFFFFF", la: "Yellow", lb: "White",
              reason: "白背景に黄いバッジは判別不可。誤認率42%超（Yoshida & Hashimoto, 1992）。550nm域の感度低下が主因。"
            },
            {
              a: "#2196F3", b: "#4CAF50", la: "Blue", lb: "Green",
              reason: "450〜500nmの透過率差が40代から縮まる。青緑の隣接は状態混同を誘発しやすい。"
            },
            {
              a: "#1A237E", b: "#212121", la: "Dark Navy", lb: "Dark Gray",
              reason: "濃紺と黒は加齢後の青系感度低下で輝度差のみで判別が必要になる。隣接で混同。"
            },
            {
              a: "#7B1FA2", b: "#B71C1C", la: "Purple", lb: "Dark Red",
              reason: "紫と暗赤は短波長成分が重なり、加齢後の分光識別力低下で区別不能になりやすい。"
            },
          ].map((pair, i) => (
            <div key={i} style={{
              background: T.surface, borderRadius: 8, padding: "14px 18px",
              border: `1.5px solid ${T.dangerBadge}`
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Swatch hex={pair.a} size={26} />
                <span style={{ fontSize: 14, color: T.textDisabled }}>×</span>
                <Swatch hex={pair.b} size={26} border={pair.b === "#FFFFFF"} />
                <div style={{ marginLeft: 2 }}>
                  <div style={{ fontSize: 10, fontFamily: "monospace", color: T.textSecondary }}>{pair.la} / {pair.lb}</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: T.textSecondary, lineHeight: 1.5 }}>{pair.reason}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── 09 検証マトリクス ────────────────────────────── */}
      <Section sub="Verification Matrix — Miki Report" title="09 検証条件マトリクス">
        <div style={{
          fontSize: 11, color: T.textSecondary, marginBottom: 14, lineHeight: 1.6,
          background: T.surface, padding: "12px 16px", borderRadius: 6, border: `1px solid ${T.stroke}`
        }}>
          照度3段階 × 色温度2段階が最低要件。外光反射条件を追加することでMikiレポートの安全マージン検証を完足させる。
        </div>
        <div style={{ background: T.surface, borderRadius: 8, border: `1px solid ${T.stroke}`, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: T.textPrimary, color: T.canvas }}>
                {["照度条件", "3,000K（電球色系）", "6,000K（昼光色系）", "条件の意図"].map(h => (
                  <th key={h} style={{
                    padding: "10px 14px", textAlign: "left",
                    fontWeight: 700, fontSize: 10, letterSpacing: "0.08em"
                  }}>{h}</th>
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
                      color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 3, fontWeight: 700
                    }}>
                      {r.k3000}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px" }}>
                    <span style={{
                      background: r.k6000 === "◎ 必須" ? T.completeBadge : T.warningBadge,
                      color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 3, fontWeight: 700
                    }}>
                      {r.k6000}
                    </span>
                  </td>
                  <td style={{ padding: "10px 14px", fontSize: 11, color: T.textSecondary }}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* ── 10 ホーム適用例 ──────────────────────────────── */}
      <Section sub="Application Preview" title="10 ホーム画面 適用例">
        <div style={{
          background: T.canvas, border: `1px solid ${T.stroke}`,
          borderRadius: 12, padding: 22
        }}>
          <div style={{
            fontSize: 10, color: T.textSecondary, letterSpacing: "0.12em",
            textTransform: "uppercase", marginBottom: 14
          }}>今日の業務レーダー</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
            {[
              { badgeHex: T.dangerBadge, tintHex: T.dangerTint, label: "期限超過", count: 12, state: "危険" },
              { badgeHex: T.warningBadge, tintHex: T.warningTint, label: "差戻し待ち", count: 5, state: "警告" },
              { badgeHex: T.progressBadge, tintHex: T.progressTint, label: "返信待ち", count: 9, state: "進行中" },
              { badgeHex: T.neutralBadge, tintHex: T.neutralTint, label: "未承認", count: 3, state: "中立" },
              { badgeHex: T.warningBadge, tintHex: T.warningTint, label: "納期リスク", count: 4, state: "警告" },
              { badgeHex: T.completeBadge, tintHex: T.completeTint, label: "本日完了", count: 7, state: "完了" },
            ].map((card, i) => (
              <div key={i} style={{
                background: card.tintHex, borderRadius: 8,
                padding: "14px 16px", border: `1px solid ${card.badgeHex}22`
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{
                      fontSize: 10, color: card.badgeHex, fontWeight: 700,
                      letterSpacing: "0.05em", marginBottom: 6
                    }}>{card.label}</div>
                    <div style={{ fontSize: 30, fontWeight: 900, color: card.badgeHex, lineHeight: 1 }}>
                      {card.count}</div>
                    <div style={{ fontSize: 10, color: T.textSecondary, marginTop: 3 }}>件</div>
                  </div>
                  <div style={{
                    background: card.badgeHex, color: "#fff",
                    fontSize: 9, fontWeight: 700, padding: "3px 7px", borderRadius: 3
                  }}>
                    {card.state}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div style={{
              background: T.ctaPrimary, color: "#fff",
              padding: "10px 32px", borderRadius: 6, fontSize: 13,
              fontWeight: 700, cursor: "pointer"
            }}>
              期限超過 12件 を確認する →
            </div>
          </div>
        </div>
      </Section>

      {/* ── Footer ───────────────────────────────────────── */}
      <div style={{
        borderTop: `1px solid ${T.stroke}`, paddingTop: 18,
        display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div style={{ fontSize: 10, color: T.textDisabled }}>
          MiniQ Ops Color System v0.2 — Le service de Koa
        </div>
        <div style={{ fontSize: 10, color: T.textDisabled }}>
          根拠: Pokornýレンズモデル / WCAG 2.2 / NIST / J-Stage / Miki Report（2025）
        </div>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<ColorSystem />);
