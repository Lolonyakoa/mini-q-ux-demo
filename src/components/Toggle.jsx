export default function Toggle({ label, checked, onChange, hint }) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? "toggle--checked" : ""}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      title={hint}
    >
      <span className="toggle__label">{label}</span>
      <span className="toggle__track" aria-hidden="true">
        <span className="toggle__thumb" />
      </span>
    </button>
  );
}
