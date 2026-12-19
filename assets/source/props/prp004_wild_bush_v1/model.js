// Bụi rậm · prp004 v1
import {part, mergeBoxes as mergeColoredBoxes} from "../../shared/forms.js?v=30";
import {canopy} from "../../shared/foliage.js?v=30";

export function create(theme) {
  const leaves=canopy(0,0.216,0,0.334,theme.oakDeep,theme.oakMid,theme.oakHi);
  part("Lõi và ngọn",[leaves[0],leaves.at(-1)]);
  return mergeColoredBoxes(leaves);
}
