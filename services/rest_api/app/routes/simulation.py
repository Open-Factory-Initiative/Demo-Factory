from fastapi import APIRouter, Depends, HTTPException

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/simulation", tags=["simulation"])


@router.get("/status")
def status(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.snapshot()


@router.post("/reset")
def reset(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.reset_simulation()


@router.post("/excursion/environmental")
def environmental_excursion(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.trigger_environmental_excursion()


@router.post("/alarm/bioreactor")
def bioreactor_alarm(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.trigger_bioreactor_alarm()


@router.get("/drifts")
def list_drifts(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.drifts.values())


@router.get("/drifts/{drift_id}")
def get_drift(drift_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if drift_id not in sim.drifts:
        raise HTTPException(status_code=404, detail="Drift scenario not found")
    return sim.drifts[drift_id]


@router.post("/drifts/{drift_id}/enable")
def enable_drift(drift_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if drift_id not in sim.drifts:
        raise HTTPException(status_code=404, detail="Drift scenario not found")
    return sim.enable_drift(drift_id)


@router.post("/drifts/{drift_id}/disable")
def disable_drift(drift_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if drift_id not in sim.drifts:
        raise HTTPException(status_code=404, detail="Drift scenario not found")
    return sim.disable_drift(drift_id)


@router.post("/drifts/{drift_id}/toggle")
def toggle_drift(drift_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if drift_id not in sim.drifts:
        raise HTTPException(status_code=404, detail="Drift scenario not found")
    return sim.toggle_drift(drift_id)


@router.post("/drifts/enable-demo")
def enable_demo(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.enable_demo_drifts()


@router.post("/drifts/disable-all")
def disable_all(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.disable_all_drifts()


@router.post("/drifts/reset-all")
def reset_all(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.reset_all_drifts()


@router.post("/drift/start")
def drift_start_alias(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.enable_demo_drifts()


@router.post("/drift/stop")
def drift_stop_alias(sim: DemoFactorySimulation = Depends(get_simulation)):
    return sim.disable_all_drifts()
