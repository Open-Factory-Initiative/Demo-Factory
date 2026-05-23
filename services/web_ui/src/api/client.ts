import type { ProtocolMapping, Snapshot } from "../types/api";

const host = window.location.hostname || "localhost";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? `http://${host}:8000`;

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "content-type": "application/json" },
    ...options
  });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export const api = {
  snapshot: () => request<Snapshot>("/api/v1/simulation/status"),
  mappings: () => request<ProtocolMapping[]>("/api/v1/protocols/mappings"),
  post: (path: string) => request<Snapshot | unknown>(path, { method: "POST" }),
  ackAlarm: (alarmId: string) => request(`/api/v1/alarms/${alarmId}/ack`, { method: "POST" })
};
