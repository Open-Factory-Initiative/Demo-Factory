from fastapi import APIRouter, Depends

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/batches", tags=["batches"])


@router.get("")
def list_batches(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.batches


@router.get("/current")
def current_batch(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.batches[0]
