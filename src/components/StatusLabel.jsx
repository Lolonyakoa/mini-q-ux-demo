import { semanticRoles } from "../design/tokens";
import { getStatusAssistiveText } from "../utils/accessibility";

const icons = {
  danger: "!",
  warning: "!",
  progress: ">",
  complete: "+",
  neutral: "=",
};

export default function StatusLabel({ tone = "neutral", label }) {
  const role = semanticRoles[tone] || semanticRoles.neutral;

  return (
    <span
      className="status-label"
      aria-label={getStatusAssistiveText(label || role.state, tone)}
      style={{
        background: role.tintHex,
        color: role.badgeHex,
        borderColor: role.badgeHex,
      }}
    >
      <span className="status-label__icon" aria-hidden="true">
        {icons[tone] || icons.neutral}
      </span>
      <span>{label || role.state}</span>
    </span>
  );
}
