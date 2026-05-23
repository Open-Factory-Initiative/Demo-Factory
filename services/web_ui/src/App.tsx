import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client";
import { connectLive } from "./api/websocket";
import { Layout, PageKey } from "./components/Layout";
import { AlarmConsole } from "./pages/AlarmConsole";
import { AssetBrowser } from "./pages/AssetBrowser";
import { Dashboard } from "./pages/Dashboard";
import { Events } from "./pages/Events";
import { LiveTrends } from "./pages/LiveTrends";
import { ProtocolDiagnostics } from "./pages/ProtocolDiagnostics";
import { SimulationControls } from "./pages/SimulationControls";
import { TagBrowser } from "./pages/TagBrowser";
import type { ProtocolMapping, Snapshot } from "./types/api";

const trendTags = ["BR101.TemperaturePV", "BR101.pHPV", "CR01.DifferentialPressure", "WFI201.Conductivity", "FL401.UnitsPerMinute"];

export function App() {
  const [page, setPage] = useState<PageKey>("dashboard");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [mappings, setMappings] = useState<ProtocolMapping[]>([]);
  const [connected, setConnected] = useState(false);
  const [history, setHistory] = useState<Record<string, string | number | boolean | null>[]>([]);
  const [paused, setPaused] = useState(false);

  const ingestSnapshot = useCallback((next: Snapshot) => {
    setSnapshot(next);
    if (!paused) {
      setHistory((current) => {
        const point: Record<string, string | number | boolean | null> = { time: new Date(next.timestamp).toLocaleTimeString() };
        trendTags.forEach((tag) => { point[tag] = next.tags[tag]?.value ?? null; });
        return [...current.slice(-900), point];
      });
    }
  }, [paused]);

  const refresh = useCallback(async () => {
    const next = await api.snapshot();
    ingestSnapshot(next);
  }, [ingestSnapshot]);

  useEffect(() => {
    refresh().catch(console.error);
    api.mappings().then(setMappings).catch(console.error);
  }, [refresh]);

  useEffect(() => {
    const socket = connectLive(ingestSnapshot, setConnected);
    const poller = window.setInterval(() => {
      if (socket.readyState !== WebSocket.OPEN) refresh().catch(console.error);
    }, 3000);
    return () => {
      socket.close();
      window.clearInterval(poller);
    };
  }, [ingestSnapshot, refresh]);

  const postAndRefresh = async (path: string) => {
    await api.post(path);
    await refresh();
  };

  const enableDrift = (id: string) => postAndRefresh(`/api/v1/simulation/drifts/${id}/enable`);
  const disableDrift = (id: string) => postAndRefresh(`/api/v1/simulation/drifts/${id}/disable`);
  const ackAlarm = async (id: string) => {
    await api.ackAlarm(id);
    await refresh();
  };

  if (!snapshot) {
    return <div className="loading">Connecting to Open Factory Demo Site...</div>;
  }

  return (
    <Layout page={page} setPage={setPage} connected={connected}>
      {page === "dashboard" && <Dashboard snapshot={snapshot} mappings={mappings} onAction={postAndRefresh} onEnableDrift={enableDrift} onDisableDrift={disableDrift} />}
      {page === "assets" && <AssetBrowser snapshot={snapshot} mappings={mappings} />}
      {page === "tags" && <TagBrowser snapshot={snapshot} mappings={mappings} />}
      {page === "trends" && <LiveTrends snapshot={snapshot} history={history} paused={paused} setPaused={setPaused} clearHistory={() => setHistory([])} />}
      {page === "alarms" && <AlarmConsole snapshot={snapshot} onAck={ackAlarm} />}
      {page === "events" && <Events snapshot={snapshot} />}
      {page === "protocols" && <ProtocolDiagnostics snapshot={snapshot} mappings={mappings} />}
      {page === "simulation" && <SimulationControls snapshot={snapshot} onAction={postAndRefresh} onEnableDrift={enableDrift} onDisableDrift={disableDrift} />}
    </Layout>
  );
}
