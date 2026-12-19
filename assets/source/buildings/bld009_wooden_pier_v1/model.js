// Cầu cảng · bld009 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";

export function create() {
  const plank = 0x94714a, post = 0x5c4028;
  const boxes = [
    ...[-1,1].flatMap(i=>[
      [i*0.414,0.41,-0.424,0.04,0.043,0.844,0xc7995a],
      [i*0.414,0.387,0.424,0.04,0.043,0.844,0xc7995a],
    ]),
    profile(-0.201,-0.274,[[0.22,0.199,0.199,post],[0.264,0.24,0.24,0x37404b],
      [0.388,0.265,0.265,plank],[0.495,0.233,0.233,0x9b6437],[0.521,0.232,0.232,0x42485a],
      [0.54,0.212,0.212,plank]],10),
  ];
  for (let i = -5; i <= 5; i++) {
    boxes.push(...part("Ván cầu", [[0, 0.18, i * 0.20, 0.96, 0.10, 0.186, i % 2 === 0 ? plank : 0x85633e]]));
  }
  for (const sx of [-0.42, 0.42]) {
    boxes.push([sx, 0.11, 0, 0.10, 0.10, 2.18, post]);
    for (const sz of [-0.84, 0.0, 0.84]) {
      boxes.push(profile(sx,sz,[[-0.367,0.122,0.122,post],[0.325,0.128,0.128,post],
        [0.375,0.144,0.144,0xd3a873],[0.426,0.147,0.147,0xb28758],[0.476,0.12,0.12,post],
        [0.489,0.099,0.099,0xc19768]],8));
    }
  }
  return mergeColoredBoxes(boxes);
}
