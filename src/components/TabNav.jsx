export default function TabNav({ routes, activeTab, onChange, labels }) {
  return (
    <nav className="tab-nav card" aria-label="デモタブ">
      <div className="tab-nav__list" role="tablist" aria-orientation="horizontal">
        {routes.map((route) => (
          <button
            key={route.id}
            type="button"
            role="tab"
            className={`tab-nav__button ${activeTab === route.id ? "is-active" : ""}`}
            aria-selected={activeTab === route.id}
            onClick={() => onChange(route.id)}
          >
            {labels[route.id] || route.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
