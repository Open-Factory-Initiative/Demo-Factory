import { useMemo, useState } from "react";
import { ProtocolHealthCard } from "../components/ProtocolHealthCard";
import { StatusBadge } from "../components/StatusBadge";
import { PageHeader, SectionHeader } from "../components/ui";
import type { ConnectionState, ProtocolMapping, ProtocolStatus, Snapshot } from "../types/api";

export function ProtocolDiagnostics({ snapshot, mappings, stale, wsState }: { snapshot: Snapshot; mappings: ProtocolMapping[]; stale: boolean; wsState: ConnectionState }) {
  const [search, setSearch] = useState("");
  const entries = protocolEntries(snapshot.protocol_status, wsState, stale);
  const filteredMappings = useMemo(() => mappings.filter((mapping) => `${mapping.tag_name} ${mapping.asset_id} ${mapping.rest_endpoint} ${mapping.opcua_node_path} ${mapping.mqtt_metric_name} ${mapping.bacnet_object_name ?? ""}`.toLowerCase().includes(search.toLowerCase())), [mappings, search]);
  return (
    <div className="page-stack">
      <PageHeader title="Protocol Diagnostics" description="Troubleshoot REST, WebSocket, OPC-UA, MQTT Sparkplug, and BACnet demo exposure from one screen." />
      <section className="protocol-grid">
        {entries.map((entry) => <ProtocolHealthCard key={entry.title} title={entry.title} detail={entry.detail} command={entry.command} />)}
      </section>
      <section className="alert alert-warning">
        BACnet note: Docker Desktop on macOS and Windows may not expose BACnet broadcast discovery like a native Linux host. Use the repo test command for the demo path.
      </section>
      <section className="panel">
        <SectionHeader title="Protocol Mapping" description={`${filteredMappings.length} mapped tags shown`} actions={<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search mappings" aria-label="Search protocol mappings" />} />
        <div className="table-wrap">
          <table className="data-table protocol-map-table">
            <thead><tr><th>Tag</th><th>Asset</th><th>REST</th><th>WebSocket</th><th>OPC-UA</th><th>MQTT Sparkplug</th><th>BACnet</th></tr></thead>
            <tbody>{filteredMappings.map((mapping) => (
              <tr key={mapping.tag_name}>
                <td className="mono">{mapping.tag_name}</td>
                <td>{mapping.asset_id}</td>
                <td>{mapping.rest_endpoint}</td>
                <td>{mapping.websocket_path_or_payload_key}</td>
                <td>{mapping.opcua_node_path}</td>
                <td>{mapping.mqtt_topic} / {mapping.mqtt_metric_name}</td>
                <td>{mapping.bacnet_object_name ? <><StatusBadge value="enabled" /> {mapping.bacnet_object_name}</> : <StatusBadge value="disabled" label="Not exposed" />}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <SectionHeader title="Troubleshooting Commands" />
        <div className="command-grid">
          <code>curl http://localhost:8000/health</code>
          <code>curl http://localhost:8000/api/v1/simulation/status</code>
          <code>make opcua-test</code>
          <code>make mqtt-test</code>
          <code>make bacnet-test</code>
        </div>
      </section>
    </div>
  );
}

function protocolEntries(status: Record<string, ProtocolStatus>, wsState: ConnectionState, stale: boolean) {
  return [
    { title: "REST API", detail: status.rest_api ?? { status: "unknown", base_url: "http://localhost:8000" }, command: "curl http://localhost:8000/health" },
    { title: "WebSocket", detail: { status: stale ? "stale" : wsState === "connected" ? "connected" : wsState, endpoint: "ws://localhost:8000/ws/live", last_update: new Date().toISOString() }, command: "Browser devtools WS /ws/live" },
    { title: "OPC-UA", detail: status.opcua_server ?? { status: "unknown", endpoint: "opc.tcp://localhost:4840/freeopcua/server/" }, command: "make opcua-test" },
    { title: "MQTT Broker", detail: status.mqtt_broker ?? { status: "unknown", endpoint: "localhost:1883" }, command: "make mqtt-test" },
    { title: "Sparkplug Edge Node", detail: status.sparkplug_edge_node ?? { status: "unknown", topic_root: "spBv1.0/OpenFactory/#" }, command: "docker compose logs sparkplug-edge-node" },
    { title: "BACnet Server", detail: status.bacnet_server ?? { status: "unknown", endpoint: "UDP 47808" }, command: "make bacnet-test" }
  ];
}
