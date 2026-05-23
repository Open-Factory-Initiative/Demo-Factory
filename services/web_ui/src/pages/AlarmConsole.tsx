import { useMemo, useState } from "react";
import { AlarmTable } from "../components/AlarmTable";
import type { AlarmState, Severity, Snapshot } from "../types/api";
import { MetricCard, PageHeader, SectionHeader } from "../components/ui";

export function AlarmConsole({ snapshot, pendingAction, onAck }: { snapshot: Snapshot; pendingAction: string | null; onAck: (id: string) => void }) {
  const [asset, setAsset] = useState("all");
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const [state, setState] = useState<AlarmState | "all">("all");
  const alarms = useMemo(() => snapshot.alarms.filter((alarm) => (asset === "all" || alarm.asset_id === asset) && (severity === "all" || alarm.severity === severity) && (state === "all" || alarm.state === state)), [snapshot.alarms, asset, severity, state]);
  const active = snapshot.alarms.filter((alarm) => alarm.state === "active").length;
  const acknowledged = snapshot.alarms.filter((alarm) => alarm.state === "acknowledged").length;
  return (
    <div className="page-stack">
      <PageHeader title="Alarm Console" description="Filter, inspect, and acknowledge simulated alarm records." />
      <section className="metric-grid compact-metrics">
        <MetricCard title="Active" value={active} tone={active ? "danger" : "success"} />
        <MetricCard title="Acknowledged" value={acknowledged} tone={acknowledged ? "warning" : "neutral"} />
        <MetricCard title="Total records" value={snapshot.alarms.length} />
      </section>
      <section className="panel filter-row">
        <label><span>Asset</span><select value={asset} onChange={(event) => setAsset(event.target.value)}>
          <option value="all">All assets</option>
          {snapshot.assets.map((item) => <option key={item.asset_id}>{item.asset_id}</option>)}
        </select></label>
        <label><span>Severity</span><select value={severity} onChange={(event) => setSeverity(event.target.value as Severity | "all")}>
          <option value="all">All severities</option><option value="info">info</option><option value="warning">warning</option><option value="critical">critical</option>
        </select></label>
        <label><span>State</span><select value={state} onChange={(event) => setState(event.target.value as AlarmState | "all")}>
          <option value="all">All states</option><option value="active">Active</option><option value="acknowledged">Acknowledged</option><option value="cleared">Cleared</option>
        </select></label>
      </section>
      <section className="panel">
        <SectionHeader title="Active and Historical Alarms" description={`${alarms.length} records shown`} />
        <AlarmTable alarms={alarms} pendingAction={pendingAction} onAck={onAck} />
      </section>
    </div>
  );
}
