# Protocol Map

Representative mappings are exposed at `GET /api/v1/protocols/mappings`.

| Tag | REST | WebSocket | OPC-UA | MQTT | BACnet |
| --- | --- | --- | --- | --- | --- |
| `BR101.TemperaturePV` | `/api/v1/tags/BR101.TemperaturePV` | `tags.BR101.TemperaturePV` | `OpenFactoryDemoSite/Areas/BR-101/BR101/TemperaturePV` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/BR-101` / `BR101/TemperaturePV` | n/a |
| `BR101.pHPV` | `/api/v1/tags/BR101.pHPV` | `tags.BR101.pHPV` | `OpenFactoryDemoSite/Areas/BR-101/BR101/pHPV` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/BR-101` / `BR101/pHPV` | n/a |
| `WFI201.Conductivity` | `/api/v1/tags/WFI201.Conductivity` | `tags.WFI201.Conductivity` | `OpenFactoryDemoSite/Areas/WFI-201/WFI201/Conductivity` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/WFI-201` / `WFI201/Conductivity` | `analogInput:5 WFI201_Conductivity` |
| `WFI201.TOC` | `/api/v1/tags/WFI201.TOC` | `tags.WFI201.TOC` | `OpenFactoryDemoSite/Areas/WFI-201/WFI201/TOC` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/WFI-201` / `WFI201/TOC` | `analogInput:7 WFI201_TOC` |
| `CR01.TemperaturePV` | `/api/v1/tags/CR01.TemperaturePV` | `tags.CR01.TemperaturePV` | `OpenFactoryDemoSite/Areas/CR-01/CR01/TemperaturePV` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/CR-01` / `CR01/TemperaturePV` | `analogInput:1 CR01_Temperature` |
| `CR01.RelativeHumidity` | `/api/v1/tags/CR01.RelativeHumidity` | `tags.CR01.RelativeHumidity` | `OpenFactoryDemoSite/Areas/CR-01/CR01/RelativeHumidity` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/CR-01` / `CR01/RelativeHumidity` | `analogInput:2 CR01_RelativeHumidity` |
| `CR01.DifferentialPressure` | `/api/v1/tags/CR01.DifferentialPressure` | `tags.CR01.DifferentialPressure` | `OpenFactoryDemoSite/Areas/CR-01/CR01/DifferentialPressure` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/CR-01` / `CR01/DifferentialPressure` | `analogInput:3 CR01_DifferentialPressure` |
| `CR01.EnvironmentalAlarm` | `/api/v1/tags/CR01.EnvironmentalAlarm` | `tags.CR01.EnvironmentalAlarm` | `OpenFactoryDemoSite/Areas/CR-01/CR01/EnvironmentalAlarm` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/CR-01` / `CR01/EnvironmentalAlarm` | `binaryInput:2 CR01_EnvironmentalAlarm` |
| `FL401.UnitsPerMinute` | `/api/v1/tags/FL401.UnitsPerMinute` | `tags.FL401.UnitsPerMinute` | `OpenFactoryDemoSite/Areas/FL-401/FL401/UnitsPerMinute` | `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/FL-401` / `FL401/UnitsPerMinute` | n/a |

MQTT drift metrics are published under `spBv1.0/OpenFactory/DDATA/DemoEdgeNode/Simulation` with metric names such as `Simulation/Drifts/BR101_TEMPERATURE_DRIFT/Enabled`.
