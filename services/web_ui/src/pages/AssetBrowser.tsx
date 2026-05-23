import { useMemo, useState } from "react";
import { AssetTree } from "../components/AssetTree";
import { EventTimeline } from "../components/EventTimeline";
import { TagTable } from "../components/TagTable";
import type { ProtocolMapping, Snapshot } from "../types/api";
import { EmptyState, MetricCard, PageHeader, SectionHeader } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function AssetBrowser({ snapshot, mappings }: { snapshot: Snapshot; mappings: ProtocolMapping[] }) {
  const [selected, setSelected] = useState(snapshot.assets[0]?.asset_id ?? "BR-101");
  const asset = useMemo(() => snapshot.assets.find((candidate) => candidate.asset_id === selected) ?? snapshot.assets[0], [snapshot.assets, selected]);
  const tags = asset.tags.map((tag) => snapshot.tags[tag]).filter(Boolean);
  const alarms = snapshot.alarms.filter((alarm) => alarm.asset_id === asset.asset_id);
  const drifts = snapshot.drifts.filter((drift) => drift.asset_id === asset.asset_id);
  return (
    <div className="page-stack">
      <PageHeader title="Assets" description="Factory hierarchy, asset metadata, live tags, and related operations context." />
      <div className="asset-layout">
        <AssetTree assets={snapshot.assets} selected={asset.asset_id} onSelect={setSelected} />
        <section className="page-stack">
        <div className="panel">
          <SectionHeader title={`${asset.asset_id} ${asset.name}`} description={asset.description} />
          <section className="metric-grid compact-metrics">
            <MetricCard title="Area" value={asset.area} />
            <MetricCard title="Equipment type" value={asset.equipment_type} />
            <MetricCard title="Related alarms" value={alarms.length} tone={alarms.length ? "danger" : "success"} />
            <MetricCard title="Drift scenarios" value={drifts.length} />
          </section>
        </div>
        <div className="panel">
          <SectionHeader title="Current Tags" actions={<StatusBadge value={`${tags.length} tags`} />} />
          <TagTable tags={tags} mappings={mappings} />
        </div>
        <div className="two-column">
          <div className="panel">
            <SectionHeader title="Related Drifts" />
            {drifts.length ? <div className="chip-row">{drifts.map((drift) => <span className="chip" key={drift.drift_id}>{drift.display_name}</span>)}</div> : <EmptyState title="No drift scenarios" message="This asset does not have a configured drift scenario." />}
          </div>
          <div className="panel">
            <SectionHeader title="Related Events" />
            <EventTimeline events={snapshot.recent_events.filter((event) => event.asset_id === asset.asset_id)} />
          </div>
        </div>
        </section>
      </div>
    </div>
  );
}
