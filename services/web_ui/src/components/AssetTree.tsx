import type { Asset } from "../types/api";

type Props = {
  assets: Asset[];
  selected: string;
  onSelect: (assetId: string) => void;
};

const AREA_ORDER = ["Upstream", "Utilities", "HVAC", "Packaging"];

export function AssetTree({ assets, selected, onSelect }: Props) {
  return (
    <aside className="panel asset-tree">
      <h3>Open Factory Demo Site</h3>
      {AREA_ORDER.map((area) => (
        <div key={area} className="tree-area">
          <strong>{area}</strong>
          {assets.filter((asset) => asset.area === area).map((asset) => (
            <button key={asset.asset_id} className={selected === asset.asset_id ? "selected" : ""} onClick={() => onSelect(asset.asset_id)}>
              {asset.asset_id}
            </button>
          ))}
        </div>
      ))}
    </aside>
  );
}
