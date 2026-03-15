export default function InteractionLog({ entries }) {
  return (
    <section className="interaction-log card">
      <div className="panel-heading">
        <h3>インタラクションログ</h3>
        <p>重要な操作はすべてここに記録し、後から見返せるようにします。</p>
      </div>
      <ul className="interaction-log__list">
        {entries.map((entry) => (
          <li key={entry.id} className="interaction-log__item">
            <span className="interaction-log__time">{entry.time}</span>
            <span className="interaction-log__message">{entry.message}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
