from open_factory_sim import DemoFactorySimulation


def test_asset_and_tag_model_validation():
    sim = DemoFactorySimulation()
    assert sim.site.name == "Open Factory Demo Site"
    assert "BR-101" in sim.assets
    assert sim.tags["BR101.TemperaturePV"].unit == "degC"
    assert len(sim.protocol_mappings) == len(sim.tags)
