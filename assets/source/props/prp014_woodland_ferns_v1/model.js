// Dương xỉ và nấm · prp014 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";

export function create(th) {
  // Dương xỉ và nấm dưới chân cây, tránh phần dốc xuống mặt nước.
  return mergeColoredBoxes([
      ...part("Dương xỉ", [
    ...Array.from({length:8},(_,j)=>{
        const x=Math.cos(j*2.4),z=Math.sin(j*2.4);
        return profile(0,0,[[0.006,0.023,0.033,th.forestB],[0.109,0.096,0.067,th.oakMid,x*0.074,z*0.074],
          [0.167+j%3*0.034,0.012,0.017,th.oakHi,x*0.182,z*0.175]],5);
      }),
    ]),
      ...part("Nấm", [
    ...[0,1,2].map(j=>{
        const h=0.128-j*0.027;
        return profile(0.121+j*0.063,-0.153+j*0.09,[[0,0.039,0.035,0xf4deb4],[h,0.034,0.036,0xffdfb8],
          [h+0.012,0.143-j*0.016,0.139-j*0.016,0xf6b482],[h+0.059,0.088,0.076,0xbc3b2d],
          [h+0.074,0.045,0.031,0xf28b45]],7);
      }),
    ]),
  ]);
}
