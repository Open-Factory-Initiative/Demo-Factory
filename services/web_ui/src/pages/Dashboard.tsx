import type { DriftScenario, ProtocolMapping, Snapshot } from "../types/api";
import { DriftScenarioCard } from "../components/DriftScenarioCard";
import { EventTimeline } from "../components/EventTimeline";
import { ProtocolHealthCard } from "../components/ProtocolHealthCard";
import { TagTable } from "../components/TagTable";
import { EmptyState, MetricCard, PageHeader, SafeActionButton, SectionHeader } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

type Props = {
  snapshot: Snapshot;
  mappings: ProtocolMapping[];
  pendingAction: string | null;
  onAction: (path: string, key?: string) => void;
  onEnableDrift: (id: string) => void;
  onDisableDrift: (id: string) => void;
};

const keyTags = ["BR101.TemperaturePV", "BR101.pHPV", "BR101.DOPV", "WFI201.Conductivity", "CR01.DifferentialPressure", "FL401.UnitsPerMinute"];

export function Dashboard({ snapshot, mappings, pendingAction, onAction, onEnableDrift, onDisableDrift }: Props) {
  const drifts = snapshot.drifts.slice(0, 4);
  const unhealthyProtocols = Object.values(snapshot.protocol_status).filter((detail) => !["healthy", "polling", "publishing"].includes(String(detail.status ?? "").toLowerCase())).length;
  return (
    <div className="page-stack">
      <PageHeader title="Dashboard" description="Fast operator overview for the live local factory simulation." />
      <section className="metric-grid">
        <MetricCard title="Simulation" value={<StatusBadge value={snapshot.site_status} />} detail="Authoritative REST state" tone="success" />
        <MetricCard title="Current batch" value={snapshot.current_batch.batch_id} detail={snapshot.current_batch.recipe_phase} />
        <MetricCard title="Active alarms" value={snapshot.active_alarm_count} tone={snapshot.active_alarm_count ? "danger" : "success"} />
        <MetricCard title="Active drifts" value={snapshot.active_drift_count} tone={snapshot.active_drift_count ? "warning" : "neutral"} />
        <MetricCard title="Open deviations" value={snapshot.active_deviation_count} tone={snapshot.active_deviation_count ? "warning" : "success"} />
        <MetricCard title="Protocol health" value={unhealthyProtocols ? `${unhealthyProtocols} issues` : "Healthy"} tone={unhealthyProtocols ? "warning" : "success"} />
      </section>
      <section className="action-row">
        <SafeActionButton variant="primary" pending={pendingAction === "enable-demo"} onClick={() => onAction("/api/v1/simulation/drifts/enable-demo", "enable-demo")}>Enable Demo Drifts</SafeActionButton>
        <SafeActionButton pending={pendingAction === "disable-all"} onClick={() => onAction("/api/v1/simulation/drifts/disable-all", "disable-all")}>Disable All Drifts</SafeActionButton>
        <SafeActionButton pending={pendingAction === "reset-drifts"} onClick={() => onAction("/api/v1/simulation/drifts/reset-all", "reset-drifts")}>Reset All Drifts</SafeActionButton>
        <SafeActionButton variant="warning" pending={pendingAction === "environmental"} onClick={() => onAction("/api/v1/simulation/excursion/environmental", "environmental")}>Trigger Environmental Excursion</SafeActionButton>
        <SafeActionButton variant="warning" pending={pendingAction === "bioreactor"} onClick={() => onAction("/api/v1/simulation/alarm/bioreactor", "bioreactor")}>Trigger Bioreactor Alarm</SafeActionButton>
        <SafeActionButton pending={pendingAction === "reset-simulation"} onClick={() => onAction("/api/v1/simulation/reset", "reset-simulation")}>Reset Simulation</SafeActionButton>
      </section>
      <section className="process-grid">
        {keyTags.map((tagName) => {
          const tag = snapshot.tags[tagName];
          return tag ? <KeyValueCard key={tagName} tagName={tagName} value={tag.value} unit={tag.unit} quality={tag.quality} /> : null;
        })}
      </section>
      <section className="protocol-grid">
        {Object.entries(snapshot.protocol_status).map(([key, detail]) => (
          <ProtocolHealthCard key={key} title={titleFor(key)} detail={detail} />
        ))}
      </section>
      <div className="two-column">
        <section className="panel">
          <SectionHeader title="Key Live Values" description="The same values exposed over REST, WebSocket, OPC-UA, MQTT, and BACnet where mapped." />
          <TagTable tags={keyTags.map((tag) => snapshot.tags[tag]).filter(Boolean)} mappings={mappings} compact />
        </section>
        <section className="panel">
          <SectionHeader title="Recent Events" />
          {snapshot.recent_events.length ? <EventTimeline events={snapshot.recent_events.slice(0, 8)} /> : <EmptyState title="No events yet" message="Simulation and drift events will appear here." />}
        </section>
      </div>
      <section className="card-grid">
        {drifts.map((drift: DriftScenario) => (
          <DriftScenarioCard key={drift.drift_id} drift={drift} pending={pendingAction === `drift:${drift.drift_id}`} onEnable={onEnableDrift} onDisable={onDisableDrift} />
        ))}
      </section>
    </div>
  );
}

function KeyValueCard({ tagName, value, unit, quality }: { tagName: string; value: string | number | boolean | null; unit: string; quality: string }) {
  return (
    <section className="value-card">
      <span className="mono">{tagName}</span>
      <strong>{String(value)}</strong>
      <div className="row">
        <small>{unit}</small>
        <StatusBadge value={quality} />
      </div>
    </section>
  );
}

function titleFor(key: string): string {
  const labels: Record<string, string> = {
    rest_api: "REST API",
    opcua_server: "OPC-UA",
    mqtt_broker: "MQTT Broker",
    sparkplug_edge_node: "Sparkplug Edge Node",
    bacnet_server: "BACnet Server"
  };
  return labels[key] ?? key.split("_").map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}
