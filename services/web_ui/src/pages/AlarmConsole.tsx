import { useMemo, useState } from "react";
import { AlarmTable } from "../components/AlarmTable";
import type { AlarmState, Severity, Snapshot } from "../types/api";

export function AlarmConsole({ snapshot, onAck }: { snapshot: Snapshot; onAck: (id: string) => void }) {
  const [asset, setAsset] = useState("all");
  const [severity, setSeverity] = useState<Severity | "all">("all");
  const [state, setState] = useState<AlarmState | "all">("all");
  const alarms = useMemo(() => snapshot.alarms.filter((alarm) => (asset === "all" || alarm.asset_id === asset) && (severity === "all" || alarm.severity === severity) && (state === "all" || alarm.state === state)), [snapshot.alarms, asset, severity, state]);
  return (
    <div className="page-stack">
      <section className="panel filter-row">
        <select value={asset} onChange={(event) => setAsset(event.target.value)}>
          <option value="all">All assets</option>
          {snapshot.assets.map((item) => <option key={item.asset_id}>{item.asset_id}</option>)}
        </select>
        <select value={severity} onChange={(event) => setSeverity(event.target.value as Severity | "all")}>
          <option value="all">All severities</option><option value="info">info</option><option value="warning">warning</option><option value="critical">critical</option>
        </select>
        <select value={state} onChange={(event) => setState(event.target.value as AlarmState | "all")}>
          <option value="all">All states</option><option value="active">Active</option><option value="acknowledged">Acknowledged</option><option value="cleared">Cleared</option>
        </select>
      </section>
      <section className="panel">
        <h2>Active and Historical Alarms</h2>
        <AlarmTable alarms={alarms} onAck={onAck} />
      </section>
    </div>
  );
}
