import { useMemo, useState } from "react";
import { TagTable } from "../components/TagTable";
import type { ProtocolMapping, Snapshot, Quality } from "../types/api";

export function TagBrowser({ snapshot, mappings }: { snapshot: Snapshot; mappings: ProtocolMapping[] }) {
  const [search, setSearch] = useState("");
  const [asset, setAsset] = useState("all");
  const [quality, setQuality] = useState<Quality | "all">("all");
  const [protocol, setProtocol] = useState("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const mappingByTag = new Map(mappings.map((mapping) => [mapping.tag_name, mapping]));
  const tags = useMemo(() => Object.values(snapshot.tags).filter((tag) => {
    const mapping = mappingByTag.get(tag.tag_name);
    const matchesProtocol = protocol === "all" || Boolean(mapping?.[`exposed_in_${protocol}` as keyof ProtocolMapping]);
    return tag.tag_name.toLowerCase().includes(search.toLowerCase()) && (asset === "all" || tag.asset_id === asset) && (quality === "all" || tag.quality === quality) && matchesProtocol;
  }), [snapshot.tags, search, asset, quality, protocol, mappings]);
  const selected = selectedTag ? mappingByTag.get(selectedTag) : null;
  return (
    <div className="page-stack">
      <section className="panel filter-row">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tags" />
        <select value={asset} onChange={(event) => setAsset(event.target.value)}>
          <option value="all">All assets</option>
          {snapshot.assets.map((item) => <option key={item.asset_id}>{item.asset_id}</option>)}
        </select>
        <select value={quality} onChange={(event) => setQuality(event.target.value as Quality | "all")}>
          <option value="all">All quality</option>
          <option>Good</option><option>Warning</option><option>Bad</option><option>Stale</option>
        </select>
        <select value={protocol} onChange={(event) => setProtocol(event.target.value)}>
          <option value="all">All protocols</option>
          <option value="rest">REST</option><option value="websocket">WebSocket</option><option value="opcua">OPC-UA</option><option value="mqtt">MQTT</option><option value="bacnet">BACnet</option>
        </select>
      </section>
      <section className="panel" onClick={(event) => {
        const target = event.target as HTMLElement;
        const row = target.closest("tr");
        const first = row?.querySelector("td");
        if (first?.textContent) setSelectedTag(first.textContent);
      }}>
        <h2>Tags</h2>
        <TagTable tags={tags} mappings={mappings} />
      </section>
      {selected && (
        <section className="panel">
          <h2>Protocol Mapping: {selected.tag_name}</h2>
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
