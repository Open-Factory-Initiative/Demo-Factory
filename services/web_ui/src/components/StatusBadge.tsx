import type { Quality, Severity } from "../types/api";

type Props = {
  value: string | Quality | Severity;
};

export function StatusBadge({ value }: Props) {
  const key = String(value).toLowerCase();
  return <span className={`status status-${key}`}>{value}</span>;
}
