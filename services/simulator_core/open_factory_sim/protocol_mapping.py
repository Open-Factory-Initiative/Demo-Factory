from __future__ import annotations

from .models import ProtocolMapping, TagDefinition


BACNET_OBJECTS: dict[str, tuple[str, str, int]] = {
    "CR01.TemperaturePV": ("CR01_Temperature", "analogInput", 1),
    "CR01.RelativeHumidity": ("CR01_RelativeHumidity", "analogInput", 2),
    "CR01.DifferentialPressure": ("CR01_DifferentialPressure", "analogInput", 3),
    "WFI201.TemperaturePV": ("WFI201_Temperature", "analogInput", 4),
    "WFI201.Conductivity": ("WFI201_Conductivity", "analogInput", 5),
    "WFI201.Pressure": ("WFI201_Pressure", "analogInput", 6),
    "WFI201.TOC": ("WFI201_TOC", "analogInput", 7),
    "CR01.DoorOpen": ("CR01_DoorOpen", "binaryInput", 1),
    "CR01.EnvironmentalAlarm": ("CR01_EnvironmentalAlarm", "binaryInput", 2),
    "WFI201.SanitizationActive": ("WFI201_SanitizationActive", "binaryInput", 3),
}


def opcua_path_for(tag: TagDefinition) -> str:
    clean = tag.tag_name.replace(".", "/")
    return f"OpenFactoryDemoSite/Areas/{tag.asset_id}/{clean}"


def mqtt_topic_for(tag: TagDefinition) -> str:
    return f"spBv1.0/OpenFactory/DDATA/DemoEdgeNode/{tag.asset_id}"


def mqtt_metric_for(tag: TagDefinition) -> str:
    return tag.tag_name.replace(".", "/")


def build_protocol_mappings(tags: dict[str, TagDefinition]) -> dict[str, ProtocolMapping]:
    mappings: dict[str, ProtocolMapping] = {}
    for tag in tags.values():
        bacnet = BACNET_OBJECTS.get(tag.tag_name)
        mappings[tag.tag_name] = ProtocolMapping(
            tag_name=tag.tag_name,
            asset_id=tag.asset_id,
            rest_endpoint=f"/api/v1/tags/{tag.tag_name}",
            websocket_path_or_payload_key=f"tags.{tag.tag_name}",
            opcua_node_path=opcua_path_for(tag),
            mqtt_metric_name=mqtt_metric_for(tag),
            mqtt_topic=mqtt_topic_for(tag),
            bacnet_object_name=bacnet[0] if bacnet else None,
            bacnet_object_type=bacnet[1] if bacnet else None,
            bacnet_instance=bacnet[2] if bacnet else None,
            exposed_in_bacnet=bacnet is not None,
        )
    return mappings
