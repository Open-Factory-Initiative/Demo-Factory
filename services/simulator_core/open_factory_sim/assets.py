from __future__ import annotations

from .models import Asset, Site


def build_site() -> Site:
    return Site(
        areas={
            "Upstream": ["BR-101"],
            "Utilities": ["WFI-201", "CSG-301", "PW-101"],
            "HVAC": ["CR-01"],
            "Packaging": ["FL-401"],
        }
    )


def build_assets() -> dict[str, Asset]:
    return {
        "BR-101": Asset(
            asset_id="BR-101",
            name="Bioreactor 101",
            area="Upstream",
            equipment_type="Single-use stirred tank bioreactor",
            description="Simulated upstream bioreactor with temperature, pH, dissolved oxygen, agitation, batch, recipe, and alarm context.",
        ),
        "WFI-201": Asset(
            asset_id="WFI-201",
            name="WFI Distribution Loop",
            area="Utilities",
            equipment_type="Clean utility loop",
            description="Water-for-injection loop with temperature, conductivity, TOC, pressure, flow, sanitization, and quality status.",
        ),
        "CSG-301": Asset(
            asset_id="CSG-301",
            name="Clean Steam Generator",
            area="Utilities",
            equipment_type="Clean steam generator",
            description="Clean steam generator with pressure, temperature, and alarm telemetry.",
        ),
        "PW-101": Asset(
            asset_id="PW-101",
            name="Purified Water Tank",
            area="Utilities",
            equipment_type="Purified water storage",
            description="Purified water tank with level, temperature, and conductivity.",
        ),
        "CR-01": Asset(
            asset_id="CR-01",
            name="Grade C Cleanroom",
            area="HVAC",
            equipment_type="Controlled cleanroom environment",
            description="Cleanroom environmental monitoring with temperature, humidity, differential pressure, door, particle, and alarm state.",
        ),
        "FL-401": Asset(
            asset_id="FL-401",
            name="Filling and Packaging Line",
            area="Packaging",
            equipment_type="Filling, vision, labeling, and packaging line",
            description="PackML-style line model with throughput, reject count, vision inspection, label verification, lot, and alarm state.",
        ),
    }
