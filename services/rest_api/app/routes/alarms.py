from fastapi import APIRouter, Depends, HTTPException

from open_factory_sim import DemoFactorySimulation
from services.rest_api.app.dependencies import get_simulation

router = APIRouter(prefix="/api/v1/alarms", tags=["alarms"])


@router.get("")
def list_alarms(sim: DemoFactorySimulation = Depends(get_simulation)):
    return list(sim.alarms.values())


@router.get("/{alarm_id}")
def get_alarm(alarm_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if alarm_id not in sim.alarms:
        raise HTTPException(status_code=404, detail="Alarm not found")
    return sim.alarms[alarm_id]


@router.post("/{alarm_id}/ack")
def ack_alarm(alarm_id: str, sim: DemoFactorySimulation = Depends(get_simulation)):
    if alarm_id not in sim.alarms:
        raise HTTPException(status_code=404, detail="Alarm not found")
    return sim.ack_alarm(alarm_id)
