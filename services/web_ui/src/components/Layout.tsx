import { ActivitySquare, AlarmClock, BarChart3, Boxes, Gauge, GitBranch, ListTree, SlidersHorizontal, Tags } from "lucide-react";
import type { ReactNode } from "react";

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
  connected: boolean;
  children: ReactNode;
};

export function Layout({ page, setPage, connected, children }: Props) {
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
            <button key={key} className={page === key ? "active" : ""} onClick={() => setPage(key)}>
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
            <p>Non-GxP local cGMP manufacturing simulation for protocol ingestion demos.</p>
          </div>
          <div className={connected ? "ws ok" : "ws warn"}>{connected ? "WebSocket live" : "REST polling fallback"}</div>
        </header>
        {children}
      </main>
    </div>
  );
}
