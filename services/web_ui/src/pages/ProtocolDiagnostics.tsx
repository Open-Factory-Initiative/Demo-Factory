import { ProtocolHealthCard } from "../components/ProtocolHealthCard";
import type { ProtocolMapping, Snapshot } from "../types/api";

export function ProtocolDiagnostics({ snapshot, mappings }: { snapshot: Snapshot; mappings: ProtocolMapping[] }) {
  return (
    <div className="page-stack">
      <section className="protocol-grid">
        {Object.entries(snapshot.protocol_status).map(([key, detail]) => <ProtocolHealthCard key={key} title={key.replace(/_/g, " ")} detail={detail} />)}
      </section>
      <section className="panel">
        <h2>Protocol Mapping</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Tag</th><th>REST</th><th>WebSocket</th><th>OPC-UA</th><th>MQTT</th><th>BACnet</th></tr></thead>
            <tbody>{mappings.map((mapping) => (
              <tr key={mapping.tag_name}>
                <td className="mono">{mapping.tag_name}</td>
                <td>{mapping.rest_endpoint}</td>
                <td>{mapping.websocket_path_or_payload_key}</td>
                <td>{mapping.opcua_node_path}</td>
                <td>{mapping.mqtt_topic} / {mapping.mqtt_metric_name}</td>
                <td>{mapping.bacnet_object_name ?? "Not exposed"}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>Troubleshooting Notes</h2>
        <p>REST exposes OpenAPI at http://localhost:8000/docs. OPC-UA endpoint is opc.tcp://localhost:4840/freeopcua/server/ with namespace OpenFactoryDemoSite. MQTT publishes under spBv1.0/OpenFactory/#. BACnet uses UDP 47808 and Docker Desktop may not expose broadcast discovery like a native Linux host.</p>
      </section>
    </div>
  );
}
