import { Activity, ExternalLink } from "lucide-react";

type Props = {
  title: string;
  detail: Record<string, unknown>;
};

export function ProtocolHealthCard({ title, detail }: Props) {
  const status = String(detail.status ?? "unknown");
  const endpoint = String(detail.endpoint ?? detail.base_url ?? detail.topic_root ?? "");
  return (
    <section className="panel protocol-card">
      <div className="panel-title">
        <Activity size={16} />
        <h3>{title}</h3>
      </div>
      <span className={`status status-${status}`}>{status}</span>
      <p>{endpoint}</p>
      {title === "REST API" && (
        <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
          OpenAPI <ExternalLink size={13} />
        </a>
      )}
    </section>
  );
}
