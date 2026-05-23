import { useCallback, useEffect, useState } from "react";
import { api } from "./api/client";
import { connectLive } from "./api/websocket";
import { AppLayout, PageKey } from "./components/Layout";
import { AlarmConsole } from "./pages/AlarmConsole";
import { AssetBrowser } from "./pages/AssetBrowser";
import { Dashboard } from "./pages/Dashboard";
import { Events } from "./pages/Events";
import { LiveTrends } from "./pages/LiveTrends";
import { ProtocolDiagnostics } from "./pages/ProtocolDiagnostics";
import { SimulationControls } from "./pages/SimulationControls";
import { TagBrowser } from "./pages/TagBrowser";
import { ErrorState, LoadingState } from "./components/ui";
import type { ConnectionState, ProtocolMapping, Snapshot } from "./types/api";

const trendTags = ["BR101.TemperaturePV", "BR101.pHPV", "CR01.DifferentialPressure", "WFI201.Conductivity", "FL401.UnitsPerMinute"];
const STALE_MS = 6000;

export function App() {
  const [page, setPage] = useState<PageKey>("dashboard");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [mappings, setMappings] = useState<ProtocolMapping[]>([]);
  const [wsState, setWsState] = useState<ConnectionState>("connecting");
  const [apiOnline, setApiOnline] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [lastReceivedAt, setLastReceivedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [socketAttempt, setSocketAttempt] = useState(0);
  const [history, setHistory] = useState<Record<string, string | number | boolean | null>[]>([]);
  const [paused, setPaused] = useState(false);

  const ingestSnapshot = useCallback((next: Snapshot) => {
    setApiOnline(true);
    setAppError(null);
    setLastReceivedAt(Date.now());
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
    try {
      const next = await api.snapshot();
      ingestSnapshot(next);
    } catch (error) {
      setApiOnline(false);
      const message = error instanceof Error ? error.message : "REST API request failed.";
      setAppError(message);
      if (!snapshot) throw error;
    }
  }, [ingestSnapshot]);

  useEffect(() => {
    refresh().catch(console.error);
    api.mappings().then(setMappings).catch((error) => setActionError(error instanceof Error ? error.message : "Unable to load protocol mappings."));
  }, [refresh]);

  useEffect(() => {
    const socket = connectLive({
      onMessage: ingestSnapshot,
      onStatus: setWsState,
      onError: setActionError
    });
    const poller = window.setInterval(() => {
      if (socket.readyState !== WebSocket.OPEN || Date.now() - (lastReceivedAt ?? 0) > STALE_MS) refresh().catch(console.error);
    }, 3000);
    return () => {
      socket.close();
      window.clearInterval(poller);
    };
  }, [ingestSnapshot, refresh, socketAttempt]);

  useEffect(() => {
    if (!["disconnected", "error"].includes(wsState)) return;
    setWsState("reconnecting");
    const timer = window.setTimeout(() => setSocketAttempt((value) => value + 1), 3500);
    return () => window.clearTimeout(timer);
  }, [wsState]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const runAction = async (path: string, key = path) => {
    setPendingAction(key);
    setActionError(null);
    try {
      await api.post(path);
      await refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setPendingAction(null);
    }
  };

  const enableDrift = (id: string) => runAction(`/api/v1/simulation/drifts/${id}/enable`, `drift:${id}`);
  const disableDrift = (id: string) => runAction(`/api/v1/simulation/drifts/${id}/disable`, `drift:${id}`);
  const ackAlarm = async (id: string) => {
    setPendingAction(`ack:${id}`);
    setActionError(null);
    try {
      await api.ackAlarm(id);
      await refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to acknowledge alarm.");
    } finally {
      setPendingAction(null);
    }
  };

  const stale = lastReceivedAt ? now - lastReceivedAt > STALE_MS : true;
  const lastUpdatedLabel = lastReceivedAt ? `${Math.max(0, Math.round((now - lastReceivedAt) / 1000))}s ago` : "never";

  if (!snapshot) {
    return (
      <AppLayout page={page} setPage={setPage} snapshot={snapshot} apiOnline={apiOnline} wsState={wsState} stale={stale} lastUpdatedLabel={lastUpdatedLabel}>
        {appError ? <ErrorState message={appError} onRetry={() => refresh().catch(console.error)} /> : <LoadingState />}
      </AppLayout>
    );
  }

  return (
    <AppLayout page={page} setPage={setPage} snapshot={snapshot} apiOnline={apiOnline} wsState={wsState} stale={stale} lastUpdatedLabel={lastUpdatedLabel}>
      {actionError && <div className="alert alert-error" role="alert">{actionError}</div>}
      {stale && <div className="alert alert-warning" role="status">Live updates are stale. The UI is using REST polling while WebSocket reconnects.</div>}
      {page === "dashboard" && <Dashboard snapshot={snapshot} mappings={mappings} pendingAction={pendingAction} onAction={runAction} onEnableDrift={enableDrift} onDisableDrift={disableDrift} />}
      {page === "assets" && <AssetBrowser snapshot={snapshot} mappings={mappings} />}
      {page === "tags" && <TagBrowser snapshot={snapshot} mappings={mappings} />}
      {page === "trends" && <LiveTrends snapshot={snapshot} history={history} paused={paused} setPaused={setPaused} clearHistory={() => setHistory([])} stale={stale} wsState={wsState} />}
      {page === "alarms" && <AlarmConsole snapshot={snapshot} pendingAction={pendingAction} onAck={ackAlarm} />}
      {page === "events" && <Events snapshot={snapshot} />}
      {page === "protocols" && <ProtocolDiagnostics snapshot={snapshot} mappings={mappings} stale={stale} wsState={wsState} />}
      {page === "simulation" && <SimulationControls snapshot={snapshot} pendingAction={pendingAction} onAction={runAction} onEnableDrift={enableDrift} onDisableDrift={disableDrift} />}
    </AppLayout>
  );
}
