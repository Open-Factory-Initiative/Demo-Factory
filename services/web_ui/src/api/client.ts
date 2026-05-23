import type { ProtocolMapping, Snapshot } from "../types/api";

const host = window.location.hostname || "localhost";
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? `http://${host}:8000`;

export class ApiError extends Error {
  status: number;
  statusText: string;

  constructor(status: number, statusText: string, message?: string) {
    super(message ?? `${status} ${statusText}`);
    this.name = "ApiError";
    this.status = status;
    this.statusText = statusText;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { "content-type": "application/json" },
    ...options
  });
  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`;
    try {
      const body = await response.json() as { detail?: unknown; message?: unknown };
      message = String(body.detail ?? body.message ?? message);
    } catch {
      // Keep the HTTP status text when the error response is not JSON.
    }
    throw new ApiError(response.status, response.statusText, message);
  }
  return response.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string }>("/health"),
  snapshot: () => request<Snapshot>("/api/v1/simulation/status"),
  mappings: () => request<ProtocolMapping[]>("/api/v1/protocols/mappings"),
  post: (path: string) => request<Snapshot | unknown>(path, { method: "POST" }),
  ackAlarm: (alarmId: string) => request(`/api/v1/alarms/${alarmId}/ack`, { method: "POST" })
};
