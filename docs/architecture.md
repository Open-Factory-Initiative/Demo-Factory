# Architecture

```mermaid
flowchart TD
  UI[Web UI] -->|REST commands| API[FastAPI REST API]
  API --> CORE[Authoritative simulation engine]
  API -->|WebSocket live payloads| UI
  OPC[OPC-UA Server] -->|GET /internal/state/snapshot| API
  EDGE[Sparkplug Edge Node] -->|GET /internal/state/snapshot| API
  BAC[BACnet Demo Server] -->|GET /internal/state/snapshot| API
  EDGE --> MQTT[Mosquitto MQTT Broker]
```

## Service Responsibilities

- `rest-api`: owns the simulation engine, drift controls, alarms, deviations, events, history, protocol mappings, REST endpoints, internal polling endpoints, and WebSocket live updates.
- `web-ui`: browses assets, tags, alarms, events, protocols, trends, and simulation controls.
- `opcua-server`: polls REST internal state and updates the OPC-UA namespace.
- `sparkplug-edge-node`: polls REST internal state and publishes Sparkplug-style MQTT JSON payloads.
- `mqtt-broker`: local Mosquitto broker with anonymous local access.
- `bacnet-server`: polls REST internal state and exposes HVAC/utilities through a demo-grade UDP BACnet-like path for Docker demos.

## Shared State Design

The REST API is authoritative. Protocol services do not run independent simulations. They poll `/internal/state/snapshot`, `/internal/state/tags`, `/internal/state/drifts`, and `/internal/state/protocol-mappings`.

## WebSocket Data Flow

The REST API ticks every second, updates tag values, evaluates drifts and alarms, stores rolling in-memory history, and broadcasts `/ws/live` payloads containing timestamp, site status, counts, tags, alarms, drifts, and recent events.

## Protocol Publishing Flow

OPC-UA writes variable values into `OpenFactoryDemoSite`. MQTT publishes NBIRTH/DBIRTH and DDATA messages under `spBv1.0/OpenFactory/#`. BACnet updates mapped cleanroom and utility objects every 1.5 seconds.

## Drift Control Flow

The UI and REST clients call drift endpoints. The simulation marks the scenario enabled, creates a drift event, then gradually moves affected tags toward target values. Disable starts recovery. Reset disables all drifts and restores affected tags to normal.
