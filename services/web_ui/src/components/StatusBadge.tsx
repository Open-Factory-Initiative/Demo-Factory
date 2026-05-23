import type { AlarmState, DriftStatus, Quality, Severity } from "../types/api";

type Props = {
  value: string | Quality | Severity | AlarmState | DriftStatus | boolean | number | null | undefined;
  label?: string;
};

export function StatusBadge({ value, label }: Props) {
  const display = label ?? readableStatus(value);
  const key = statusKey(value);
  return <span className={`status status-${key}`} title={`Status: ${display}`}>{display}</span>;
}

export function QualityBadge({ value }: { value: Quality }) {
  return <StatusBadge value={value} />;
}

export function SeverityBadge({ value }: { value: Severity }) {
  return <StatusBadge value={value} />;
}

function readableStatus(value: Props["value"]): string {
  if (value === null || value === undefined || value === "") return "Unknown";
  return String(value).replace(/_/g, " ");
}

function statusKey(value: Props["value"]): string {
  const key = readableStatus(value).toLowerCase().replace(/\s+/g, "-");
  if (["good", "healthy", "running", "publishing", "polling", "ok", "active", "connected", "online", "true"].includes(key)) return "good";
  if (["warning", "recovering", "stale", "acknowledged", "connecting", "reconnecting"].includes(key)) return "warning";
  if (["bad", "critical", "alarm", "warn", "failed", "error", "disconnected", "offline", "false"].includes(key)) return "bad";
  if (["disabled", "cleared", "inactive", "unknown"].includes(key)) return "disabled";
  return key;
}
