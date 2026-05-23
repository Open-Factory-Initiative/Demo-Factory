from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class QualityState(str, Enum):
    GOOD = "Good"
    WARNING = "Warning"
    BAD = "Bad"
    STALE = "Stale"


class AlarmSeverity(str, Enum):
    INFO = "info"
    WARNING = "warning"
    CRITICAL = "critical"


class AlarmState(str, Enum):
    INACTIVE = "inactive"
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    CLEARED = "cleared"


class DriftStatus(str, Enum):
    DISABLED = "disabled"
    ACTIVE = "active"
    WARNING = "warning"
    ALARM = "alarm"
    RECOVERING = "recovering"


class Asset(BaseModel):
    asset_id: str
    name: str
    area: str
    equipment_type: str
    description: str
    tags: list[str] = Field(default_factory=list)


class TagDefinition(BaseModel):
    tag_name: str
    asset_id: str
    description: str
    unit: str
    data_type: str
    normal_min: float | None = None
    normal_max: float | None = None
    normal_value: Any = None
    warning_low: float | None = None
    warning_high: float | None = None
    alarm_low: float | None = None
    alarm_high: float | None = None
    protocols: list[str] = Field(default_factory=lambda: ["REST", "WebSocket", "OPC-UA", "MQTT"])


class TagValue(BaseModel):
    tag_name: str
    asset_id: str
    value: Any
    unit: str
    quality: QualityState = QualityState.GOOD
    timestamp: datetime = Field(default_factory=utc_now)
    description: str


class Alarm(BaseModel):
    alarm_id: str
    asset_id: str
    tag_name: str | None = None
    severity: AlarmSeverity
    message: str
    state: AlarmState = AlarmState.ACTIVE
    created_at: datetime = Field(default_factory=utc_now)
    acknowledged_at: datetime | None = None
    cleared_at: datetime | None = None


class Batch(BaseModel):
    batch_id: str
    asset_id: str
    lot_number: str
    recipe_phase: str
    state: str
    started_at: datetime = Field(default_factory=utc_now)


class Deviation(BaseModel):
    deviation_id: str
    asset_id: str
    severity: AlarmSeverity
    description: str
    status: str = "open"
    created_at: datetime = Field(default_factory=utc_now)


class Event(BaseModel):
    event_id: str
    event_type: str
    asset_id: str | None = None
    severity: AlarmSeverity = AlarmSeverity.INFO
    message: str
    timestamp: datetime = Field(default_factory=utc_now)
    metadata: dict[str, Any] = Field(default_factory=dict)


class DriftScenario(BaseModel):
    drift_id: str
    display_name: str
    description: str
    asset_id: str
    affected_tags: list[str]
    enabled: bool = False
    started_at: datetime | None = None
    stopped_at: datetime | None = None
    severity: AlarmSeverity = AlarmSeverity.WARNING
    current_status: DriftStatus = DriftStatus.DISABLED
    normal_range: str
    warning_range: str
    alarm_range: str
    current_value: float | int | None = None
    target_value: float
    rate_of_change: float
    protocol_exposure: list[str] = Field(default_factory=lambda: ["REST", "WebSocket", "OPC-UA", "MQTT"])


class ProtocolMapping(BaseModel):
    tag_name: str
    asset_id: str
    rest_endpoint: str
    websocket_path_or_payload_key: str
    opcua_node_path: str
    mqtt_metric_name: str
    mqtt_topic: str
    bacnet_object_name: str | None = None
    bacnet_object_type: str | None = None
    bacnet_instance: int | None = None
    exposed_in_rest: bool = True
    exposed_in_websocket: bool = True
    exposed_in_opcua: bool = True
    exposed_in_mqtt: bool = True
    exposed_in_bacnet: bool = False


class Site(BaseModel):
    site_id: str = "open-factory-demo-site"
    name: str = "Open Factory Demo Site"
    status: str = "running"
    areas: dict[str, list[str]]
    disclaimer: str = "Non-GxP simulation environment only; not intended for regulated production use."
