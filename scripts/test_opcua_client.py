#!/usr/bin/env python3
from __future__ import annotations

import asyncio
import sys

from asyncua import Client


ENDPOINT = "opc.tcp://localhost:4840/freeopcua/server/"


async def main() -> int:
    async with Client(url=ENDPOINT) as client:
        objects = client.nodes.objects
        children = await objects.get_children()
        names = [await child.read_browse_name() for child in children]
        print(f"Connected to {ENDPOINT}")
        print("Top-level objects:", ", ".join(str(name.Name) for name in names))
    return 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
