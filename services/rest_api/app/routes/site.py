from fastapi import APIRouter, Depends

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/site", tags=["site"])


@router.get("")
def get_site(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.site
