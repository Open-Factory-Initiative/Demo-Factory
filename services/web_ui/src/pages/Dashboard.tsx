import type { DriftScenario, ProtocolMapping, Snapshot } from "../types/api";
import { DriftScenarioCard } from "../components/DriftScenarioCard";
import { EventTimeline } from "../components/EventTimeline";
import { ProtocolHealthCard } from "../components/ProtocolHealthCard";
import { TagTable } from "../components/TagTable";

type Props = {
  snapshot: Snapshot;
  mappings: ProtocolMapping[];
  onAction: (path: string) => void;
  onEnableDrift: (id: string) => void;
  onDisableDrift: (id: string) => void;
};

const keyTags = ["BR101.TemperaturePV", "BR101.pHPV", "BR101.DOPV", "WFI201.Conductivity", "CR01.DifferentialPressure", "FL401.UnitsPerMinute"];

export function Dashboard({ snapshot, mappings, onAction, onEnableDrift, onDisableDrift }: Props) {
  const drifts = snapshot.drifts.slice(0, 4);
  return (
    <div className="page-stack">
      <section className="metric-grid">
        <Metric title="Simulation" value={snapshot.site_status} />
        <Metric title="Batch" value={snapshot.current_batch.batch_id} />
        <Metric title="Recipe phase" value={snapshot.current_batch.recipe_phase} />
        <Metric title="Active alarms" value={snapshot.active_alarm_count} />
        <Metric title="Open deviations" value={snapshot.active_deviation_count} />
        <Metric title="Active drifts" value={snapshot.active_drift_count} />
      </section>
      <section className="action-row">
        <button className="button primary" onClick={() => onAction("/api/v1/simulation/drifts/enable-demo")}>Enable All Demo Drifts</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/drifts/disable-all")}>Disable All Drifts</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/drifts/reset-all")}>Reset All Drifts</button>
        <button className="button warning" onClick={() => onAction("/api/v1/simulation/excursion/environmental")}>Trigger Environmental Excursion</button>
        <button className="button warning" onClick={() => onAction("/api/v1/simulation/alarm/bioreactor")}>Trigger Bioreactor Alarm</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/reset")}>Reset Simulation</button>
      </section>
      <section className="protocol-grid">
        {Object.entries(snapshot.protocol_status).map(([key, detail]) => (
          <ProtocolHealthCard key={key} title={titleFor(key)} detail={detail} />
        ))}
      </section>
      <div className="two-column">
        <section className="panel">
          <h2>Key Live Values</h2>
          <TagTable tags={keyTags.map((tag) => snapshot.tags[tag]).filter(Boolean)} mappings={mappings} compact />
        </section>
        <section className="panel">
          <h2>Recent Events</h2>
          <EventTimeline events={snapshot.recent_events.slice(0, 8)} />
        </section>
      </div>
      <section className="card-grid">
        {drifts.map((drift: DriftScenario) => (
          <DriftScenarioCard key={drift.drift_id} drift={drift} onEnable={onEnableDrift} onDisable={onDisableDrift} />
        ))}
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string | number }) {
  return (
    <section className="metric">
      <span>{title}</span>
      <strong>{value}</strong>
    </section>
  );
}

function titleFor(key: string): string {
  return key.split("_").map((part) => part.toUpperCase() === "API" ? "API" : part[0].toUpperCase() + part.slice(1)).join(" ");
}
