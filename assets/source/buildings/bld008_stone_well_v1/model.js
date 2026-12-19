// Giếng làng · bld008 v1
import {mergeBoxes as mergeColoredBoxes, profile, alongX} from "../../shared/forms.js?v=30";
import {pitchedRoof} from "../../shared/building-parts.js?v=30";

export function create() {
  const stone = 0x949891, roof = 0x7b4c30, timber = 0x5c3e26;
  return mergeColoredBoxes([
    profile(0,0,[[0,0.70,0.70,stone],[0.36,0.66,0.66,stone],[0.38,0.76,0.76,0xb1ae9e],[0.44,0.76,0.76,stone]]),
    profile(0,0,[[0.431,0.581,0.581,stone],[0.453,0.581,0.581,0x356373]],10),
    alongX([[-0.124,0.126,0.126,timber,0.796],[0.124,0.126,0.126,0xca9857,0.796]]),
    [-0.30, 0.68, 0, 0.09, 0.56, 0.09, timber],
    [0.30,  0.68, 0, 0.09, 0.56, 0.09, timber],
    [0, 0.80, 0, 0.72, 0.08, 0.08, timber],
    [0, 0.62, 0, 0.035, 0.36, 0.035, 0xb3935a],
    ...pitchedRoof(0,0.92,0,0.91,0.80,0.32,roof,timber,timber),
  ]);
}
