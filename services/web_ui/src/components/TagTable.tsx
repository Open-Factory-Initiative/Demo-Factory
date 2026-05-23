import type { ProtocolMapping, TagValue } from "../types/api";
import { QualityBadge } from "./StatusBadge";
import { EmptyState } from "./ui";

type Props = {
  tags: TagValue[];
  mappings?: ProtocolMapping[];
  compact?: boolean;
  selectedTag?: string | null;
  onSelectTag?: (tagName: string) => void;
};

export function TagTable({ tags, mappings = [], compact = false, selectedTag, onSelectTag }: Props) {
  const mappingByTag = new Map(mappings.map((mapping) => [mapping.tag_name, mapping]));
  if (!tags.length) {
    return <EmptyState title="No tags match the current filters" message="Clear a filter or wait for the simulation snapshot to refresh." />;
  }
  return (
    <div className="table-wrap">
      <table className={compact ? "data-table compact-table" : "data-table"}>
        <thead>
          <tr>
            <th>Tag name</th>
            <th>Asset</th>
            <th>Value</th>
            <th>Unit</th>
            <th>Quality</th>
            {!compact && <th>Protocols</th>}
            <th>Last updated</th>
            {!compact && <th>Description</th>}
          </tr>
        </thead>
        <tbody>
          {tags.map((tag) => {
            const mapping = mappingByTag.get(tag.tag_name);
            const protocols = [
              mapping?.exposed_in_rest && "REST",
              mapping?.exposed_in_websocket && "WebSocket",
              mapping?.exposed_in_opcua && "OPC-UA",
              mapping?.exposed_in_mqtt && "MQTT",
              mapping?.exposed_in_bacnet && "BACnet"
            ].filter(Boolean);
            return (
              <tr key={tag.tag_name} className={selectedTag === tag.tag_name ? "selected-row" : ""}>
                <td className="mono">
                  {onSelectTag ? <button className="table-link" onClick={() => onSelectTag(tag.tag_name)}>{tag.tag_name}</button> : tag.tag_name}
                </td>
                <td>{tag.asset_id}</td>
                <td className="value-cell">{String(tag.value)}</td>
                <td>{tag.unit}</td>
                <td><QualityBadge value={tag.quality} /></td>
                {!compact && <td><ProtocolChips protocols={protocols as string[]} /></td>}
                <td>{new Date(tag.timestamp).toLocaleTimeString()}</td>
                {!compact && <td>{tag.description}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ProtocolChips({ protocols }: { protocols: string[] }) {
  if (!protocols.length) return <span className="muted">None</span>;
  return <div className="chip-row">{protocols.map((protocol) => <span key={protocol} className="chip">{protocol}</span>)}</div>;
}
