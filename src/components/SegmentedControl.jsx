export default function SegmentedControl({ label, options, value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      <span className="segmented__label">{label}</span>
      <div className="segmented__options">
        {options.map((option) => {
          const optionValue = option.value ?? option;
          const optionLabel = option.label ?? option;

          return (
            <button
              key={optionValue}
              type="button"
              className={`segmented__button ${value === optionValue ? "is-active" : ""}`}
              onClick={() => onChange(optionValue)}
              aria-pressed={value === optionValue}
            >
              {optionLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
