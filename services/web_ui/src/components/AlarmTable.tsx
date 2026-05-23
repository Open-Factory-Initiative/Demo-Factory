import type { Alarm } from "../types/api";
import { SeverityBadge, StatusBadge } from "./StatusBadge";
import { EmptyState, SafeActionButton } from "./ui";

type Props = {
  alarms: Alarm[];
  pendingAction: string | null;
  onAck: (alarmId: string) => void;
};

export function AlarmTable({ alarms, pendingAction, onAck }: Props) {
  if (!alarms.length) {
    return <EmptyState title="No active alarms" message="Alarm and historical records will appear here when drift or excursion scenarios create them." />;
  }
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Alarm ID</th>
            <th>Asset</th>
            <th>Tag</th>
            <th>Severity</th>
            <th>State</th>
            <th>Message</th>
            <th>Created</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {alarms.map((alarm) => (
            <tr key={alarm.alarm_id}>
              <td className="mono">{alarm.alarm_id}</td>
              <td>{alarm.asset_id}</td>
              <td className="mono">{alarm.tag_name}</td>
              <td><SeverityBadge value={alarm.severity} /></td>
              <td><StatusBadge value={alarm.state} /></td>
              <td>{alarm.message}</td>
              <td>{new Date(alarm.created_at).toLocaleString()}</td>
              <td>{alarm.state === "active" && <SafeActionButton variant="ghost" pending={pendingAction === `ack:${alarm.alarm_id}`} onClick={() => onAck(alarm.alarm_id)}>Ack</SafeActionButton>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
