import { Activity, ClipboardList, ExternalLink } from "lucide-react";
import type { ProtocolStatus } from "../types/api";
import { StatusBadge } from "./StatusBadge";

type Props = {
  title: string;
  detail: ProtocolStatus;
  command?: string;
};

export function ProtocolHealthCard({ title, detail, command }: Props) {
  const status = String(detail.status ?? "unknown");
  const endpoint = endpointFor(detail);
  const lastUpdate = typeof detail.last_update === "string" ? new Date(detail.last_update).toLocaleTimeString() : "n/a";
  return (
    <section className="panel protocol-card">
      <div className="panel-title">
        <Activity size={16} />
        <h3>{title}</h3>
      </div>
      <StatusBadge value={status} />
      <dl className="protocol-details">
        <div><dt>Endpoint</dt><dd>{endpoint || "Not reported"}</dd></div>
        <div><dt>Last update</dt><dd>{lastUpdate}</dd></div>
        {detail.last_error && <div><dt>Last error</dt><dd>{detail.last_error}</dd></div>}
      </dl>
      {command && <p className="command"><ClipboardList size={13} /> <code>{command}</code></p>}
      {title === "REST API" && (
        <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
          OpenAPI <ExternalLink size={13} />
        </a>
      )}
    </section>
  );
}

function endpointFor(detail: ProtocolStatus): string {
  if (detail.endpoint) return String(detail.endpoint);
  if (detail.base_url) return String(detail.base_url);
  if (detail.topic_root) return String(detail.topic_root);
  if (detail.device_name && detail.udp_port) return `${detail.device_name} UDP ${detail.udp_port}`;
  if (detail.edge_node) return String(detail.edge_node);
  return "";
}
