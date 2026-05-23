import type { ProtocolMapping, TagValue } from "../types/api";
import { StatusBadge } from "./StatusBadge";

type Props = {
  tags: TagValue[];
  mappings?: ProtocolMapping[];
  compact?: boolean;
};

export function TagTable({ tags, mappings = [], compact = false }: Props) {
  const mappingByTag = new Map(mappings.map((mapping) => [mapping.tag_name, mapping]));
  return (
    <div className="table-wrap">
      <table>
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
              <tr key={tag.tag_name}>
                <td className="mono">{tag.tag_name}</td>
                <td>{tag.asset_id}</td>
                <td>{String(tag.value)}</td>
                <td>{tag.unit}</td>
                <td><StatusBadge value={tag.quality} /></td>
                {!compact && <td>{protocols.join(", ")}</td>}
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
