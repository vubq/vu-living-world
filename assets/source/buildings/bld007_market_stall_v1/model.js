// Quầy hàng · bld007 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";

const awnings = {red:0xc84336, blue:0x2e64a8};
function makeMarketStallGeometry(stripeHex) {
  const timber = 0x6f4d2e, cream = 0xf0e8d4;
  return mergeColoredBoxes([
    [0, 0.24, 0, 0.92, 0.44, 0.56, 0x8a653e],
    [-0.40, 0.58, -0.24, 0.08, 0.68, 0.08, timber],
    [0.40,  0.58, -0.24, 0.08, 0.68, 0.08, timber],
    [-0.40, 0.52, 0.22, 0.08, 0.54, 0.08, timber],
    [0.40,  0.52, 0.22, 0.08, 0.54, 0.08, timber],
      ...part("Bạt chợ", [
    ...Array.from({length:7},(_,i)=>{
        const x=(i-3)*0.15,c=i%2?cream:stripeHex;
        return profile(x,0,[[0.702,0.096,0.029,c,0,0.361],[0.752,0.151,0.028,c,0,0.361],
          [0.823,0.151,0.03,c,0,0.361],[0.861,0.151,0.062,c,0,0.22],
          [0.974,0.151,0.065,c,0,-0.296]],4);
      }),
    ]),
      ...part("Hoa quả", [
    ...Array.from({length:15},(_,i)=>{
        const c=[0xe55c33,0x8aae44,0xf2a138][i%3];
        return profile((i%5-2)*0.145,(Math.floor(i/5)-1)*0.136,
          [[0.441,0.069,0.069,c],[0.503,0.134,0.128,c],[0.565,0.08,0.08,c]],6);
      }),
    ]),
    [0,0.473,0.244,0.868,0.099,0.062,timber],
  ]);
}

export function create(variant="red"){return makeMarketStallGeometry(awnings[variant]);}
