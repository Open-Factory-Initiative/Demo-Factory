import type { Snapshot } from "../types/api";

const host = window.location.hostname || "localhost";
export const WS_URL = import.meta.env.VITE_WS_URL ?? `ws://${host}:8000/ws/live`;

export function connectLive(onMessage: (snapshot: Snapshot) => void, onStatus: (connected: boolean) => void): WebSocket {
  const socket = new WebSocket(WS_URL);
  socket.onopen = () => onStatus(true);
  socket.onclose = () => onStatus(false);
  socket.onerror = () => onStatus(false);
  socket.onmessage = (event) => onMessage(JSON.parse(event.data) as Snapshot);
  return socket;
}
