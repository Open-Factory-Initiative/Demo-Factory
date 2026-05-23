from fastapi import APIRouter, Depends, HTTPException

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/assets", tags=["assets"])


@router.get("")
def list_assets(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.assets.values())


@router.get("/{asset_id}")
def get_asset(asset_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if asset_id not in sim.assets:
        raise HTTPException(status_code=404, detail="Asset not found")
    asset = sim.assets[asset_id]
    return {
        "asset": asset,
        "tags": [sim.tags[tag] for tag in asset.tags],
        "alarms": [alarm for alarm in sim.alarms.values() if alarm.asset_id == asset_id],
        "events": [event for event in sim.events if event.asset_id == asset_id],
        "drifts": [drift for drift in sim.drifts.values() if drift.asset_id == asset_id],
        "batches": [batch for batch in sim.batches if batch.asset_id == asset_id],
    }
