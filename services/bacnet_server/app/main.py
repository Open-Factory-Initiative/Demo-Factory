from __future__ import annotations

import json
import logging
import socket
import threading
import time
from datetime import datetime, timezone
from typing import Any

import requests

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s service=bacnet-server message=%(message)s")
logger = logging.getLogger("openfactory.bacnet-server")

DEVICE_NAME = "OFI-DEMO-BMS-001"
UDP_PORT = 47808
SNAPSHOT_URL = "http://rest-api:8000/internal/state/snapshot"

BACNET_MAP = {
    "CR01_Temperature": ("analogInput", 1, "CR01.TemperaturePV"),
    "CR01_RelativeHumidity": ("analogInput", 2, "CR01.RelativeHumidity"),
    "CR01_DifferentialPressure": ("analogInput", 3, "CR01.DifferentialPressure"),
    "WFI201_Temperature": ("analogInput", 4, "WFI201.TemperaturePV"),
    "WFI201_Conductivity": ("analogInput", 5, "WFI201.Conductivity"),
    "WFI201_Pressure": ("analogInput", 6, "WFI201.Pressure"),
    "WFI201_TOC": ("analogInput", 7, "WFI201.TOC"),
    "CR01_DoorOpen": ("binaryInput", 1, "CR01.DoorOpen"),
    "CR01_EnvironmentalAlarm": ("binaryInput", 2, "CR01.EnvironmentalAlarm"),
    "WFI201_SanitizationActive": ("binaryInput", 3, "WFI201.SanitizationActive"),
}

STATE: dict[str, Any] = {"objects": {}, "updated_at": None}


def fetch_snapshot() -> dict[str, Any]:
    response = requests.get(SNAPSHOT_URL, timeout=5)
    response.raise_for_status()
    return response.json()


def build_objects(snapshot: dict[str, Any]) -> dict[str, Any]:
    objects = {}
    for object_name, (object_type, instance, tag_name) in BACNET_MAP.items():
        tag = snapshot["tags"][tag_name]
        objects[object_name] = {
            "object_name": object_name,
            "object_type": object_type,
            "instance": instance,
            "present_value": tag["value"],
            "units": tag["unit"],
            "status_flags": tag["quality"],
            "tag_name": tag_name,
            "description": tag["description"],
        }
    objects["AHU_State"] = {"object_name": "AHU_State", "object_type": "multiStateInput", "instance": 1, "present_value": 2, "state_text": "Occupied"}
    objects["Cleanroom_Classification_State"] = {"object_name": "Cleanroom_Classification_State", "object_type": "multiStateInput", "instance": 2, "present_value": 3, "state_text": "Grade C"}
    objects["WFI_Quality_State"] = {"object_name": "WFI_Quality_State", "object_type": "multiStateInput", "instance": 3, "present_value": 1 if snapshot["tags"]["WFI201.QualityStatus"]["value"] == "Released" else 2, "state_text": snapshot["tags"]["WFI201.QualityStatus"]["value"]}
    return objects


def poll_loop() -> None:
    while True:
        try:
            snapshot = fetch_snapshot()
            STATE["objects"] = build_objects(snapshot)
            STATE["updated_at"] = datetime.now(timezone.utc).isoformat()
            logger.info("bacnet_objects_updated count=%s", len(STATE["objects"]))
        except Exception as exc:
            logger.warning("bacnet_poll_failed error=%s", exc)
        time.sleep(1.5)


def response_for(message: str) -> dict[str, Any]:
    command = message.strip()
    if command.upper() in {"WHOIS", "WHO-IS"}:
        return {"type": "IAM", "device_name": DEVICE_NAME, "udp_port": UDP_PORT, "object_count": len(STATE["objects"])}
    if command.upper().startswith("READ "):
        object_name = command.split(" ", 1)[1].strip()
        return STATE["objects"].get(object_name, {"error": "object_not_found", "object_name": object_name})
    return {"device_name": DEVICE_NAME, "updated_at": STATE["updated_at"], "objects": STATE["objects"]}


def udp_loop() -> None:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    sock.bind(("0.0.0.0", UDP_PORT))
    logger.info("bacnet_demo_udp_started device=%s port=%s", DEVICE_NAME, UDP_PORT)
    while True:
        data, address = sock.recvfrom(4096)
        payload = response_for(data.decode("utf-8", errors="ignore"))
        sock.sendto(json.dumps(payload, default=str).encode("utf-8"), address)


def main() -> None:
    threading.Thread(target=poll_loop, daemon=True).start()
    udp_loop()


if __name__ == "__main__":
    main()
