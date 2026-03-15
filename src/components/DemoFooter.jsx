import EvidenceAccordion from "./EvidenceAccordion";
import MetricsPanel from "./MetricsPanel";
import InteractionLog from "./InteractionLog";

export default function DemoFooter({
  evidence,
  metrics,
  metricLabels,
  extraMetrics = [],
  note,
  showMetrics,
  entries,
}) {
  return (
    <div className="screen-footer">
      <EvidenceAccordion evidence={evidence} />
      <div className="screen-footer__side">
        {showMetrics ? (
          <MetricsPanel metrics={metrics} labels={metricLabels} extraMetrics={extraMetrics} note={note} />
        ) : null}
        <InteractionLog entries={entries} />
      </div>
    </div>
  );
}
