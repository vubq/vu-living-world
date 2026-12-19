// Nhà dân · bld001 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {crown} from "../../shared/foliage.js?v=30";
import {sideWindows, pitchedRoof, arch} from "../../shared/building-parts.js?v=30";

function makeCottageGeometry(variant = 0) {
  const stone = 0x888983, plaster = variant === 0 ? 0xe4dac4 : 0xdcccb0;
  const timber = 0x5c3825, oak=0x92613c;
  const roof = [0xc85437,0x496a80,0xd7963f][variant];
  const trim = [0x873121,0x344557,0xa7622d][variant];
  const rise = [0.765,0.64,0.716][variant];
  const x = 0.238;
  return mergeColoredBoxes([
    // Chân móng vát, nẹp chân tường và đà đỡ kèo.
    profile(0,0,[[-0.09,1.615,1.293,stone],[0.082,1.593,1.29,stone],
      [0.143,1.54,1.244,0xaaa596],[0.218,1.535,1.24,stone],[0.245,1.49,1.21,timber]],4),
    [0,0.721,0,1.458,1.008,1.166,plaster],
    ...pitchedRoof(0,1.231,0,1.735,1.516,rise,roof,trim,plaster),
    ...[-1,1].flatMap(side=>[
      [side*0.73,0.726,0.569,0.093,1.022,0.097,timber],
      [side*0.73,0.726,-0.569,0.093,1.022,0.097,timber],
      [0,1.153,side*0.594,1.545,0.108,0.107,timber],
      [side*0.735,0.961,0.39,0.07,0.413,0.065,timber,0.835],
      [side*0.735,0.961,-0.39,0.07,0.413,0.065,timber,-0.835],
      [side*0.745,1.116,0,0.076,0.078,1.276,timber],
      [side*0.751,0.464,0,0.068,0.061,1.212,oak],
      [side*0.764,1.41,0,0.085,0.249,0.244,timber,Math.PI/4],
      [side*0.818,1.41,0,0.041,0.158,0.158,0xffbd64,Math.PI/4],
      ...[-0.636,-0.32,0,0.32,0.636].map(cx=>[cx,1.169,side*0.643,0.069,0.082,0.194,timber,side*0.32]),
    ]),
    ...sideWindows(0.735,0.717,0,timber),
    // Giàn dây leo ôm góc, nhánh dài ngắn khác nhau giữa các nếp nhà.
    ...Array.from({length:13},(_,i)=>{
      const a=i*2.4, side=variant===2?-1:1;
      const x=side*(0.692+Math.sin(a)*0.072);
      return crown(x,1.139-i*0.048,Math.cos(a)*0.054-0.585,0.199-i*0.005,
        0.147,0x43633d,i%3?0x749444:0xb1be53);
    }),
    ...arch(x,0.163,0.593,0.576,1.011,timber,0x794123),
    ...[-1,1].flatMap(side=>[
      [x+side*0.137,0.563,0.678,0.025,0.701,0.019,0x60301f],
      [x+side*0.266,0.656,0.687,0.071,1.004,0.081,timber],
      [x+side*0.266,0.258,0.691,0.097,0.181,0.131,stone],
      [x+side*0.174,1.245,0.703,0.47,0.068,0.452,trim,0,0,-side*0.542],
      [x+side*0.266,1.019,0.738,0.045,0.29,0.051,oak,0.636],
      [-0.369+side*0.248,0.735,0.625,0.104,0.427,0.049,trim],
    ]),
    profile(x,0.685,[[1.117,0.636,0.36,plaster],[1.336,0.031,0.36,plaster]],4),
    [x,1.12,0.735,0.76,0.079,0.3,timber],
    [x,1.221,0.872,0.072,0.162,0.044,timber],
    [x,0.539,0.675,0.018,0.714,0.021,timber],
    [x+0.085,0.56,0.691,0.048,0.063,0.036,0xe8ab44],
    [x,0.14,0.687,0.556,0.146,0.22,0xb8af98],
    [x,0.053,0.819,0.619,0.092,0.177,stone],
    ...arch(-0.369,0.518,0.597,0.408,0.523,timber,0x395464),
    [-0.369,0.745,0.681,0.028,0.406,0.018,oak],
    [-0.369,0.782,0.681,0.346,0.029,0.018,oak],
    [-0.369,0.469,0.645,0.504,0.125,0.181,oak],
    ...[-1,0,1].map(i=>profile(-0.369+i*0.126,0.715,[
      [0.508,0.124,0.117,0x426834],[0.564,0.147,0.137,0x789743],
      [0.612,0.071,0.064,i===0?0xffca59:0xec7551]],6)),
    ...arch(0,0.469,-0.597,0.486,0.578,timber,0x496277,-1),
    [0,0.721,-0.686,0.036,0.458,0.026,oak],
    [0,0.794,-0.684,0.408,0.034,0.025,oak],
    ...[-1,1].map(side=>[side*0.474,0.745,-0.596,0.056,0.862,0.068,timber,0,0,side*0.47]),
    ...part("Ống khói",[profile(-0.50,-0.26,[[1.434,0.357,0.343,stone],[1.851,0.228,0.237,stone],
      [2.091,0.22,0.23,stone],[2.123,0.294,0.29,0xa8a59a],[2.185,0.292,0.293,stone]],4),
    [-0.5,2.189,-0.26,0.166,0.018,0.163,0x513633]]),
  ]);
}

export function create(variant=0){return makeCottageGeometry(Number(variant));}
