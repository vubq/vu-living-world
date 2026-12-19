// Cây ăn quả · prp003 v1
import {mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {trunk, canopy} from "../../shared/foliage.js?v=30";

export function create({orchardHi:h,orchardMid:m,orchardAccent:fruit,oakDeep:d}) {
  const parts=[...trunk(1.016,0.361),...canopy(-0.261,0.926,0.151,0.411,d,m,h),
    ...canopy(0.266,1.01,-0.077,0.436,d,m,h),...canopy(-0.079,1.269,-0.058,0.404,d,m,h)];
  for(let i=0;i<15;i++){
    const a=i*2.4, x=Math.cos(a),z=Math.sin(a),left=x<0;
    const y=(left?0.933:1.03)+Math.sin(i*4.2)*0.132;
    parts.push(profile((left?-0.26:0.26)+x*0.385,(left?0.15:-0.08)+z*0.38,[
      [y-0.058,0.047,0.049,fruit],[y,0.101,0.103,fruit],[y+0.043,0.072,0.073,fruit],
      [y+0.078,0.017,0.023,d,0.02]],6));
  }
  return mergeColoredBoxes(parts,"Quả");
}
