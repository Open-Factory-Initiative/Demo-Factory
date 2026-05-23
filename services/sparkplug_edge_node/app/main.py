from __future__ import annotations

import json
import logging
import signal
import time
from datetime import datetime, timezone
from typing import Any

import paho.mqtt.client as mqtt
import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s service=sparkplug-edge-node message=%(message)s")
logger = logging.getLogger("openfactory.sparkplug-edge-node")

BROKER = "mqtt-broker"
PORT = 1883
GROUP = "OpenFactory"
EDGE_NODE = "DemoEdgeNode"
SNAPSHOT_URL = "http://rest-api:8000/internal/state/snapshot"
RUNNING = True


def now_ms() -> int:
    return int(datetime.now(timezone.utc).timestamp() * 1000)


def payload(metrics: list[dict[str, Any]]) -> str:
    return json.dumps({"timestamp": now_ms(), "seq": now_ms() % 256, "metrics": metrics}, default=str)


def metric_for(tag_name: str, tag: dict[str, Any], alias: int) -> dict[str, Any]:
    return {
        "name": tag_name.replace(".", "/"),
        "alias": alias,
        "timestamp": now_ms(),
        "datatype": type(tag["value"]).__name__,
        "value": tag["value"],
        "engineering_units": tag["unit"],
        "quality": tag["quality"],
    }


def fetch_snapshot() -> dict[str, Any]:
    response = requests.get(SNAPSHOT_URL, timeout=5)
    response.raise_for_status()
    return response.json()


def publish_birth(client: mqtt.Client, snapshot: dict[str, Any]) -> None:
    client.publish(f"spBv1.0/{GROUP}/NBIRTH/{EDGE_NODE}", payload([{"name": "Node Control/Rebirth", "value": False, "datatype": "bool"}]), retain=False)
    by_asset: dict[str, list[dict[str, Any]]] = {}
    for alias, (tag_name, tag) in enumerate(snapshot["tags"].items(), start=1):
        by_asset.setdefault(tag["asset_id"], []).append(metric_for(tag_name, tag, alias))
    for asset_id, metrics in by_asset.items():
        client.publish(f"spBv1.0/{GROUP}/DBIRTH/{EDGE_NODE}/{asset_id}", payload(metrics), retain=False)
    logger.info("birth_published assets=%s metrics=%s", len(by_asset), len(snapshot["tags"]))


def publish_data(client: mqtt.Client, snapshot: dict[str, Any]) -> None:
    by_asset: dict[str, list[dict[str, Any]]] = {}
    for alias, (tag_name, tag) in enumerate(snapshot["tags"].items(), start=1):
        by_asset.setdefault(tag["asset_id"], []).append(metric_for(tag_name, tag, alias))
    for drift in snapshot["drifts"]:
        metrics = [
            {"name": f"Simulation/Drifts/{drift['drift_id']}/Enabled", "value": drift["enabled"], "datatype": "bool", "timestamp": now_ms()},
            {"name": f"Simulation/Drifts/{drift['drift_id']}/Status", "value": drift["current_status"], "datatype": "string", "timestamp": now_ms()},
            {"name": f"Simulation/Drifts/{drift['drift_id']}/CurrentValue", "value": drift["current_value"], "datatype": "float", "timestamp": now_ms()},
            {"name": f"Simulation/Drifts/{drift['drift_id']}/TargetValue", "value": drift["target_value"], "datatype": "float", "timestamp": now_ms()},
        ]
        by_asset.setdefault("Simulation", []).extend(metrics)
    for asset_id, metrics in by_asset.items():
        client.publish(f"spBv1.0/{GROUP}/DDATA/{EDGE_NODE}/{asset_id}", payload(metrics), retain=False)
    logger.info("ddata_published assets=%s", len(by_asset))


def stop(_sig, _frame) -> None:
    global RUNNING
    RUNNING = False


def main() -> None:
    signal.signal(signal.SIGTERM, stop)
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=EDGE_NODE)
    client.will_set(f"spBv1.0/{GROUP}/NDEATH/{EDGE_NODE}", payload([{"name": "bdSeq", "value": 0, "datatype": "int"}]))
    while RUNNING:
        try:
            client.connect(BROKER, PORT, keepalive=30)
            break
        except OSError as exc:
            logger.warning("waiting_for_mqtt_broker error=%s", exc)
            time.sleep(2)
    client.loop_start()
    birth_sent = False
    while RUNNING:
        try:
            snapshot = fetch_snapshot()
            if not birth_sent:
                publish_birth(client, snapshot)
                birth_sent = True
            publish_data(client, snapshot)
        except Exception as exc:
            logger.warning("publish_failed error=%s", exc)
        time.sleep(2)
    client.publish(f"spBv1.0/{GROUP}/NDEATH/{EDGE_NODE}", payload([{"name": "bdSeq", "value": 0, "datatype": "int"}]))
    client.loop_stop()
    client.disconnect()


if __name__ == "__main__":
    main()
