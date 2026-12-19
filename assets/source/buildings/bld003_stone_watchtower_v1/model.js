// Tháp canh · bld003 v1
import {part, mergeBoxes as mergeColoredBoxes, profile, alongX} from "../../shared/forms.js?v=30";
import {canopy} from "../../shared/foliage.js?v=30";

export function create() {
  const stone = 0x8e938d, timber = 0x6b4b2e, roof = 0xa44d31;
  return mergeColoredBoxes([
    profile(0,0,[[-0.066,1.086,1.086,stone],[0.162,1.049,1.049,stone],
      [0.239,0.953,0.953,0xada995],[0.692,0.907,0.907,stone]],4),
    ...[-1,1].flatMap(i=>[-1,1].flatMap(j=>[
      [0.236*i,1.318,0.382*j,0.085,0.503,0.078,timber,0,0,i*0.665],
      [0.382*i,1.318,0.236*j,0.078,0.503,0.085,timber,-j*0.665],
    ])),
    // Timber scaffold legs
    [-0.36, 1.14, 0.36, 0.14, 0.84, 0.14, timber],
    [0.36, 1.14, 0.36, 0.14, 0.84, 0.14, timber],
    [-0.36, 1.14, -0.36, 0.14, 0.84, 0.14, timber],
    [0.36, 1.14, -0.36, 0.14, 0.84, 0.14, timber],
    // Bốn trụ đỡ mái, xuyên sàn chòi canh.
    ...[-0.44, 0.44].flatMap(x => [-0.44, 0.44].map(z => [x, 1.90, z, 0.09, 0.60, 0.09, timber])),
    [0, 0.72, 0, 1.02, 0.10, 1.02, 0xbcb6a0],
    [0, 2.14, 0, 1.16, 0.085, 1.16, 0x663723],
    // Observation platform & parapet
    [0, 1.58, 0, 1.18, 0.14, 1.18, 0x84603c],
    [0, 1.76, 0.54, 1.18, 0.24, 0.10, timber],
    [0, 1.76, -0.54, 1.18, 0.24, 0.10, timber],
    [0.54, 1.76, 0, 0.10, 0.24, 1.02, timber],
    [-0.54, 1.76, 0, 0.10, 0.24, 1.02, timber],
    // Roof canopy + red banner flag
      ...part("Mái và cờ", [
    profile(0,0,[[2.16,1.36,1.36,0x663723],[2.26,1.38,1.38,0x823322],
        [2.53,0.58,0.58,roof],[2.70,0.16,0.16,roof]],4),
      [0, 2.86, 0, 0.06, 0.56, 0.06, 0x3b2819],
      alongX([[0,0.247,0.036,0x942b1b,2.976],[0.128,0.221,0.032,0xc83e36,2.987,0.053],
        [0.316,0.127,0.029,0xac2722,2.939,-0.032],[0.501,0.012,0.017,0xed573a,2.986,0.056]],4),
    ]),
  ]);
}
