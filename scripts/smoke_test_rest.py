#!/usr/bin/env python3
from __future__ import annotations

import json
import socket
import subprocess
import sys
import time
import urllib.request


BASE = "http://localhost:8000"


def get(path: str):
    with urllib.request.urlopen(f"{BASE}{path}", timeout=5) as response:
        return json.loads(response.read().decode("utf-8"))


def wait_for(path: str, attempts: int = 30):
    for _ in range(attempts):
        try:
            return get(path)
        except Exception:
            time.sleep(1)
    raise RuntimeError(f"Timed out waiting for {path}")


def check_tcp(host: str, port: int) -> None:
    with socket.create_connection((host, port), timeout=5):
        return


def compose_running(service: str) -> bool:
    result = subprocess.run(["docker", "compose", "ps", "--status", "running", service], capture_output=True, text=True, check=False)
    return service in result.stdout


def main() -> int:
    health = wait_for("/health")
    assert health["status"] == "ok"
    assert len(get("/api/v1/assets")) >= 6
    assert len(get("/api/v1/simulation/drifts")) == 8
    check_tcp("localhost", 4840)
    check_tcp("localhost", 1883)
    assert compose_running("web-ui"), "web-ui container is not running"
    assert compose_running("sparkplug-edge-node"), "sparkplug-edge-node container is not running"
    assert compose_running("bacnet-server"), "bacnet-server container is not running"
    print("Smoke test passed: REST, assets, drifts, Web UI, OPC-UA, MQTT, Sparkplug, and BACnet containers are reachable.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
