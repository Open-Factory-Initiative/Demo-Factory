from open_factory_sim import DemoFactorySimulation


def test_normal_ranges_and_alarm_generation():
    sim = DemoFactorySimulation()
    for _ in range(3):
        sim.tick()
    assert sim.tags["BR101.TemperaturePV"].quality == "Good"
    sim.trigger_bioreactor_alarm()
    assert sim.tags["BR101.AlarmActive"].value is True
    assert any(alarm.asset_id == "BR-101" for alarm in sim.alarms.values())


def test_reset_clears_drift_and_returns_values_to_normal():
    sim = DemoFactorySimulation()
    sim.enable_drift("BR101_TEMPERATURE_DRIFT")
    for _ in range(5):
        sim.tick()
    assert sim.tags["BR101.TemperaturePV"].value > 37.0
    sim.reset_all_drifts()
    assert not any(drift.enabled for drift in sim.drifts.values())
    assert sim.tags["BR101.TemperaturePV"].value == 37.0


def test_event_creation():
    sim = DemoFactorySimulation()
    before = len(sim.events)
    sim.enable_drift("CR01_DIFFERENTIAL_PRESSURE_DRIFT")
    assert len(sim.events) == before + 1


def test_boolean_tags_remain_booleans_across_ticks_and_scenarios():
    sim = DemoFactorySimulation()
    boolean_tags = [
        "BR101.FoamDetected",
        "BR101.AlarmActive",
        "WFI201.SanitizationActive",
        "CSG301.AlarmActive",
        "CR01.DoorOpen",
        "CR01.EnvironmentalAlarm",
        "FL401.AlarmActive",
    ]

    for _ in range(10):
        sim.tick()

    sim.trigger_environmental_excursion()
    sim.trigger_bioreactor_alarm()
    sim.reset_all_drifts()

    for tag_name in boolean_tags:
        assert isinstance(sim.tags[tag_name].value, bool), tag_name
