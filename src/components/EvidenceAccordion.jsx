export default function EvidenceAccordion({ evidence }) {
  return (
    <section className="evidence card">
      <div className="panel-heading">
        <h3>証拠</h3>
        <p>研究要点、設計原則、改善内容、参照元を追えるように整理しています。</p>
      </div>

      <details className="accordion" open>
        <summary>研究要点</summary>
        <div className="accordion__body">
          <p>{evidence.researchSummary}</p>
        </div>
      </details>

      <details className="accordion">
        <summary>設計原則</summary>
        <div className="accordion__body">
          <ul className="list">
            {evidence.designPrinciples.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>

      <details className="accordion">
        <summary>OK例で改善している点</summary>
        <div className="accordion__body">
          <ul className="list">
            {evidence.okImprovements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </details>

      <details className="accordion">
        <summary>ソースリンクと抽出済み根拠</summary>
        <div className="accordion__body accordion__body--stack">
          <div>
            <h4>参照元</h4>
            <ul className="list">
              {evidence.sources.map((source) => (
                <li key={source.label}>
                  <a href={source.href}>{source.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="evidence-chips">
            {evidence.tokenEvidence.map((item) => (
              <section key={item.label} className="evidence-chip">
                <h4>{item.label}</h4>
                <ul className="list">
                  {item.items.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </details>
    </section>
  );
}
