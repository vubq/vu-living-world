// Sồi cổ thụ · prp001 v1
import {mergeBoxes as mergeColoredBoxes} from "../../shared/forms.js?v=30";
import {trunk, canopy} from "../../shared/foliage.js?v=30";

export function create({oakDeep:d,oakMid:m,oakHi:h}) {
  return mergeColoredBoxes([...trunk(1.21,0.51),
    ...canopy(-0.425,1.086,0.116,0.495,d,m,h),
    ...canopy(0.332,1.259,-0.257,0.546,d,m,h),
    ...canopy(0.23,1.18,0.398,0.394,d,m,h),
    ...canopy(-0.083,1.558,-0.054,0.552,d,m,h)]);
}
