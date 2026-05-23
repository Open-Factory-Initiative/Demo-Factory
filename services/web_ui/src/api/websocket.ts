import type { ConnectionState, Snapshot } from "../types/api";

const host = window.location.hostname || "localhost";
export const WS_URL = import.meta.env.VITE_WS_URL ?? `ws://${host}:8000/ws/live`;

type ConnectLiveOptions = {
  onMessage: (snapshot: Snapshot) => void;
  onStatus: (status: ConnectionState) => void;
  onError?: (message: string) => void;
};

export function connectLive({ onMessage, onStatus, onError }: ConnectLiveOptions): WebSocket {
  onStatus("connecting");
  const socket = new WebSocket(WS_URL);
  socket.onopen = () => onStatus("connected");
  socket.onclose = () => onStatus("disconnected");
  socket.onerror = () => {
    onStatus("error");
    onError?.("WebSocket connection failed. REST polling remains active.");
  };
  socket.onmessage = (event) => {
    try {
      onMessage(JSON.parse(event.data) as Snapshot);
    } catch (error) {
      onError?.(error instanceof Error ? error.message : "Invalid WebSocket payload.");
    }
  };
  return socket;
}
