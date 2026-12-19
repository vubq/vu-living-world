// Lò rèn · bld005 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {sideWindows, pitchedRoof, arch} from "../../shared/building-parts.js?v=30";

export function create() {
  const stone = 0x7f8482, timber = 0x4d3522, plaster = 0xd8cdb6, roof = 0x4d545a, iron = 0x3b4249;
  return mergeColoredBoxes([
    // Stone base
    [0, 0.12, 0, 2.04, 0.24, 1.44, stone],
    // Left closed smithy house
    [-0.36, 0.708, -0.06, 1.24, 0.986, 1.24, plaster],
    ...arch(-0.36,0.19,0.58,0.615,0.974,timber,0x804930),
    [-0.36,0.143,0.713,0.642,0.146,0.264,stone],
    [-0.36,0.047,0.839,0.726,0.107,0.222,0xa69e92],
    ...part("Cửa sổ",sideWindows(0.622,0.766,-0.09,timber).map(([x,...args])=>[x-0.36,...args])),
    ...pitchedRoof(-0.36,1.209,-0.06,1.45,1.50,0.57,roof,0x353b48,plaster),
    // Open forge porch (right side) with wooden posts & awning
    [0.92, 0.56, 0.56, 0.10, 0.76, 0.10, timber],
    [0.92, 0.56, -0.56, 0.10, 0.76, 0.10, timber],
    [0.58, 0.96, 0.0, 0.86, 0.12, 1.32, 0x495056],
    // Stone furnace & chimney
    [0.54, 0.56, -0.34, 0.52, 0.76, 0.48, stone],
    [0.54, 1.32, -0.34, 0.34, 0.92, 0.34, 0x6d7270],
    ...[0.409,0.862].map(y=>[-0.36,y,0.673,0.51,0.046,0.035,iron]),
    [-0.36,1.166,0.60,1.235,0.074,0.148,timber],
    [-0.213, 0.576, 0.68, 0.06, 0.06, 0.045, 0xf7c559],
    ...[-0.92, 0.20].flatMap(x => [-0.62, 0.52].map(z => [x, 0.704, z, 0.155, 0.997, 0.17, timber])),
    [0.54,0.482,-0.094,0.297,0.336,0.033,0x452421],
    [0.54,0.414,-0.069,0.227,0.158,0.036,0xff9024],
    [0.54,0.395,-0.044,0.133,0.097,0.036,0xffdb69],
    [0.54, 1.76, -0.34, 0.42, 0.13, 0.42, stone],
    // Iron anvil & water quench trough
    [0.64, 0.30, 0.22, 0.26, 0.18, 0.16, iron],
    [0.64, 0.42, 0.22, 0.36, 0.10, 0.20, 0x5d6770],
    // Wooden barrels beside workshop
    ...[0.418,0.12].map(z=>profile(-1.093,z,[[-0.054,0.211,0.211,iron],[0.075,0.229,0.229,0x875e38],
      [0.106,0.247,0.247,iron],[0.193,0.257,0.257,0x955a30],
      [0.32,0.232,0.232,0x86512f],[0.351,0.236,0.236,iron],[0.401,0.218,0.218,0xa46b3a]],10)),
  ]);
}
