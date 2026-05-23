from open_factory_sim import DemoFactorySimulation


def test_all_drift_scenarios_exist():
    sim = DemoFactorySimulation()
    assert set(sim.drifts) == {
        "BR101_TEMPERATURE_DRIFT",
        "BR101_PH_DRIFT",
        "BR101_DO_DRIFT",
        "WFI201_CONDUCTIVITY_DRIFT",
        "WFI201_TOC_DRIFT",
        "CR01_DIFFERENTIAL_PRESSURE_DRIFT",
        "CR01_HUMIDITY_DRIFT",
        "FL401_REJECT_RATE_DRIFT",
    }


def test_enable_disable_and_multiple_drifts():
    sim = DemoFactorySimulation()
    sim.enable_drift("BR101_TEMPERATURE_DRIFT")
    sim.enable_drift("CR01_HUMIDITY_DRIFT")
    assert sim.drifts["BR101_TEMPERATURE_DRIFT"].enabled is True
    assert sim.drifts["CR01_HUMIDITY_DRIFT"].enabled is True
    sim.disable_drift("BR101_TEMPERATURE_DRIFT")
    assert sim.drifts["BR101_TEMPERATURE_DRIFT"].enabled is False
    assert sim.drifts["CR01_HUMIDITY_DRIFT"].enabled is True


def test_drift_value_direction_and_recovery():
    sim = DemoFactorySimulation()
    sim.enable_drift("BR101_PH_DRIFT")
    start = sim.tags["BR101.pHPV"].value
    for _ in range(4):
        sim.tick()
    drifted = sim.tags["BR101.pHPV"].value
    assert drifted < start
    sim.disable_drift("BR101_PH_DRIFT")
    for _ in range(4):
        sim.tick()
    assert sim.tags["BR101.pHPV"].value > drifted


def test_reset_all_disables_every_drift():
    sim = DemoFactorySimulation()
    sim.enable_demo_drifts()
    assert any(drift.enabled for drift in sim.drifts.values())
    sim.reset_all_drifts()
    assert all(not drift.enabled for drift in sim.drifts.values())


def test_drift_events_created_on_enable_disable():
    sim = DemoFactorySimulation()
    sim.enable_drift("WFI201_TOC_DRIFT")
    sim.disable_drift("WFI201_TOC_DRIFT")
    messages = [event.message for event in sim.events]
    assert "Drift scenario enabled." in messages
    assert "Drift scenario disabled; recovery started." in messages
