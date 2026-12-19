import { part, mergeBoxes as mergeColoredBoxes, profile } from "./forms.js?v=30";

export function crown(x, y, z, w, h, color, light) {
  return profile(x,z,[
    [y - h * 0.46, w*0.62, w*0.57, color],
    [y - h * 0.18, w, w*0.88, color],
    [y + h * 0.17, w*0.94, w*0.84, color, -0.03],
    [y + h * 0.48, w*0.48, w*0.44, light, -0.055, 0.03],
  ], 7);
}

// Nhánh và rễ xòe theo cùng góc, phần gốc loe sát mặt đất.
export function trunk(height, spread) {
  const bark=0x60392e, light=0x925533;
  const parts=[profile(0,0,[[-0.11,0.35,0.34,bark],[0.21,0.213,0.212,bark],
    [height*0.58,0.167,0.174,0x76422b,-0.053,0.036],[height,0.073,0.083,light,0.034]],8)];
  for(let i=0;i<5;i++){
    const a=i*2.4, x=Math.cos(a), z=Math.sin(a);
    parts.push(profile(0,0,[[-0.034,0.147,0.141,bark,x*0.265,z*0.265],
      [0.108,0.131,0.137,bark,x*0.131,z*0.131],[0.345,0.068,0.067,light,x*0.057-0.027,z*0.057]],5));
    if(spread) parts.push(profile(0,0,[[height*0.4,0.099,0.105,bark,-0.032],
      [height*0.64,0.104,0.105,light,x*spread*0.65,z*spread*0.65],
      [height*(0.81+i*0.04),0.044,0.046,light,x*spread,z*spread]],6));
  }
  return part("Thân và cành",parts);
}

// Từng cụm lá có vùng khuất sáng, phiến ngoài và chồi non sát mép.
export function canopy(x,y,z,r,deep,mid,hi) {
  const parts=[crown(x,y,z,r*1.55,r*1.28,deep,mid)];
  for(let i=0;i<7;i++){
    const a=i*2.4+y*3, dx=Math.cos(a)*r, dz=Math.sin(a)*r;
    const h=y+Math.sin(i*4)*r*0.23, w=r*(0.74+0.21*Math.cos(i*2));
    parts.push(crown(x+dx*0.58,h,z+dz*0.57,w,w*0.8,i%2?deep:mid,mid));
    parts.push(crown(x+dx*0.64,h+0.22*r,z+dz*0.6,w*0.74,w*0.48,mid,hi));
  }
  parts.push(crown(x-0.06,y+r*0.37,z,r*1.24,r*0.75,mid,hi));
  return part("Tán lá",parts);
}

export function meadow(theme,bloom) {
  const parts=[];
  for(let i=0;i<13;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=0.015+0.009*i;
    const height=0.113+0.081*Math.cos(i*7);
    parts.push(profile(x*r,z*r,[[-0.032,0.048,0.055,theme.forestA],
      [0.074,0.053,0.039,theme.grassC,0.023*x,0.023*z],
      [0.085+height*0.54,0.005,0.004,i%2?theme.grassA:theme.grassSpeck,x*0.087,z*0.087]],4));
    if(!bloom)parts.at(-1).part=i<6?"Lõi cỏ":"Vành ngoài";
    if(bloom && i%4===0){
      const y=0.142+0.082*Math.abs(x);
      parts.push(profile(x*r,z*r,[[0,0.019,0.02,theme.forestA],[y,0.013,0.014,theme.grassC],
        [y+0.018,0.093,0.099,bloom],[y+0.043,0.056,0.062,bloom],[y+0.054,0.028,0.027,0xffb631]],6));
      parts.at(-1).part="Hoa";
    }
  }
  return mergeColoredBoxes(parts,"Cỏ");
}
