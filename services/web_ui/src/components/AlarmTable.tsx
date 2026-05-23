import type { Alarm } from "../types/api";
import { StatusBadge } from "./StatusBadge";

type Props = {
  alarms: Alarm[];
  onAck: (alarmId: string) => void;
};

export function AlarmTable({ alarms, onAck }: Props) {
  return (
    <div className="table-wrap">
      <table>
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
              <td><StatusBadge value={alarm.severity} /></td>
              <td><StatusBadge value={alarm.state} /></td>
              <td>{alarm.message}</td>
              <td>{new Date(alarm.created_at).toLocaleString()}</td>
              <td>{alarm.state === "active" && <button className="button ghost" onClick={() => onAck(alarm.alarm_id)}>Ack</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
