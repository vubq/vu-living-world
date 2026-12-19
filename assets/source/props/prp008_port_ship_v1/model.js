// Thuyền buồm · prp008 v1
import {part, mergeBoxes as mergeColoredBoxes, profile, alongX, alongZ} from "../../shared/forms.js?v=30";

const sails = {blue:0x2a5ca8, red:0xb8382e, gold:0xd4a438, green:0x2e8268};
export const shipVariants = Object.keys(sails);
function makeShipGeometry(stripeHex) {
  const hull = 0x6b472b, deck = 0x8f663f, mast = 0x4b311d, cream = 0xf4ecda;
  return mergeColoredBoxes([
    // Quá giang, sống tàu và boong đều theo cùng đường cong mạn.
    ...[0,1,2,3].map(i=>alongZ([
      [-0.812,0.403,0.417,hull,0.229],[-0.55,0.646,0.324,hull,0.134],
      [-0.152,0.748,0.309,hull,0.117],[0.33,0.677,0.328,hull,0.124],
      [0.756,0.356,0.346,hull,0.193],[1.011,0.043,0.283,hull,0.326],
    ].map(([z,w,h,c,y])=>i===0?[z,w,h,c,y]:
      [z,w*(i===1?1.016:i===2?0.94:0.872),[0,0.053,0.086,0.024][i],
        [hull,0xb67a3c,0x512c23,0xbb8951][i],y+h*0.5+[0,-0.072,-0.022,0.024][i]]),8)),
      ...part("Cột buồm", [
    profile(0,0.055,[[0.203,0.105,0.105,mast],[1.534,0.044,0.044,mast],[1.612,0.041,0.041,0xf9c55a]]),
      alongX([[-0.598,0.045,0.044,mast,1.298,0.108],[0,0.066,0.063,mast,1.298,0.108],
        [0.598,0.045,0.044,mast,1.298,0.108]]),
    ]),
      ...part("Cánh buồm", [
    ...Array.from({length:7},(_,i)=>{
        const x=(i-3)*0.14, c=i%2?cream:stripeHex;
        return profile(x,0.11,[[0.486,0.146,0.034,c,0,0.079],[0.715,0.146,0.034,c,0,0.211],
          [0.954,0.146,0.034,c,0,0.194],[1.29,0.146,0.034,c]],4);
      }),
    ]),
    ...[-1,1].flatMap(i=>[
      [i*0.147,0.798,0.045,0.016,1.046,0.017,mast,0,0,i*0.285],
      profile(i*0.156,-0.537,[[0.296,0.186,0.197,deck],[0.521,0.171,0.169,0xb67b47],
        [0.549,0.161,0.159,mast]],8)]),
      ...part("Cờ", [
    alongZ([[-0.509,0.022,0.013,0xc33934,1.438,0.083],[-0.211,0.032,0.139,0xef5e39,1.508,-0.042],
        [0.069,0.026,0.156,0xb63631,1.471]]),
    ]),
  ]);
}

export function create(variant="blue"){return makeShipGeometry(sails[variant]);}
