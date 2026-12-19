import { part, mergeBoxes as mergeColoredBoxes, profile, alongX, alongZ } from "./forms.js?v=30";

// Cửa sổ hai bên, có khung gỗ và bậu nhô
export function sideWindows(x, y, z, frame) {
  const boxes = [];
  for (const side of [-1, 1]) {
    const sx = side * x;
    boxes.push(
      [sx, y, z, 0.07, 0.40, 0.34, frame],
      [sx + side * 0.04, y, z, 0.04, 0.29, 0.23, 0x395464],
      [sx + side * 0.065, y, z, 0.025, 0.32, 0.035, 0xd6a468],
      [sx, y - 0.21, z, 0.19, 0.065, 0.45, frame],
    );
  }
  return part("Cửa sổ", boxes);
}

// Hai mặt ngói dốc, hồi trát vữa, diềm và xà gỗ tách màu.
export function pitchedRoof(x,y,z,width,depth,rise,tile,trim,plaster) {
  const pitch = Math.atan2(rise,depth/2);
  const run = Math.hypot(rise,depth/2);
  const ridge = y + rise;
  const wood = 0x68402b;
  const boxes = [
    profile(x,z,[[y-0.065,width-0.25,depth-0.18,plaster],
      [ridge-0.035,width-0.25,0.05,plaster]],4),
    alongX([[-width/2-0.051,0.153,0.161,trim,ridge+0.055,z],
      [-width/2+0.102,0.112,0.14,trim,ridge+0.035,z],
      [width/2-0.102,0.112,0.14,trim,ridge+0.035,z],
      [width/2+0.051,0.153,0.161,trim,ridge+0.055,z]].map(([dx,...args])=>[x+dx,...args])),
  ];
  for (const side of [-1,1]) {
    const edge = x+side*(width/2-0.115);
    boxes.push(
      [x,y+rise/2,z+side*depth/4,width,0.09,run+0.03,tile,side*pitch],
      [x,y-0.045,z+side*(depth/2-0.022),width+0.045,0.10,0.087,trim],
      [edge,y+rise*0.39,z,0.055,rise*0.82,0.065,wood],
      [edge,y-0.02,z,0.072,0.075,depth-0.075,wood],
    );
    for (const dir of [-1,1]) {
      boxes.push([x+side*width/2,y+rise/2-0.025,z+dir*depth/4,0.07,0.135,run+0.04,trim,dir*pitch]);
      boxes.push([edge,y+rise*0.39-0.035,z+dir*depth*0.21,0.055,0.064,run*0.86,wood,dir*pitch]);
    }
  }
  return part("Mái ngói", boxes);
}

// Cửa có vòm, nẹp sâu và chân khuôn chạm bậc đá.
export function arch(x,y,z,w,h,frame,fill,side=1) {
  function archFace(width,height,depth,color,offset) {
    return profile(x,z+side*offset, [0,1,2,3,4,5].map(i=>{
      const a=Math.max(0,i-1)*0.385;
      return [i===0?y:y+height-width*0.5*(1-Math.sin(a)),width*Math.cos(a),depth,color];
    }),4);
  }
  return part("Vòm cửa", [archFace(w,h,0.096,frame,0),archFace(w-0.092,h-0.053,0.066,fill,0.046)]);
}
