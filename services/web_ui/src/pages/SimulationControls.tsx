import { DriftScenarioCard } from "../components/DriftScenarioCard";
import { EventTimeline } from "../components/EventTimeline";
import type { Snapshot } from "../types/api";
import { MetricCard, PageHeader, SafeActionButton, SectionHeader } from "../components/ui";

export function SimulationControls({ snapshot, pendingAction, onAction, onEnableDrift, onDisableDrift }: { snapshot: Snapshot; pendingAction: string | null; onAction: (path: string, key?: string) => void; onEnableDrift: (id: string) => void; onDisableDrift: (id: string) => void }) {
  const warningDrifts = snapshot.drifts.filter((drift) => drift.current_status === "warning").length;
  const alarmDrifts = snapshot.drifts.filter((drift) => drift.current_status === "alarm").length;
  const recoveringDrifts = snapshot.drifts.filter((drift) => drift.current_status === "recovering").length;
  return (
    <div className="page-stack">
      <PageHeader title="Simulation Controls" description="Enable drift scenarios, trigger excursions, and reset the local demo state." />
      <section className="metric-grid">
        <MetricCard title="Active drifts" value={snapshot.active_drift_count} tone={snapshot.active_drift_count ? "warning" : "neutral"} />
        <MetricCard title="Warning drifts" value={warningDrifts} tone={warningDrifts ? "warning" : "success"} />
        <MetricCard title="Alarm drifts" value={alarmDrifts} tone={alarmDrifts ? "danger" : "success"} />
        <MetricCard title="Recovering drifts" value={recoveringDrifts} tone={recoveringDrifts ? "warning" : "neutral"} />
        <MetricCard title="Active alarms" value={snapshot.active_alarm_count} tone={snapshot.active_alarm_count ? "danger" : "success"} />
        <MetricCard title="Open deviations" value={snapshot.active_deviation_count} tone={snapshot.active_deviation_count ? "warning" : "success"} />
      </section>
      <section className="action-row">
        <SafeActionButton variant="primary" pending={pendingAction === "enable-demo"} onClick={() => onAction("/api/v1/simulation/drifts/enable-demo", "enable-demo")}>Enable Demo Drifts</SafeActionButton>
        <SafeActionButton pending={pendingAction === "disable-all"} onClick={() => onAction("/api/v1/simulation/drifts/disable-all", "disable-all")}>Disable All Drifts</SafeActionButton>
        <SafeActionButton pending={pendingAction === "reset-drifts"} onClick={() => onAction("/api/v1/simulation/drifts/reset-all", "reset-drifts")}>Reset All Drifts</SafeActionButton>
        <SafeActionButton variant="warning" pending={pendingAction === "environmental"} onClick={() => onAction("/api/v1/simulation/excursion/environmental", "environmental")}>Trigger Environmental Excursion</SafeActionButton>
        <SafeActionButton variant="warning" pending={pendingAction === "bioreactor"} onClick={() => onAction("/api/v1/simulation/alarm/bioreactor", "bioreactor")}>Trigger Bioreactor Alarm</SafeActionButton>
        <SafeActionButton pending={pendingAction === "reset-simulation"} onClick={() => onAction("/api/v1/simulation/reset", "reset-simulation")}>Reset Simulation</SafeActionButton>
      </section>
      <section className="drift-grid">
        {snapshot.drifts.map((drift) => <DriftScenarioCard key={drift.drift_id} drift={drift} pending={pendingAction === `drift:${drift.drift_id}`} onEnable={onEnableDrift} onDisable={onDisableDrift} />)}
      </section>
      <section className="panel">
        <SectionHeader title="Recent Simulation Events" />
        <EventTimeline events={snapshot.recent_events.filter((event) => ["simulation", "drift", "quality", "alarm"].includes(event.event_type)).slice(0, 12)} />
      </section>
    </div>
  );
}
