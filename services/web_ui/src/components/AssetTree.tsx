import type { Asset } from "../types/api";

type Props = {
  assets: Asset[];
  selected: string;
  onSelect: (assetId: string) => void;
};

const AREA_ORDER = ["Upstream", "Utilities", "HVAC", "Packaging"];

export function AssetTree({ assets, selected, onSelect }: Props) {
  const areas = AREA_ORDER.filter((area) => assets.some((asset) => asset.area === area));
  return (
    <aside className="panel asset-tree">
      <h3>Factory Hierarchy</h3>
      <p className="small">Browse simulated assets by manufacturing area.</p>
      {areas.map((area) => (
        <div key={area} className="tree-area">
          <strong>{area} <span>{assets.filter((asset) => asset.area === area).length}</span></strong>
          {assets.filter((asset) => asset.area === area).map((asset) => (
            <button key={asset.asset_id} className={selected === asset.asset_id ? "selected" : ""} onClick={() => onSelect(asset.asset_id)}>
              <span>{asset.asset_id}</span>
              <small>{asset.equipment_type}</small>
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}
