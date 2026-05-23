from fastapi import APIRouter, Depends, HTTPException

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/internal/state", tags=["internal"])


@router.get("/snapshot")
def snapshot(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.snapshot()


@router.get("/tags")
def tags(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.tags


@router.get("/tags/{tag_name}")
def tag(tag_name: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if tag_name not in sim.tags:
        raise HTTPException(status_code=404, detail="Tag not found")
    return sim.tags[tag_name]


@router.get("/drifts")
def drifts(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.drifts.values())


@router.get("/protocol-mappings")
def mappings(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.protocol_mappings.values())
