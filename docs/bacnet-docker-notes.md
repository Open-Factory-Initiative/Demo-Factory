# BACnet Docker Notes

BACnet/IP uses UDP and many discovery workflows depend on broadcast. Docker Desktop on macOS and Windows commonly limits broadcast behavior across the host/container boundary.

This repository defaults to bridge networking and exposes UDP 47808. That keeps the stack portable and avoids host-network behavior differences across platforms.

For a Linux host where full BACnet discovery matters, a future profile can use host networking for `bacnet-server`, or replace the demo UDP responder with a full BACpypes3/BAC0 device.

The included `scripts/test_bacnet_client.py` validates the demo service path by sending a UDP `WHOIS` request and reading `CR01_DifferentialPressure`. It is not a full BACnet conformance test.
