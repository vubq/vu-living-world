// Đèn đường · prp009 v1
import {mergeBoxes as mergeColoredBoxes} from "../../shared/forms.js?v=30";

export function create() {
  return mergeColoredBoxes([
    [0, 0.08, 0, 0.24, 0.16, 0.24, 0x7d827e],
    [0, 0.56, 0, 0.09, 0.92, 0.09, 0x523721],
    [0.16, 0.98, 0, 0.34, 0.08, 0.08, 0x523721],
  ]);
}
