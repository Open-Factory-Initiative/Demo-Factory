from typing import Any

from fastapi import APIRouter, Depends

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/deviations", tags=["deviations"])


@router.get("")
def list_deviations(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.deviations.values())


@router.post("")
def create_deviation(payload: dict[str, Any], sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.create_deviation(payload)
