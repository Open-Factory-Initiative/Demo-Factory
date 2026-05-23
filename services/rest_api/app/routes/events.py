from fastapi import APIRouter, Depends

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/events", tags=["events"])


@router.get("")
def list_events(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.events)
