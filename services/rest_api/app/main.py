from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.encoders import jsonable_encoder
from fastapi.middleware.cors import CORSMiddleware

from services.rest_api.app.dependencies import get_simulation
from services.rest_api.app.routes import alarms, assets, batches, deviations, events, health, internal, protocols, simulation, site, tags
from services.rest_api.app.websocket_manager import WebSocketManager

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s service=%(name)s message=%(message)s",
)
logger = logging.getLogger("openfactory.rest-api")
manager = WebSocketManager()


async def tick_loop() -> None:
    sim = get_simulation()
    while True:
        snapshot = sim.tick()
        await manager.broadcast_json(jsonable_encoder(snapshot))
        logger.info(
            "simulation_tick",
            extra={
                "service": "rest-api",
                "asset_id": "SITE",
                "tag_name": "*",
                "value": len(snapshot["tags"]),
                "quality": "Good",
                "protocol": "REST/WebSocket",
            },
        )
        await asyncio.sleep(1.0)


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(tick_loop())
    yield
    task.cancel()


app = FastAPI(
    title="Open Factory Demo Factory API",
    description="Authoritative simulation API for the non-GxP Open Factory Demo Site.",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in [
    health.router,
    site.router,
    assets.router,
    tags.router,
    alarms.router,
    batches.router,
    deviations.router,
    events.router,
    simulation.router,
    protocols.router,
    internal.router,
]:
    app.include_router(router)


@app.websocket("/ws/live")
async def live(websocket: WebSocket) -> None:
    await manager.connect(websocket)
    try:
        await websocket.send_json(jsonable_encoder(get_simulation().snapshot()))
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        await manager.disconnect(websocket)
