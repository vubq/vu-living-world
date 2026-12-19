// Cối xay gió · bld006 v1
import {mergeBoxes as mergeColoredBoxes, profile, alongZ} from "../../shared/forms.js?v=30";
import {sideWindows, arch} from "../../shared/building-parts.js?v=30";

export function create() {
  const stone = 0xa6a9a2, wood = 0x7a5738, roof = 0xa44d31;
  return mergeColoredBoxes([
    profile(0,0,[[0,1.16,1.16,stone],[0.80,1.02,1.02,stone],[0.92,1.06,1.06,wood],
      [0.94,0.99,0.99,wood],[1.63,0.85,0.85,0xe3d5bd],[2.09,0.78,0.78,wood],
      [2.16,1.07,1.07,0x673421],[2.54,0.24,0.24,roof]],12),
    ...sideWindows(0.46,1.26,0,wood),
    ...arch(0,0.053,0.526,0.503,0.843,0x4b3026,wood),
    ...Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6;
      return [0.414*Math.sin(a),1.273,0.414*Math.cos(a),0.056,0.795,0.053,wood,-0.091,a];
    }),
    profile(0,0,[[1.572,0.924,0.924,wood],[1.65,0.907,0.907,wood],
      [1.678,0.902,0.902,0xb78045],[1.728,0.868,0.868,0x56342b]],12),
  ]);
}

export function makeWindmillSailsGeometry() {
  const wood = 0x5c3e26, cloth = 0xefe6cf;
  return mergeColoredBoxes([
    [0, 0, -0.03, 0.18, 0.18, 0.35, wood],
    [0, 0.72, 0.06, 0.08, 1.44, 0.05, wood],
    [0, -0.72, 0.06, 0.08, 1.44, 0.05, wood],
    [0.72, 0, 0.06, 1.44, 0.08, 0.05, wood],
    [-0.72, 0, 0.06, 1.44, 0.08, 0.05, wood],
    alongZ([[0.032,0.328,0.328,wood],[0.177,0.225,0.225,0x945332],[0.229,0.12,0.12,0xe8b357]]),
    ...[0,1,2,3].flatMap(i=>{
      const a=i*Math.PI/2, dx=Math.cos(a),dy=Math.sin(a);
      function slat(x,y,w,h,z,color) {
        return [dx*x-dy*y,dy*x+dx*y,z,w,h,0.029,color,0,0,a];
      }
      return [slat(0.166,0.872,0.277,0.949,0.055,cloth),slat(0.291,0.858,0.035,1.114,0.081,wood),
        slat(0.16,1.316,0.273,0.053,0.079,0xb75034),
        ...Array.from({length:8},(_,j)=>slat(0.151,0.331+j*0.15,0.352,0.029,0.108,0x99633c))];
    }),
  ]);
}
