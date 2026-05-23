from __future__ import annotations

import asyncio
import logging
from typing import Any

import httpx
from asyncua import Server, ua

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s service=opcua-server message=%(message)s")
logger = logging.getLogger("openfactory.opcua-server")

REST_INTERNAL = "http://rest-api:8000/internal/state/snapshot"


async def fetch_snapshot() -> dict[str, Any]:
    async with httpx.AsyncClient(timeout=5) as client:
        response = await client.get(REST_INTERNAL)
        response.raise_for_status()
        return response.json()


async def main() -> None:
    server = Server()
    await server.init()
    server.set_endpoint("opc.tcp://0.0.0.0:4840/freeopcua/server/")
    server.set_server_name("Open Factory Demo Factory OPC-UA Server")
    idx = await server.register_namespace("OpenFactoryDemoSite")

    objects = server.nodes.objects
    site = await objects.add_folder(idx, "OpenFactoryDemoSite")
    areas_folder = await site.add_folder(idx, "Areas")
    batches_folder = await site.add_folder(idx, "Batches")
    alarms_folder = await site.add_folder(idx, "Alarms")
    quality_folder = await site.add_folder(idx, "QualityEvents")
    simulation_folder = await site.add_folder(idx, "Simulation")
    drifts_folder = await simulation_folder.add_folder(idx, "DriftScenarios")

    tag_nodes: dict[str, Any] = {}
    drift_nodes: dict[str, dict[str, Any]] = {}

    while True:
        try:
            snapshot = await fetch_snapshot()
            break
        except Exception as exc:
            logger.warning("waiting_for_rest_api error=%s", exc)
            await asyncio.sleep(2)

    area_nodes: dict[str, Any] = {}
    asset_nodes: dict[str, Any] = {}
    for asset in snapshot["assets"]:
        area = asset["area"]
        if area not in area_nodes:
            area_nodes[area] = await areas_folder.add_folder(idx, area)
        asset_nodes[asset["asset_id"]] = await area_nodes[area].add_folder(idx, asset["asset_id"])

    for tag_name, tag in snapshot["tags"].items():
        node = await asset_nodes[tag["asset_id"]].add_variable(idx, tag_name.replace(".", "_"), tag["value"])
        await node.set_writable(False)
        tag_nodes[tag_name] = node

    for drift in snapshot["drifts"]:
        folder = await drifts_folder.add_folder(idx, drift["drift_id"])
        drift_nodes[drift["drift_id"]] = {
            "Enabled": await folder.add_variable(idx, "Enabled", drift["enabled"]),
            "Status": await folder.add_variable(idx, "Status", drift["current_status"]),
            "CurrentValue": await folder.add_variable(idx, "CurrentValue", drift["current_value"] or 0.0),
            "TargetValue": await folder.add_variable(idx, "TargetValue", drift["target_value"]),
        }

    await batches_folder.add_variable(idx, "CurrentBatchId", snapshot["current_batch"]["batch_id"])
    await alarms_folder.add_variable(idx, "ActiveAlarmCount", snapshot["active_alarm_count"])
    await quality_folder.add_variable(idx, "ActiveDeviationCount", snapshot["active_deviation_count"])

    async with server:
        logger.info("opcua_server_started endpoint=opc.tcp://0.0.0.0:4840/freeopcua/server/")
        while True:
            try:
                snapshot = await fetch_snapshot()
                for tag_name, tag in snapshot["tags"].items():
                    node = tag_nodes[tag_name]
                    value = tag["value"]
                    variant_type = ua.VariantType.Boolean if isinstance(value, bool) else ua.VariantType.Double if isinstance(value, (int, float)) else ua.VariantType.String
                    await node.write_value(ua.Variant(value, variant_type))
                for drift in snapshot["drifts"]:
                    nodes = drift_nodes[drift["drift_id"]]
                    await nodes["Enabled"].write_value(drift["enabled"])
                    await nodes["Status"].write_value(drift["current_status"])
                    await nodes["CurrentValue"].write_value(float(drift["current_value"] or 0.0))
                    await nodes["TargetValue"].write_value(float(drift["target_value"]))
                logger.info("opcua_nodes_updated tags=%s drifts=%s", len(tag_nodes), len(drift_nodes))
            except Exception as exc:
                logger.warning("opcua_update_failed error=%s", exc)
            await asyncio.sleep(1.5)


if __name__ == "__main__":
    asyncio.run(main())
