import { DriftScenarioCard } from "../components/DriftScenarioCard";
import { EventTimeline } from "../components/EventTimeline";
import type { Snapshot } from "../types/api";

export function SimulationControls({ snapshot, onAction, onEnableDrift, onDisableDrift }: { snapshot: Snapshot; onAction: (path: string) => void; onEnableDrift: (id: string) => void; onDisableDrift: (id: string) => void }) {
  return (
    <div className="page-stack">
      <section className="metric-grid">
        <Metric title="Active drifts" value={snapshot.active_drift_count} />
        <Metric title="Active alarms" value={snapshot.active_alarm_count} />
        <Metric title="Open deviations" value={snapshot.active_deviation_count} />
      </section>
      <section className="action-row">
        <button className="button primary" onClick={() => onAction("/api/v1/simulation/drifts/enable-demo")}>Enable All Demo Drifts</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/drifts/disable-all")}>Disable All Drifts</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/drifts/reset-all")}>Reset All Drifts</button>
        <button className="button warning" onClick={() => onAction("/api/v1/simulation/excursion/environmental")}>Trigger Environmental Excursion</button>
        <button className="button warning" onClick={() => onAction("/api/v1/simulation/alarm/bioreactor")}>Trigger Bioreactor Alarm</button>
        <button className="button" onClick={() => onAction("/api/v1/simulation/reset")}>Reset Simulation</button>
      </section>
      <section className="card-grid">
        {snapshot.drifts.map((drift) => <DriftScenarioCard key={drift.drift_id} drift={drift} onEnable={onEnableDrift} onDisable={onDisableDrift} />)}
      </section>
      <section className="panel">
        <h2>Recent Simulation Events</h2>
        <EventTimeline events={snapshot.recent_events.filter((event) => ["simulation", "drift", "quality", "alarm"].includes(event.event_type)).slice(0, 12)} />
      </section>
    </div>
  );
}

function Metric({ title, value }: { title: string; value: string | number }) {
  return <section className="metric"><span>{title}</span><strong>{value}</strong></section>;
}
