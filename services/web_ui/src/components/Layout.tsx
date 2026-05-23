import { ActivitySquare, AlarmClock, BarChart3, Boxes, Gauge, GitBranch, ListTree, SlidersHorizontal, Tags } from "lucide-react";
import type { ReactNode } from "react";
import type { ConnectionState, Snapshot } from "../types/api";
import { ConnectionStatusIndicator } from "./ui";

export type PageKey = "dashboard" | "assets" | "tags" | "trends" | "alarms" | "events" | "protocols" | "simulation";

const nav = [
  ["dashboard", Gauge, "Dashboard"],
  ["assets", ListTree, "Assets"],
  ["tags", Tags, "Tags"],
  ["trends", BarChart3, "Trends"],
  ["alarms", AlarmClock, "Alarms"],
  ["events", ActivitySquare, "Events"],
  ["protocols", GitBranch, "Protocols"],
  ["simulation", SlidersHorizontal, "Simulation"]
] as const;

type Props = {
  page: PageKey;
  setPage: (page: PageKey) => void;
  snapshot: Snapshot | null;
  apiOnline: boolean;
  wsState: ConnectionState;
  stale: boolean;
  lastUpdatedLabel: string;
  children: ReactNode;
};

export function AppLayout({ page, setPage, snapshot, apiOnline, wsState, stale, lastUpdatedLabel, children }: Props) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Boxes size={25} />
          <div>
            <strong>Open Factory</strong>
            <span>Demo Site</span>
          </div>
        </div>
        <nav>
          {nav.map(([key, Icon, label]) => (
            <button key={key} className={page === key ? "active" : ""} onClick={() => setPage(key)} aria-current={page === key ? "page" : undefined}>
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <h1>Open Factory Demo Site</h1>
            <p>{nav.find(([key]) => key === page)?.[2]} workbench for the local cGMP manufacturing simulation.</p>
          </div>
          <div className="topbar-right">
            <div className="topbar-counters">
              <span><strong>{snapshot?.active_alarm_count ?? 0}</strong> alarms</span>
              <span><strong>{snapshot?.active_drift_count ?? 0}</strong> drifts</span>
            </div>
            <ConnectionStatusIndicator apiOnline={apiOnline} wsState={wsState} stale={stale} lastUpdatedLabel={lastUpdatedLabel} />
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

export const Layout = AppLayout;
