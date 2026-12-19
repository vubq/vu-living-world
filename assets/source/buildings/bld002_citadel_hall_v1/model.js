// Đại sảnh · bld002 v1
import {mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {sideWindows, pitchedRoof, arch} from "../../shared/building-parts.js?v=30";

export function create() {
  const stone1 = 0xa8aca4, stone2 = 0x8d928c, roof = 0xca5033, roofDark = 0x913422, gold = 0xd9b24c, slate = 0x4e5863;
  return mergeColoredBoxes([
    // Grand stepped stone plinth
    [0, 0.16, 0, 2.50, 0.32, 2.10, stone2],
    // Main nave stone hall
    [0, 0.86, 0, 2.24, 1.12, 1.76, stone1],
    // Gable front porch & arched wooden portal
    [0, 0.68, 0.96, 0.92, 0.82, 0.36, stone1],
    ...arch(0,0.225,1.155,0.659,1.032,slate,0x754328),
    ...sideWindows(1.12, 0.91, -0.39, slate),
    ...sideWindows(1.12, 0.91, 0.38, slate),
    ...[-1, 1].flatMap(side => [
      [side * 1.06, 0.86, 0.83, 0.20, 1.14, 0.24, stone2],
      [side * 1.06, 0.42, 0.83, 0.28, 0.28, 0.31, slate],
      [side * 0.73, 0.95, 0.895, 0.28, 0.73, 0.06, 0x244862],
      [side * 0.73, 0.94, 0.93, 0.11, 0.20, 0.03, gold, 0, 0, 0.78],
      [side * 0.73, 0.60, 0.93, 0.28, 0.06, 0.04, gold],
      [side * 0.336, 0.66, 1.15, 0.105, 0.891, 0.13, stone2],
      [side * 0.21, 1.41, 1.02, 0.62, 0.12, 0.54, roofDark, 0, 0, -side * 0.56],
    ]),
    [0, 1.18, 1.02, 0.76, 0.31, 0.40, stone1],
    [0, 1.284, 1.02, 1.067, 0.087, 0.532, slate],
    [0, 0.175, 1.21, 0.83, 0.16, 0.30, stone1],
    [0, 0.07, 1.37, 0.98, 0.10, 0.25, stone2],
    [0, 1.37, 0, 2.38, 0.13, 1.91, 0x74432c],
    // Hai cửa áp mái nằm sâu trong sườn ngói.
    ...[-1,1].flatMap(i=>[
      profile(i*0.723,0.557,[[1.493,0.456,0.513,stone1],[1.922,0.452,0.519,stone1],
        [2.124,0.031,0.516,stone1]],4),
      ...arch(i*0.723,1.651,0.819,0.279,0.359,slate,0xf5bf65),
      [i*0.723,1.822,0.905,0.031,0.249,0.027,slate],
      ...[-1,1].map(j=>[i*0.723+j*0.143,2.01,0.546,0.401,0.086,0.724,0x344961,0,0,-j*0.73]),
      [i*0.723,2.182,0.546,0.081,0.078,0.752,gold],
    ]),
    ...pitchedRoof(0,1.48,0,2.50,2.05,0.90,roof,roofDark,stone1),
    ...[-1,1].flatMap(side => [
      [side*0.113,0.614,1.244,0.21,0.74,0.036,0x77422c],
      [side*0.061,0.59,1.27,0.045,0.075,0.035,gold],
      [side*0.18,0.93,1.265,0.154,0.037,0.038,slate],
      [side*1.144,1.75,0,0.052,0.32,0.29,slate],
      [side*1.175,1.75,0,0.02,0.21,0.16,0xf7b558],
      [side*1.19,1.75,0,0.021,0.25,0.032,roofDark],
    ]),
    // Side bell / spire tower
    [-0.86, 1.62, -0.52, 0.76, 1.96, 0.76, stone2],
    profile(-0.86,-0.52,[[2.54,0.93,0.93,slate],[2.67,0.96,0.96,0x28364b],
      [3.04,0.54,0.54,slate],[3.57,0.095,0.095,0x354460]],4),
    [-0.86, 3.68, -0.52, 0.12, 0.28, 0.12, gold],
    // Golden guild emblem above door
    [0, 1.394, 1.26, 0.17, 0.17, 0.06, gold, 0, 0, Math.PI / 4],
    [-0.86, 2.51, -0.52, 0.85, 0.08, 0.85, gold],
    [-0.86, 2.32, -0.13, 0.19, 0.28, 0.06, 0x323044],
    [-0.47, 2.32, -0.52, 0.06, 0.28, 0.19, 0x323044],
  ]);
}
