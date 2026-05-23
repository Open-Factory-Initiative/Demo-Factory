from __future__ import annotations

import math
import random
import threading
import uuid
from collections import defaultdict, deque
from copy import deepcopy
from datetime import datetime
from typing import Any

from .assets import build_assets, build_site
from .drifts import build_drift_scenarios
from .models import (
    Alarm,
    AlarmSeverity,
    AlarmState,
    Asset,
    Batch,
    Deviation,
    DriftScenario,
    DriftStatus,
    Event,
    QualityState,
    Site,
    TagDefinition,
    TagValue,
    utc_now,
)
from .protocol_mapping import build_protocol_mappings
from .tags import tag_definitions


class DemoFactorySimulation:
    """Authoritative in-memory simulation state for the local demo."""

    def __init__(self) -> None:
        self._lock = threading.RLock()
        self.site: Site = build_site()
        self.assets: dict[str, Asset] = build_assets()
        self.tag_defs: dict[str, TagDefinition] = tag_definitions()
        for tag in self.tag_defs.values():
            self.assets[tag.asset_id].tags.append(tag.tag_name)
        self.tags: dict[str, TagValue] = {}
        self.history: dict[str, deque[TagValue]] = defaultdict(lambda: deque(maxlen=900))
        self.alarms: dict[str, Alarm] = {}
        self.deviations: dict[str, Deviation] = {}
        self.events: deque[Event] = deque(maxlen=500)
        self.drifts: dict[str, DriftScenario] = build_drift_scenarios()
        self.protocol_mappings = build_protocol_mappings(self.tag_defs)
        self.batches: list[Batch] = [
            Batch(batch_id="BATCH-OFI-2401", asset_id="BR-101", lot_number="LOT-BR-101-2401", recipe_phase="Growth", state="running"),
            Batch(batch_id="LOT-FL-401-2401", asset_id="FL-401", lot_number="LOT-FL-401-2401", recipe_phase="Packaging", state="running"),
        ]
        self._phase_index = 3
        self._packml_index = 2
        self._tick_count = 0
        self._initialize_tags()
        self.add_event("simulation", None, AlarmSeverity.INFO, "Simulation initialized.")

    def _initialize_tags(self) -> None:
        now = utc_now()
        for definition in self.tag_defs.values():
            value = deepcopy(definition.normal_value)
            if value is None and definition.normal_min is not None and definition.normal_max is not None:
                value = (definition.normal_min + definition.normal_max) / 2
            tag = TagValue(
                tag_name=definition.tag_name,
                asset_id=definition.asset_id,
                value=value,
                unit=definition.unit,
                quality=QualityState.GOOD,
                timestamp=now,
                description=definition.description,
            )
            self.tags[definition.tag_name] = tag
            self.history[definition.tag_name].append(tag)
        self._sync_drift_current_values()

    def add_event(
        self,
        event_type: str,
        asset_id: str | None,
        severity: AlarmSeverity,
        message: str,
        metadata: dict[str, Any] | None = None,
    ) -> Event:
        event = Event(
            event_id=f"evt-{uuid.uuid4().hex[:10]}",
            event_type=event_type,
            asset_id=asset_id,
            severity=severity,
            message=message,
            metadata=metadata or {},
        )
        self.events.appendleft(event)
        return event

    def _set_tag(self, tag_name: str, value: Any) -> None:
        definition = self.tag_defs[tag_name]
        quality = self._quality_for(definition, value)
        tag = TagValue(
            tag_name=tag_name,
            asset_id=definition.asset_id,
            value=self._normalize_value(definition, value),
            unit=definition.unit,
            quality=quality,
            timestamp=utc_now(),
            description=definition.description,
        )
        self.tags[tag_name] = tag
        self.history[tag_name].append(tag)

    def _normalize_value(self, definition: TagDefinition, value: Any) -> Any:
        if definition.data_type == "bool":
            return bool(value)
        if definition.data_type == "float" and self._is_real_number(value):
            return round(float(value), 3)
        if definition.data_type == "int" and self._is_real_number(value):
            return int(round(value))
        return value

    def _quality_for(self, definition: TagDefinition, value: Any) -> QualityState:
        if definition.data_type not in {"float", "int"} or not self._is_real_number(value):
            return QualityState.GOOD
        val = float(value)
        if definition.alarm_high is not None and val >= definition.alarm_high:
            return QualityState.BAD
        if definition.alarm_low is not None and val <= definition.alarm_low:
            return QualityState.BAD
        if definition.warning_high is not None and val >= definition.warning_high:
            return QualityState.WARNING
        if definition.warning_low is not None and val <= definition.warning_low:
            return QualityState.WARNING
        return QualityState.GOOD

    def tick(self) -> dict[str, Any]:
        with self._lock:
            self._tick_count += 1
            self._apply_normal_motion()
            self._apply_drifts_and_recovery()
            self._update_derived_states()
            self._evaluate_alarms()
            self._sync_drift_current_values()
            return self.snapshot()

    def _apply_normal_motion(self) -> None:
        for name, definition in self.tag_defs.items():
            if definition.data_type not in {"float", "int"} or not self._is_real_number(definition.normal_value):
                continue
            if self._is_drift_affected(name):
                continue
            span = 1.0
            if definition.normal_min is not None and definition.normal_max is not None:
                span = definition.normal_max - definition.normal_min
            noise = random.uniform(-0.04, 0.04) * max(span, 0.1)
            current = float(self.tags[name].value)
            target = float(definition.normal_value)
            value = current + (target - current) * 0.18 + noise
            if definition.normal_min is not None and definition.normal_max is not None:
                value = max(definition.normal_min, min(definition.normal_max, value))
            self._set_tag(name, value)

    def _apply_drifts_and_recovery(self) -> None:
        for drift in self.drifts.values():
            for tag_name in drift.affected_tags:
                current = self.tags[tag_name].value
                definition = self.tag_defs[tag_name]
                if definition.data_type not in {"float", "int"} or not self._is_real_number(current):
                    continue
                if drift.enabled:
                    value = self._step_toward(float(current), drift.target_value, drift.rate_of_change)
                else:
                    target = float(definition.normal_value or 0)
                    if math.isclose(float(current), target, rel_tol=0, abs_tol=max(drift.rate_of_change, 0.05)):
                        value = target
                    else:
                        value = self._step_toward(float(current), target, drift.rate_of_change * 1.4)
                self._set_tag(tag_name, value)

    def _step_toward(self, current: float, target: float, step: float) -> float:
        if current < target:
            return min(target, current + abs(step))
        return max(target, current - abs(step))

    def _is_drift_affected(self, tag_name: str) -> bool:
        for drift in self.drifts.values():
            if tag_name in drift.affected_tags:
                current = self.tags.get(tag_name)
                definition = self.tag_defs[tag_name]
                if drift.enabled:
                    return True
                if current and self._is_real_number(current.value) and self._is_real_number(definition.normal_value):
                    if not math.isclose(float(current.value), float(definition.normal_value), rel_tol=0, abs_tol=0.04):
                        return True
        return False

    def _update_derived_states(self) -> None:
        self._set_tag("BR101.AlarmActive", any(a.asset_id == "BR-101" and a.state in {AlarmState.ACTIVE, AlarmState.ACKNOWLEDGED} for a in self.alarms.values()))
        self._set_tag("CR01.EnvironmentalAlarm", self.tags["CR01.DifferentialPressure"].quality in {QualityState.WARNING, QualityState.BAD} or self.tags["CR01.RelativeHumidity"].quality in {QualityState.WARNING, QualityState.BAD})
        self._set_tag("WFI201.QualityStatus", "Hold" if self.tags["WFI201.Conductivity"].quality != QualityState.GOOD or self.tags["WFI201.TOC"].quality != QualityState.GOOD else "Released")
        self._set_tag("FL401.AlarmActive", self.tags["FL401.RejectCount"].quality == QualityState.BAD or self.tags["FL401.VisionInspectionPassRate"].quality == QualityState.BAD)
        if self._tick_count % 45 == 0:
            phases = ["Idle", "Media Charge", "Inoculation", "Growth", "Feed", "Hold", "Transfer", "Complete"]
            self._phase_index = min(len(phases) - 1, self._phase_index + 1)
            self._set_tag("BR101.RecipePhase", phases[self._phase_index])
            self.batches[0].recipe_phase = phases[self._phase_index]
            self.add_event("batch", "BR-101", AlarmSeverity.INFO, f"BR-101 recipe phase changed to {phases[self._phase_index]}.")
        if self._tick_count % 60 == 0:
            states = ["Idle", "Starting", "Execute", "Holding", "Held", "Completing", "Complete", "Aborting", "Aborted", "Stopped"]
            self._packml_index = 2 if self._packml_index >= 5 else self._packml_index + 1
            self._set_tag("FL401.LineState", states[self._packml_index])

    def _evaluate_alarms(self) -> None:
        alarm_specs = [
            ("BR101.TemperaturePV", "BR101_TEMP_HIGH", "BR-101 temperature exceeded limit."),
            ("BR101.pHPV", "BR101_PH_LOW", "BR-101 pH exceeded low limit."),
            ("BR101.DOPV", "BR101_DO_LOW", "BR-101 dissolved oxygen exceeded low limit."),
            ("WFI201.Conductivity", "WFI201_COND_HIGH", "WFI conductivity exceeded limit."),
            ("WFI201.TOC", "WFI201_TOC_HIGH", "WFI TOC exceeded limit."),
            ("CR01.DifferentialPressure", "CR01_DP_LOW", "Cleanroom differential pressure excursion."),
            ("CR01.RelativeHumidity", "CR01_RH_HIGH", "Cleanroom humidity excursion."),
            ("FL401.RejectCount", "FL401_REJECT_HIGH", "Filling line reject count exceeded limit."),
            ("FL401.VisionInspectionPassRate", "FL401_PASS_RATE_LOW", "Vision inspection pass rate exceeded low limit."),
        ]
        for tag_name, alarm_id, message in alarm_specs:
            tag = self.tags[tag_name]
            severity = AlarmSeverity.CRITICAL if tag.quality == QualityState.BAD else AlarmSeverity.WARNING
            if tag.quality in {QualityState.WARNING, QualityState.BAD}:
                if alarm_id not in self.alarms or self.alarms[alarm_id].state == AlarmState.CLEARED:
                    self.alarms[alarm_id] = Alarm(alarm_id=alarm_id, asset_id=tag.asset_id, tag_name=tag_name, severity=severity, message=message)
                    self.add_event("alarm", tag.asset_id, severity, message, {"tag_name": tag_name})
                    if tag.asset_id == "CR-01":
                        self._create_deviation_once("DEV-CR01-ENV", "CR-01", AlarmSeverity.CRITICAL, "Environmental excursion detected in CR-01.")
            elif alarm_id in self.alarms and self.alarms[alarm_id].state in {AlarmState.ACTIVE, AlarmState.ACKNOWLEDGED}:
                self.alarms[alarm_id].state = AlarmState.CLEARED
                self.alarms[alarm_id].cleared_at = utc_now()
                self.add_event("alarm", tag.asset_id, AlarmSeverity.INFO, f"{message} cleared.", {"tag_name": tag_name})

    def _create_deviation_once(self, deviation_id: str, asset_id: str, severity: AlarmSeverity, description: str) -> None:
        if deviation_id not in self.deviations:
            self.deviations[deviation_id] = Deviation(deviation_id=deviation_id, asset_id=asset_id, severity=severity, description=description)
            self.add_event("quality", asset_id, severity, description)

    def _sync_drift_current_values(self) -> None:
        for drift in self.drifts.values():
            first = self.tags[drift.affected_tags[0]]
            drift.current_value = first.value if self._is_real_number(first.value) else None
            qualities = [self.tags[tag].quality for tag in drift.affected_tags]
            if drift.enabled:
                if QualityState.BAD in qualities:
                    drift.current_status = DriftStatus.ALARM
                elif QualityState.WARNING in qualities:
                    drift.current_status = DriftStatus.WARNING
                else:
                    drift.current_status = DriftStatus.ACTIVE
            else:
                recovering = False
                for tag_name in drift.affected_tags:
                    current = self.tags[tag_name].value
                    normal = self.tag_defs[tag_name].normal_value
                    if self._is_real_number(current) and self._is_real_number(normal):
                        recovering = recovering or not math.isclose(float(current), float(normal), rel_tol=0, abs_tol=0.05)
                drift.current_status = DriftStatus.RECOVERING if recovering else DriftStatus.DISABLED

    def _is_real_number(self, value: Any) -> bool:
        return isinstance(value, (float, int)) and not isinstance(value, bool)

    def enable_drift(self, drift_id: str) -> DriftScenario:
        with self._lock:
            drift = self.drifts[drift_id]
            if not drift.enabled:
                drift.enabled = True
                drift.started_at = utc_now()
                drift.stopped_at = None
                self.add_event("drift", drift.asset_id, drift.severity, "Drift scenario enabled.", {"drift_id": drift_id})
            self._sync_drift_current_values()
            return drift

    def disable_drift(self, drift_id: str) -> DriftScenario:
        with self._lock:
            drift = self.drifts[drift_id]
            if drift.enabled:
                drift.enabled = False
                drift.stopped_at = utc_now()
                self.add_event("drift", drift.asset_id, AlarmSeverity.INFO, "Drift scenario disabled; recovery started.", {"drift_id": drift_id})
            self._sync_drift_current_values()
            return drift

    def toggle_drift(self, drift_id: str) -> DriftScenario:
        return self.disable_drift(drift_id) if self.drifts[drift_id].enabled else self.enable_drift(drift_id)

    def enable_demo_drifts(self) -> list[DriftScenario]:
        ids = ["BR101_TEMPERATURE_DRIFT", "CR01_DIFFERENTIAL_PRESSURE_DRIFT", "WFI201_CONDUCTIVITY_DRIFT", "FL401_REJECT_RATE_DRIFT"]
        return [self.enable_drift(drift_id) for drift_id in ids]

    def disable_all_drifts(self) -> list[DriftScenario]:
        return [self.disable_drift(drift_id) for drift_id in self.drifts]

    def reset_all_drifts(self) -> dict[str, Any]:
        with self._lock:
            for drift in self.drifts.values():
                drift.enabled = False
                drift.stopped_at = utc_now()
                for tag_name in drift.affected_tags:
                    self._set_tag(tag_name, self.tag_defs[tag_name].normal_value)
            for alarm in self.alarms.values():
                if alarm.state in {AlarmState.ACTIVE, AlarmState.ACKNOWLEDGED}:
                    alarm.state = AlarmState.CLEARED
                    alarm.cleared_at = utc_now()
            self._set_tag("BR101.AlarmActive", False)
            self._set_tag("CR01.EnvironmentalAlarm", False)
            self._set_tag("FL401.AlarmActive", False)
            self._sync_drift_current_values()
            self.add_event("simulation", None, AlarmSeverity.INFO, "All drift scenarios reset.")
            return self.snapshot()

    def reset_simulation(self) -> dict[str, Any]:
        with self._lock:
            self.alarms.clear()
            self.deviations.clear()
            self._initialize_tags()
            for drift in self.drifts.values():
                drift.enabled = False
                drift.started_at = None
                drift.stopped_at = utc_now()
            self._sync_drift_current_values()
            self.add_event("simulation", None, AlarmSeverity.INFO, "Simulation reset.")
            return self.snapshot()

    def trigger_environmental_excursion(self) -> dict[str, Any]:
        with self._lock:
            self._set_tag("CR01.DifferentialPressure", 6.8)
            self._set_tag("CR01.EnvironmentalAlarm", True)
            self._create_deviation_once("DEV-CR01-ENV", "CR-01", AlarmSeverity.CRITICAL, "Environmental excursion triggered in CR-01.")
            self.add_event("quality", "CR-01", AlarmSeverity.CRITICAL, "Environmental excursion triggered.")
            self._evaluate_alarms()
            self._sync_drift_current_values()
            return self.snapshot()

    def trigger_bioreactor_alarm(self) -> dict[str, Any]:
        with self._lock:
            self._set_tag("BR101.pHPV", 6.45)
            self._set_tag("BR101.DOPV", 24.5)
            self._set_tag("BR101.AlarmActive", True)
            self.add_event("alarm", "BR-101", AlarmSeverity.CRITICAL, "Bioreactor alarm scenario triggered.")
            self._evaluate_alarms()
            self._sync_drift_current_values()
            return self.snapshot()

    def ack_alarm(self, alarm_id: str) -> Alarm:
        with self._lock:
            alarm = self.alarms[alarm_id]
            alarm.state = AlarmState.ACKNOWLEDGED
            alarm.acknowledged_at = utc_now()
            self.add_event("alarm", alarm.asset_id, AlarmSeverity.INFO, f"Alarm {alarm_id} acknowledged.", {"alarm_id": alarm_id})
            return alarm

    def create_deviation(self, payload: dict[str, Any]) -> Deviation:
        with self._lock:
            deviation = Deviation(
                deviation_id=payload.get("deviation_id") or f"DEV-{uuid.uuid4().hex[:8].upper()}",
                asset_id=payload.get("asset_id", "SITE"),
                severity=AlarmSeverity(payload.get("severity", "warning")),
                description=payload.get("description", "User-created simulated deviation."),
            )
            self.deviations[deviation.deviation_id] = deviation
            self.add_event("quality", deviation.asset_id, deviation.severity, deviation.description)
            return deviation

    def get_asset(self, asset_id: str) -> Asset:
        return self.assets[asset_id]

    def get_tag(self, tag_name: str) -> TagValue:
        return self.tags[tag_name]

    def get_tag_history(self, tag_name: str | None = None) -> dict[str, list[TagValue]] | list[TagValue]:
        with self._lock:
            if tag_name:
                return list(self.history[tag_name])
            return {name: list(values) for name, values in self.history.items()}

    def protocol_status(self) -> dict[str, Any]:
        now = utc_now()
        return {
            "rest_api": {"status": "healthy", "base_url": "http://localhost:8000", "last_update": now},
            "opcua_server": {"status": "polling", "endpoint": "opc.tcp://localhost:4840/freeopcua/server/", "namespace": "OpenFactoryDemoSite", "last_update": now, "exposed_nodes": len(self.tags) + len(self.drifts) * 4},
            "mqtt_broker": {"status": "healthy", "endpoint": "localhost:1883", "topic_root": "spBv1.0/OpenFactory/#"},
            "sparkplug_edge_node": {"status": "publishing", "edge_node": "DemoEdgeNode", "last_update": now, "published_metrics": len(self.tags)},
            "bacnet_server": {"status": "polling", "device_name": "OFI-DEMO-BMS-001", "udp_port": 47808, "last_update": now, "exposed_objects": sum(1 for m in self.protocol_mappings.values() if m.exposed_in_bacnet)},
        }

    def snapshot(self) -> dict[str, Any]:
        with self._lock:
            active_alarms = [a for a in self.alarms.values() if a.state in {AlarmState.ACTIVE, AlarmState.ACKNOWLEDGED}]
            return {
                "timestamp": utc_now(),
                "site": self.site,
                "site_status": self.site.status,
                "assets": list(self.assets.values()),
                "tags": self.tags,
                "alarms": list(self.alarms.values()),
                "deviations": list(self.deviations.values()),
                "batches": self.batches,
                "current_batch": self.batches[0],
                "drifts": list(self.drifts.values()),
                "recent_events": list(self.events)[:50],
                "protocol_status": self.protocol_status(),
                "active_alarm_count": len(active_alarms),
                "active_deviation_count": len([d for d in self.deviations.values() if d.status == "open"]),
                "active_drift_count": len([d for d in self.drifts.values() if d.enabled]),
            }
