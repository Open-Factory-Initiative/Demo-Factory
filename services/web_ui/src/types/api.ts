export type Quality = "Good" | "Warning" | "Bad" | "Stale";
export type AlarmState = "inactive" | "active" | "acknowledged" | "cleared";
export type Severity = "info" | "warning" | "critical";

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
  quality: Quality;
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
  current_status: "disabled" | "active" | "warning" | "alarm" | "recovering";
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

export interface Snapshot {
  timestamp: string;
  site_status: string;
  assets: Asset[];
  tags: Record<string, TagValue>;
  alarms: Alarm[];
  deviations: unknown[];
  batches: Batch[];
  current_batch: Batch;
  drifts: DriftScenario[];
  recent_events: EventItem[];
  protocol_status: Record<string, Record<string, unknown>>;
  active_alarm_count: number;
  active_deviation_count: number;
  active_drift_count: number;
}
