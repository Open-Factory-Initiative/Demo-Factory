from fastapi import APIRouter, Depends

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/protocols", tags=["protocols"])


@router.get("/status")
def status(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.protocol_status()


@router.get("/mappings")
def mappings(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.protocol_mappings.values())
