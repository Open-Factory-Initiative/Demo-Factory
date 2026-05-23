import { PauseCircle, PlayCircle } from "lucide-react";
import type { DriftScenario } from "../types/api";
import { StatusBadge } from "./StatusBadge";
import { SafeActionButton } from "./ui";

type Props = {
  drift: DriftScenario;
  pending?: boolean;
  onEnable: (id: string) => void;
  onDisable: (id: string) => void;
};

export function DriftScenarioCard({ drift, pending, onEnable, onDisable }: Props) {
  const active = drift.enabled || ["active", "warning", "alarm", "recovering"].includes(drift.current_status);
  return (
    <article className={`panel drift-card drift-${drift.current_status} ${active ? "drift-emphasis" : ""}`}>
      <div className="row between">
        <div>
          <h3>{drift.display_name}</h3>
          <p>{drift.description}</p>
        </div>
        <StatusBadge value={drift.current_status} />
      </div>
      <dl className="meta-grid">
        <div><dt>Asset</dt><dd>{drift.asset_id}</dd></div>
        <div><dt>Current</dt><dd>{drift.current_value ?? "n/a"}</dd></div>
        <div><dt>Target</dt><dd>{drift.target_value}</dd></div>
        <div><dt>Severity</dt><dd><StatusBadge value={drift.severity} /></dd></div>
        <div><dt>Enabled</dt><dd><StatusBadge value={drift.enabled ? "enabled" : "disabled"} /></dd></div>
        <div><dt>Normal</dt><dd>{drift.normal_range}</dd></div>
        <div><dt>Warning</dt><dd>{drift.warning_range}</dd></div>
        <div><dt>Alarm</dt><dd>{drift.alarm_range}</dd></div>
        <div><dt>Started</dt><dd>{formatTime(drift.started_at)}</dd></div>
        <div><dt>Stopped</dt><dd>{formatTime(drift.stopped_at)}</dd></div>
        <div><dt>Protocols</dt><dd>{drift.protocol_exposure.join(", ")}</dd></div>
      </dl>
      <div className="tag-list" aria-label="Affected tags">
        {drift.affected_tags.map((tag) => <span key={tag} className="chip mono">{tag}</span>)}
      </div>
      <SafeActionButton variant={drift.enabled ? "warning" : "primary"} pending={pending} onClick={() => drift.enabled ? onDisable(drift.drift_id) : onEnable(drift.drift_id)}>
        {drift.enabled ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
        {drift.enabled ? "Disable Drift" : "Enable Drift"}
      </SafeActionButton>
    </article>
  );
}

function formatTime(value?: string): string {
  return value ? new Date(value).toLocaleString() : "n/a";
}
