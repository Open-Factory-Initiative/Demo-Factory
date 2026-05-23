import { useMemo, useState } from "react";
import { TagTable } from "../components/TagTable";
import type { ProtocolMapping, Snapshot, Quality } from "../types/api";
import { PageHeader, SectionHeader } from "../components/ui";
import { StatusBadge } from "../components/StatusBadge";

export function TagBrowser({ snapshot, mappings }: { snapshot: Snapshot; mappings: ProtocolMapping[] }) {
  const [search, setSearch] = useState("");
  const [asset, setAsset] = useState("all");
  const [area, setArea] = useState("all");
  const [quality, setQuality] = useState<Quality | "all">("all");
  const [protocol, setProtocol] = useState("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const mappingByTag = new Map(mappings.map((mapping) => [mapping.tag_name, mapping]));
  const assetById = new Map(snapshot.assets.map((item) => [item.asset_id, item]));
  const areas = [...new Set(snapshot.assets.map((item) => item.area))];
  const tags = useMemo(() => Object.values(snapshot.tags).filter((tag) => {
    const mapping = mappingByTag.get(tag.tag_name);
    const tagAsset = assetById.get(tag.asset_id);
    const matchesProtocol = protocol === "all" || Boolean(mapping?.[`exposed_in_${protocol}` as keyof ProtocolMapping]);
    const matchesSearch = `${tag.tag_name} ${tag.description} ${tag.asset_id}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (asset === "all" || tag.asset_id === asset) && (area === "all" || tagAsset?.area === area) && (quality === "all" || tag.quality === quality) && matchesProtocol;
  }), [snapshot.tags, search, asset, area, quality, protocol, mappings]);
  const selected = selectedTag ? mappingByTag.get(selectedTag) : null;
  return (
    <div className="page-stack">
      <PageHeader title="Tags" description="Search live tag values and inspect protocol exposure for each simulated signal." />
      <section className="panel filter-row" aria-label="Tag filters">
        <label><span>Search</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tag, asset, or description" /></label>
        <label><span>Area</span><select value={area} onChange={(event) => setArea(event.target.value)}>
          <option value="all">All areas</option>
          {areas.map((item) => <option key={item}>{item}</option>)}
        </select></label>
        <label><span>Asset</span><select value={asset} onChange={(event) => setAsset(event.target.value)}>
          <option value="all">All assets</option>
          {snapshot.assets.map((item) => <option key={item.asset_id}>{item.asset_id}</option>)}
        </select></label>
        <label><span>Quality</span><select value={quality} onChange={(event) => setQuality(event.target.value as Quality | "all")}>
          <option value="all">All quality</option>
          <option>Good</option><option>Warning</option><option>Bad</option><option>Stale</option>
        </select></label>
        <label><span>Protocol</span><select value={protocol} onChange={(event) => setProtocol(event.target.value)}>
          <option value="all">All protocols</option>
          <option value="rest">REST</option><option value="websocket">WebSocket</option><option value="opcua">OPC-UA</option><option value="mqtt">MQTT Sparkplug</option><option value="bacnet">BACnet</option>
        </select></label>
      </section>
      <section className="panel">
        <SectionHeader title="Tag Inventory" description={`${tags.length} of ${Object.keys(snapshot.tags).length} tags shown`} />
        <TagTable tags={tags} mappings={mappings} selectedTag={selectedTag} onSelectTag={setSelectedTag} />
      </section>
      {selected && (
        <section className="panel">
          <SectionHeader title={`Protocol Mapping: ${selected.tag_name}`} actions={<StatusBadge value={snapshot.tags[selected.tag_name]?.quality ?? "unknown"} />} />
          <dl className="meta-grid">
            <div><dt>REST</dt><dd>{selected.rest_endpoint}</dd></div>
            <div><dt>WebSocket</dt><dd>{selected.websocket_path_or_payload_key}</dd></div>
            <div><dt>OPC-UA</dt><dd>{selected.opcua_node_path}</dd></div>
            <div><dt>MQTT</dt><dd>{selected.mqtt_topic} / {selected.mqtt_metric_name}</dd></div>
            <div><dt>BACnet</dt><dd>{selected.bacnet_object_name ?? "Not exposed"}</dd></div>
            <div><dt>BACnet instance</dt><dd>{selected.bacnet_instance ?? "n/a"}</dd></div>
          </dl>
        </section>
      )}
    </div>
  );
}
