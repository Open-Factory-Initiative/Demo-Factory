import type { EventItem } from "../types/api";
import { StatusBadge } from "./StatusBadge";

export function EventTimeline({ events }: { events: EventItem[] }) {
  return (
    <div className="timeline">
      {events.map((event) => (
        <article key={event.event_id} className="timeline-item">
          <div className="timeline-dot" />
          <div>
            <div className="row">
              <strong>{event.event_type}</strong>
              <StatusBadge value={event.severity} />
              <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
            </div>
            <p>{event.message}</p>
            {event.asset_id && <span className="mono small">{event.asset_id}</span>}
          </div>
        </article>
      ))}
    </div>
  );
}
