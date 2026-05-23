import { useMemo, useState } from "react";
import { TrendChart } from "../components/TrendChart";
import type { Snapshot } from "../types/api";

const defaults = ["BR101.TemperaturePV", "BR101.pHPV", "CR01.DifferentialPressure", "WFI201.Conductivity", "FL401.UnitsPerMinute"];

export function LiveTrends({ snapshot, history, paused, setPaused, clearHistory }: { snapshot: Snapshot; history: Record<string, string | number | boolean | null>[]; paused: boolean; setPaused: (value: boolean) => void; clearHistory: () => void }) {
  const [selected, setSelected] = useState(defaults);
  const [windowSize, setWindowSize] = useState(60);
  const driftedTags = new Set(snapshot.drifts.filter((drift) => drift.enabled).flatMap((drift) => drift.affected_tags));
  const data = useMemo(() => history.slice(-windowSize), [history, windowSize]);
  return (
    <div className="page-stack">
      <section className="panel filter-row">
        <select onChange={(event) => setWindowSize(Number(event.target.value))} value={windowSize}>
          <option value={60}>1 minute</option>
          <option value={300}>5 minutes</option>
          <option value={900}>15 minutes</option>
        </select>
        <button className="button" onClick={() => setPaused(!paused)}>{paused ? "Resume" : "Pause"}</button>
        <button className="button" onClick={clearHistory}>Clear chart</button>
      </section>
      <section className="panel tag-picker">
        {Object.keys(snapshot.tags).map((tag) => (
          <label key={tag} className={selected.includes(tag) ? "selected" : ""}>
            <input type="checkbox" checked={selected.includes(tag)} onChange={() => setSelected((current) => current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag])} />
            {tag}
            {driftedTags.has(tag) && <span className="drift-dot">drift</span>}
          </label>
        ))}
      </section>
      <section className="panel">
        <h2>Live Trends</h2>
        <TrendChart data={data} tags={selected} />
      </section>
    </div>
  );
}
