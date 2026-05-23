export type SiteStatus = "running" | "idle" | "degraded" | "stopped" | string;
export type TagQuality = "Good" | "Warning" | "Bad" | "Stale";
export type Quality = TagQuality;
export type AlarmState = "inactive" | "active" | "acknowledged" | "cleared";
export type AlarmSeverity = "info" | "warning" | "critical";
export type Severity = AlarmSeverity;
export type DriftStatus = "disabled" | "active" | "warning" | "alarm" | "recovering";
export type ConnectionState = "connecting" | "connected" | "reconnecting" | "disconnected" | "error";

export interface Site {
  site_id?: string;
  name?: string;
  location?: string;
  status?: SiteStatus;
  [key: string]: unknown;
}

export interface Asset {
  asset_id: string;
  name: string;
  area: string;
  equipment_type: string;
  description: string;
  tags: string[];
}

export interface TagValue {
  tag_name: string;
  asset_id: string;
  value: string | number | boolean | null;
  unit: string;
  quality: TagQuality;
  timestamp: string;
  description: string;
}

export interface Alarm {
  alarm_id: string;
  asset_id: string;
  tag_name?: string;
  severity: Severity;
  message: string;
  state: AlarmState;
  created_at: string;
  acknowledged_at?: string;
  cleared_at?: string;
}

export interface DriftScenario {
  drift_id: string;
  display_name: string;
  description: string;
  asset_id: string;
  affected_tags: string[];
  enabled: boolean;
  started_at?: string;
  stopped_at?: string;
  severity: Severity;
  current_status: DriftStatus;
  normal_range: string;
  warning_range: string;
  alarm_range: string;
  current_value?: number;
  target_value: number;
  rate_of_change: number;
  protocol_exposure: string[];
}

export interface EventItem {
  event_id: string;
  event_type: string;
  asset_id?: string;
  severity: Severity;
  message: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

export interface Batch {
  batch_id: string;
  asset_id: string;
  lot_number: string;
  recipe_phase: string;
  state: string;
  started_at: string;
}

export interface ProtocolMapping {
  tag_name: string;
  asset_id: string;
  rest_endpoint: string;
  websocket_path_or_payload_key: string;
  opcua_node_path: string;
  mqtt_metric_name: string;
  mqtt_topic: string;
  bacnet_object_name?: string;
  bacnet_object_type?: string;
  bacnet_instance?: number;
  exposed_in_rest: boolean;
  exposed_in_websocket: boolean;
  exposed_in_opcua: boolean;
  exposed_in_mqtt: boolean;
  exposed_in_bacnet: boolean;
}

export interface ProtocolStatus {
  status?: string;
  endpoint?: string;
  base_url?: string;
  topic_root?: string;
  namespace?: string;
  edge_node?: string;
  device_name?: string;
  last_update?: string;
  last_error?: string;
  exposed_nodes?: number;
  exposed_objects?: number;
  published_metrics?: number;
  udp_port?: number;
  [key: string]: unknown;
}

export interface Snapshot {
  timestamp: string;
  site?: Site;
  site_status: SiteStatus;
  assets: Asset[];
  tags: Record<string, TagValue>;
  alarms: Alarm[];
  deviations: unknown[];
  batches: Batch[];
  current_batch: Batch;
  drifts: DriftScenario[];
  recent_events: EventItem[];
  protocol_status: Record<string, ProtocolStatus>;
  active_alarm_count: number;
  active_deviation_count: number;
  active_drift_count: number;
}

export type LiveUpdatePayload = Snapshot;
