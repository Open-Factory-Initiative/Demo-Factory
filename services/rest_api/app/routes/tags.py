from fastapi import APIRouter, Depends, HTTPException

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/tags", tags=["tags"])


@router.get("")
def list_tags(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.tags.values())


@router.get("/history")
def all_history(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.get_tag_history()


@router.get("/{tag_name}")
def get_tag(tag_name: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if tag_name not in sim.tags:
        raise HTTPException(status_code=404, detail="Tag not found")
    tag = sim.tags[tag_name]
    return {
        "value": tag,
        "definition": sim.tag_defs[tag_name],
        "mapping": sim.protocol_mappings[tag_name],
    }


@router.get("/{tag_name}/history")
def tag_history(tag_name: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if tag_name not in sim.tags:
        raise HTTPException(status_code=404, detail="Tag not found")
    return sim.get_tag_history(tag_name)
