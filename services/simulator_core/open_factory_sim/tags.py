from __future__ import annotations

from .models import TagDefinition


def tag_definitions() -> dict[str, TagDefinition]:
    rows = [
        TagDefinition(tag_name="BR101.TemperaturePV", asset_id="BR-101", description="Bioreactor temperature process value", unit="degC", data_type="float", normal_min=36.5, normal_max=37.5, normal_value=37.0, warning_high=38.0, alarm_high=39.0),
        TagDefinition(tag_name="BR101.TemperatureSP", asset_id="BR-101", description="Bioreactor temperature setpoint", unit="degC", data_type="float", normal_value=37.0),
        TagDefinition(tag_name="BR101.pHPV", asset_id="BR-101", description="Bioreactor pH process value", unit="pH", data_type="float", normal_min=6.8, normal_max=7.2, normal_value=7.0, warning_low=6.7, alarm_low=6.5),
        TagDefinition(tag_name="BR101.pHSP", asset_id="BR-101", description="Bioreactor pH setpoint", unit="pH", data_type="float", normal_value=7.0),
        TagDefinition(tag_name="BR101.DOPV", asset_id="BR-101", description="Bioreactor dissolved oxygen process value", unit="%", data_type="float", normal_min=35, normal_max=60, normal_value=45.0, warning_low=30, alarm_low=25),
        TagDefinition(tag_name="BR101.AgitatorRPM", asset_id="BR-101", description="Agitator speed", unit="rpm", data_type="float", normal_min=80, normal_max=140, normal_value=112.0),
        TagDefinition(tag_name="BR101.FoamDetected", asset_id="BR-101", description="Foam detector state", unit="boolean", data_type="bool", normal_value=False),
        TagDefinition(tag_name="BR101.BatchID", asset_id="BR-101", description="Current bioreactor batch ID", unit="string", data_type="string", normal_value="BATCH-OFI-2401"),
        TagDefinition(tag_name="BR101.RecipePhase", asset_id="BR-101", description="Current bioreactor recipe phase", unit="string", data_type="string", normal_value="Growth"),
        TagDefinition(tag_name="BR101.AlarmActive", asset_id="BR-101", description="Bioreactor alarm active flag", unit="boolean", data_type="bool", normal_value=False),
        TagDefinition(tag_name="WFI201.TemperaturePV", asset_id="WFI-201", description="WFI loop temperature", unit="degC", data_type="float", normal_min=72, normal_max=82, normal_value=78.0, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="WFI201.Conductivity", asset_id="WFI-201", description="WFI conductivity", unit="uS/cm", data_type="float", normal_min=0.2, normal_max=0.8, normal_value=0.45, warning_high=1.0, alarm_high=1.3, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="WFI201.TOC", asset_id="WFI-201", description="WFI total organic carbon", unit="ppb", data_type="float", normal_min=20, normal_max=250, normal_value=90.0, warning_high=400, alarm_high=500, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="WFI201.Pressure", asset_id="WFI-201", description="WFI loop pressure", unit="bar", data_type="float", normal_min=2.2, normal_max=3.2, normal_value=2.7, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="WFI201.FlowRate", asset_id="WFI-201", description="WFI loop flow rate", unit="L/min", data_type="float", normal_min=110, normal_max=150, normal_value=130.0),
        TagDefinition(tag_name="WFI201.SanitizationActive", asset_id="WFI-201", description="WFI sanitization active", unit="boolean", data_type="bool", normal_value=False, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="WFI201.QualityStatus", asset_id="WFI-201", description="WFI quality status", unit="string", data_type="string", normal_value="Released"),
        TagDefinition(tag_name="CSG301.SteamPressure", asset_id="CSG-301", description="Clean steam pressure", unit="bar", data_type="float", normal_min=2.6, normal_max=3.4, normal_value=3.0),
        TagDefinition(tag_name="CSG301.SteamTemperature", asset_id="CSG-301", description="Clean steam temperature", unit="degC", data_type="float", normal_min=132, normal_max=138, normal_value=135.0),
        TagDefinition(tag_name="CSG301.AlarmActive", asset_id="CSG-301", description="Clean steam generator alarm active", unit="boolean", data_type="bool", normal_value=False),
        TagDefinition(tag_name="PW101.Level", asset_id="PW-101", description="Purified water tank level", unit="%", data_type="float", normal_min=45, normal_max=85, normal_value=68.0),
        TagDefinition(tag_name="PW101.TemperaturePV", asset_id="PW-101", description="Purified water tank temperature", unit="degC", data_type="float", normal_min=18, normal_max=25, normal_value=21.0),
        TagDefinition(tag_name="PW101.Conductivity", asset_id="PW-101", description="Purified water conductivity", unit="uS/cm", data_type="float", normal_min=0.4, normal_max=1.1, normal_value=0.7),
        TagDefinition(tag_name="CR01.TemperaturePV", asset_id="CR-01", description="Cleanroom temperature", unit="degC", data_type="float", normal_min=18, normal_max=22, normal_value=20.0, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="CR01.RelativeHumidity", asset_id="CR-01", description="Cleanroom relative humidity", unit="%", data_type="float", normal_min=35, normal_max=55, normal_value=45.0, warning_high=60, alarm_high=65, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="CR01.DifferentialPressure", asset_id="CR-01", description="Cleanroom differential pressure", unit="Pa", data_type="float", normal_min=12, normal_max=18, normal_value=15.0, warning_low=10, alarm_low=7, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="CR01.DoorOpen", asset_id="CR-01", description="Cleanroom door open state", unit="boolean", data_type="bool", normal_value=False, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="CR01.ParticleCount05um", asset_id="CR-01", description="0.5 micron particle count", unit="count/m3", data_type="float", normal_min=3000, normal_max=12000, normal_value=6500.0),
        TagDefinition(tag_name="CR01.EnvironmentalAlarm", asset_id="CR-01", description="Cleanroom environmental alarm", unit="boolean", data_type="bool", normal_value=False, protocols=["REST", "WebSocket", "OPC-UA", "MQTT", "BACnet"]),
        TagDefinition(tag_name="FL401.LineState", asset_id="FL-401", description="Packaging line state", unit="string", data_type="string", normal_value="Execute"),
        TagDefinition(tag_name="FL401.UnitsPerMinute", asset_id="FL-401", description="Line throughput", unit="units/min", data_type="float", normal_min=90, normal_max=125, normal_value=108.0),
        TagDefinition(tag_name="FL401.RejectCount", asset_id="FL-401", description="Reject count", unit="count", data_type="int", normal_value=3, warning_high=12, alarm_high=24),
        TagDefinition(tag_name="FL401.VisionInspectionPassRate", asset_id="FL-401", description="Vision inspection pass rate", unit="%", data_type="float", normal_min=98, normal_max=100, normal_value=99.4, warning_low=97, alarm_low=95),
        TagDefinition(tag_name="FL401.LabelVerificationStatus", asset_id="FL-401", description="Label verification status", unit="string", data_type="string", normal_value="Passed"),
        TagDefinition(tag_name="FL401.BatchID", asset_id="FL-401", description="Current filling line lot", unit="string", data_type="string", normal_value="LOT-FL-401-2401"),
        TagDefinition(tag_name="FL401.AlarmActive", asset_id="FL-401", description="Filling line alarm active flag", unit="boolean", data_type="bool", normal_value=False),
    ]
    return {row.tag_name: row for row in rows}
