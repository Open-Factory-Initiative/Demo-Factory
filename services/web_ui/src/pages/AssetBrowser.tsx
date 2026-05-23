import { useMemo, useState } from "react";
import { AssetTree } from "../components/AssetTree";
import { EventTimeline } from "../components/EventTimeline";
import { TagTable } from "../components/TagTable";
import type { ProtocolMapping, Snapshot } from "../types/api";

export function AssetBrowser({ snapshot, mappings }: { snapshot: Snapshot; mappings: ProtocolMapping[] }) {
  const [selected, setSelected] = useState(snapshot.assets[0]?.asset_id ?? "BR-101");
  const asset = useMemo(() => snapshot.assets.find((candidate) => candidate.asset_id === selected) ?? snapshot.assets[0], [snapshot.assets, selected]);
  const tags = asset.tags.map((tag) => snapshot.tags[tag]).filter(Boolean);
  const alarms = snapshot.alarms.filter((alarm) => alarm.asset_id === asset.asset_id);
  const drifts = snapshot.drifts.filter((drift) => drift.asset_id === asset.asset_id);
  return (
    <div className="asset-layout">
      <AssetTree assets={snapshot.assets} selected={asset.asset_id} onSelect={setSelected} />
      <section className="page-stack">
        <div className="panel">
          <h2>{asset.asset_id} {asset.name}</h2>
          <p>{asset.description}</p>
          <dl className="meta-grid">
            <div><dt>Area</dt><dd>{asset.area}</dd></div>
            <div><dt>Equipment type</dt><dd>{asset.equipment_type}</dd></div>
            <div><dt>Related alarms</dt><dd>{alarms.length}</dd></div>
            <div><dt>Related drift scenarios</dt><dd>{drifts.length}</dd></div>
          </dl>
        </div>
        <div className="panel"><h2>Current Tags</h2><TagTable tags={tags} mappings={mappings} /></div>
        <div className="panel"><h2>Related Events</h2><EventTimeline events={snapshot.recent_events.filter((event) => event.asset_id === asset.asset_id)} /></div>
      </section>
    </div>
  );
}
