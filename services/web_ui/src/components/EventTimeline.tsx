import type { EventItem } from "../types/api";
import { SeverityBadge } from "./StatusBadge";
import { EmptyState } from "./ui";

export function EventTimeline({ events }: { events: EventItem[] }) {
  if (!events.length) {
    return <EmptyState title="No matching events" message="Simulation, drift, alarm, and quality events will be listed here." />;
  }
  return (
    <div className="timeline">
      {events.map((event) => (
        <article key={event.event_id} className="timeline-item">
          <div className={`timeline-dot timeline-${event.severity}`} />
          <div>
            <div className="row">
              <strong>{event.event_type}</strong>
              <SeverityBadge value={event.severity} />
              <span>{new Date(event.timestamp).toLocaleString()}</span>
            </div>
            <p>{event.message}</p>
            {event.asset_id && <span className="mono small">{event.asset_id}</span>}
          </div>
        </article>
      ))}
    </div>
  );
}
