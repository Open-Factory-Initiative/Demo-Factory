import { useMemo, useState } from "react";
import { EventTimeline } from "../components/EventTimeline";
import type { Severity, Snapshot } from "../types/api";
import { PageHeader, SectionHeader } from "../components/ui";
import { SeverityBadge } from "../components/StatusBadge";

export function Events({ snapshot }: { snapshot: Snapshot }) {
  const [view, setView] = useState<"timeline" | "table">("timeline");
  const [type, setType] = useState("all");
  const [asset, setAsset] = useState("all");
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const events = useMemo(() => snapshot.recent_events.filter((event) => (type === "all" || event.event_type === type) && (asset === "all" || event.asset_id === asset) && (severity === "all" || event.severity === severity)), [snapshot.recent_events, type, asset, severity]);
  const types = [...new Set(snapshot.recent_events.map((event) => event.event_type))];
  return (
    <div className="page-stack">
      <PageHeader title="Events" description="Recent simulation, drift, alarm, quality, and batch events from the authoritative REST state." />
      <section className="panel filter-row">
        <label><span>View</span><select value={view} onChange={(event) => setView(event.target.value as "timeline" | "table")}><option>timeline</option><option>table</option></select></label>
        <label><span>Type</span><select value={type} onChange={(event) => setType(event.target.value)}><option value="all">All types</option>{types.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label><span>Asset</span><select value={asset} onChange={(event) => setAsset(event.target.value)}><option value="all">All assets</option>{snapshot.assets.map((item) => <option key={item.asset_id}>{item.asset_id}</option>)}</select></label>
        <label><span>Severity</span><select value={severity} onChange={(event) => setSeverity(event.target.value as Severity | "all")}><option value="all">All severity</option><option value="info">info</option><option value="warning">warning</option><option value="critical">critical</option></select></label>
      </section>
      <section className="panel">
        <SectionHeader title="Event Stream" description={`${events.length} events shown`} />
        {view === "timeline" ? <EventTimeline events={events} /> : (
          <div className="table-wrap"><table className="data-table"><thead><tr><th>Time</th><th>Type</th><th>Asset</th><th>Severity</th><th>Message</th></tr></thead><tbody>{events.map((event) => <tr key={event.event_id}><td>{new Date(event.timestamp).toLocaleString()}</td><td>{event.event_type}</td><td>{event.asset_id ?? "Site"}</td><td><SeverityBadge value={event.severity} /></td><td>{event.message}</td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
