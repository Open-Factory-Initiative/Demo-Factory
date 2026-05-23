#!/usr/bin/env python3
from __future__ import annotations

import json
import socket
import sys


def request(message: str) -> dict:
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.settimeout(5)
    sock.sendto(message.encode("utf-8"), ("localhost", 47808))
    data, _ = sock.recvfrom(65535)
    return json.loads(data.decode("utf-8"))


def main() -> int:
    iam = request("WHOIS")
    print(json.dumps(iam, indent=2))
    dp = request("READ CR01_DifferentialPressure")
    print(json.dumps(dp, indent=2))
    if iam.get("device_name") != "OFI-DEMO-BMS-001":
        raise RuntimeError("BACnet demo device did not respond with expected device name.")
    print("BACnet demo UDP client test passed. Note: this validates the demo BACnet service path, not full BACnet broadcast discovery.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
