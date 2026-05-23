import { useMemo, useState } from "react";
import { TrendChart } from "../components/TrendChart";
import type { ConnectionState, Snapshot } from "../types/api";
import { PageHeader, SectionHeader } from "../components/ui";

const defaults = ["BR101.TemperaturePV", "BR101.pHPV", "CR01.DifferentialPressure", "WFI201.Conductivity", "FL401.UnitsPerMinute"];

export function LiveTrends({ snapshot, history, paused, setPaused, clearHistory, stale, wsState }: { snapshot: Snapshot; history: Record<string, string | number | boolean | null>[]; paused: boolean; setPaused: (value: boolean) => void; clearHistory: () => void; stale: boolean; wsState: ConnectionState }) {
  const [selected, setSelected] = useState(defaults);
  const [windowSize, setWindowSize] = useState(60);
  const driftedTags = new Set(snapshot.drifts.filter((drift) => drift.enabled).flatMap((drift) => drift.affected_tags));
  const data = useMemo(() => history.slice(-windowSize), [history, windowSize]);
  return (
    <div className="page-stack">
      <PageHeader title="Live Trends" description="Rolling telemetry from the live WebSocket stream with REST polling fallback." />
      {stale && <div className="alert alert-warning">WebSocket is {wsState}; chart data may update at the slower REST polling interval.</div>}
      <section className="panel filter-row">
        <label><span>Time window</span><select onChange={(event) => setWindowSize(Number(event.target.value))} value={windowSize}>
          <option value={60}>1 minute</option>
          <option value={300}>5 minutes</option>
          <option value={900}>15 minutes</option>
        </select></label>
        <button className="button" onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</button>
        <button className="button" onClick={clearHistory}>Clear chart</button>
        <span className="muted">{selected.length} selected / {history.length} points buffered</span>
      </section>
      <section className="panel tag-picker">
        <SectionHeader title="Trend Tags" description="Drift-affected tags are marked for quick demo troubleshooting." />
        {Object.keys(snapshot.tags).map((tag) => (
          <label key={tag} className={selected.includes(tag) ? "selected" : ""}>
            <input type="checkbox" checked={selected.includes(tag)} onChange={() => setSelected((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])} />
            {tag}
            {driftedTags.has(tag) && <span className="drift-dot">drift</span>}
          </label>
        ))}
      </section>
      <section className="panel">
        <SectionHeader title="Chart" />
        <TrendChart data={data} tags={selected} />
      </section>
    </div>
  );
}
