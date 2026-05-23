import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, LoaderCircle, Radio, RefreshCw, Wifi, WifiOff } from "lucide-react";
import type { ConnectionState } from "../types/api";

type Tone = "neutral" | "success" | "warning" | "danger";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </div>
  );
}

export function SectionHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="section-header">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="section-actions">{actions}</div>}
    </div>
  );
}

export function MetricCard({
  title,
  value,
  detail,
  tone = "neutral"
}: {
  title: string;
  value: ReactNode;
  detail?: ReactNode;
  tone?: Tone;
}) {
  return (
    <section className={`metric metric-${tone}`}>
      <span>{title}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </section>
  );
}

export function LoadingState({ title = "Loading demo state", message = "Waiting for the local REST API..." }: { title?: string; message?: string }) {
  return (
    <div className="state state-loading" role="status">
      <LoaderCircle className="spin" size={22} />
      <strong>{title}</strong>
      <span>{message}</span>
    </div>
  );
}

export function ErrorState({ title = "Unable to load demo state", message, onRetry }: { title?: string; message: string; onRetry?: () => void }) {
  return (
    <div className="state state-error" role="alert">
      <AlertTriangle size={22} />
      <strong>{title}</strong>
      <span>{message}</span>
      {onRetry && <button className="button danger" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function EmptyState({ title, message }: { title: string; message?: string }) {
  return (
    <div className="state state-empty">
      <CheckCircle2 size={22} />
      <strong>{title}</strong>
      {message && <span>{message}</span>}
    </div>
  );
}

export function SafeActionButton({
  children,
  pending,
  disabled,
  variant = "default",
  onClick
}: {
  children: ReactNode;
  pending?: boolean;
  disabled?: boolean;
  variant?: "default" | "primary" | "warning" | "danger" | "ghost";
  onClick: () => void | Promise<void>;
}) {
  return (
    <button className={`button ${variant}`} disabled={disabled || pending} onClick={onClick}>
      {pending && <LoaderCircle className="spin" size={15} />}
      {children}
    </button>
  );
}

export function ConnectionStatusIndicator({
  apiOnline,
  wsState,
  stale,
  lastUpdatedLabel
}: {
  apiOnline: boolean;
  wsState: ConnectionState;
  stale: boolean;
  lastUpdatedLabel: string;
}) {
  const wsGood = wsState === "connected" && !stale;
  return (
    <div className="status-strip" aria-label="Connection status">
      <span className={apiOnline ? "indicator ok" : "indicator bad"} title="REST API status">
        <Radio size={14} />
        API {apiOnline ? "online" : "offline"}
      </span>
      <span className={wsGood ? "indicator ok" : stale ? "indicator warn" : "indicator bad"} title="WebSocket status">
        {wsGood ? <Wifi size={14} /> : <WifiOff size={14} />}
        WebSocket {stale ? "stale" : labelForConnection(wsState)}
      </span>
      <span className={stale ? "indicator warn" : "indicator neutral"} title="Last live update">
        <RefreshCw size={14} />
        Updated {lastUpdatedLabel}
      </span>
    </div>
  );
}

function labelForConnection(state: ConnectionState): string {
  if (state === "connected") return "live";
  if (state === "connecting") return "connecting";
  if (state === "reconnecting") return "reconnecting";
  if (state === "error") return "error";
  return "offline";
}
