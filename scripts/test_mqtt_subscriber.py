#!/usr/bin/env python3
from __future__ import annotations

import sys
import time

import paho.mqtt.client as mqtt

TOPIC = "spBv1.0/OpenFactory/#"
messages: list[str] = []


def on_message(_client, _userdata, message):
    line = f"{message.topic} {message.payload.decode('utf-8', errors='replace')[:240]}"
    messages.append(line)
    print(line)


def main() -> int:
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="ofi-demo-test-subscriber")
    client.on_message = on_message
    client.connect("localhost", 1883, 30)
    client.subscribe(TOPIC)
    client.loop_start()
    deadline = time.time() + 12
    while time.time() < deadline and not messages:
        time.sleep(0.25)
    client.loop_stop()
    client.disconnect()
    if not messages:
        raise RuntimeError(f"No MQTT Sparkplug messages received on {TOPIC}")
    print("MQTT subscriber test passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
