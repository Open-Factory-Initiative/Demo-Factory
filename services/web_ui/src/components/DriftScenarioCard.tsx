import { PauseCircle, PlayCircle } from "lucide-react";
import type { DriftScenario } from "../types/api";
import { StatusBadge } from "./StatusBadge";

type Props = {
  drift: DriftScenario;
  onEnable: (id: string) => void;
  onDisable: (id: string) => void;
};

export function DriftScenarioCard({ drift, onEnable, onDisable }: Props) {
  return (
    <article className="panel drift-card">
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
        <div><dt>Severity</dt><dd>{drift.severity}</dd></div>
        <div><dt>Normal</dt><dd>{drift.normal_range}</dd></div>
        <div><dt>Warning</dt><dd>{drift.warning_range}</dd></div>
        <div><dt>Alarm</dt><dd>{drift.alarm_range}</dd></div>
        <div><dt>Protocols</dt><dd>{drift.protocol_exposure.join(", ")}</dd></div>
      </dl>
      <p className="mono small">{drift.affected_tags.join(", ")}</p>
      <button className={drift.enabled ? "button warning" : "button primary"} onClick={() => drift.enabled ? onDisable(drift.drift_id) : onEnable(drift.drift_id)}>
        {drift.enabled ? <PauseCircle size={16} /> : <PlayCircle size={16} />}
        {drift.enabled ? "Disable Drift" : "Enable Drift"}
      </button>
    </article>
  );
}
