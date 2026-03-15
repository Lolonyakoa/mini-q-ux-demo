import { semanticRoles, T } from "../design/tokens";

const tones = {
  neutral: { bg: T.neutralTint, color: T.neutralBadge, border: T.neutralBadge },
  danger: { bg: T.dangerTint, color: T.dangerBadge, border: T.dangerBadge },
  warning: { bg: T.warningTint, color: T.warningBadge, border: T.warningBadge },
  progress: { bg: T.progressTint, color: T.progressBadge, border: T.progressBadge },
  complete: { bg: T.completeTint, color: T.completeBadge, border: T.completeBadge },
};

export default function Badge({ tone = "neutral", children, solid = false }) {
  const semanticTone = semanticRoles[tone] || tones[tone] || tones.neutral;
  const bg = solid ? semanticTone.badgeHex || tones[tone]?.border || T.neutralBadge : semanticTone.tintHex || tones[tone]?.bg;
  const color = solid ? "#FFFFFF" : semanticTone.badgeHex || tones[tone]?.color || T.neutralBadge;
  const border = semanticTone.badgeHex || tones[tone]?.border || T.neutralBadge;

  return (
    <span className="badge" style={{ background: bg, color, borderColor: border }}>
      {children}
    </span>
  );
}
