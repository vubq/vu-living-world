// Thông núi · prp002 v1
import {mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {trunk} from "../../shared/foliage.js?v=30";

export function create({pineDeep:d,pineMid:m,pineHi:h}) {
  const parts=trunk(1.24,0);
  // Các nhánh xếp xoắn, đầu nhánh rủ, tách khoảng âm giữa các tầng.
  for(let i=0;i<5;i++){
    const y=0.53+i*0.295, w=0.574-i*0.088;
    const cx=-0.027*i,cz=0.035*Math.sin(i);
    parts.push(profile(cx,cz,[[y-0.141,w*1.03,w,d],[y+0.122,w*1.15,w*1.17,i<3?d:m],
      [y+0.528,0.032,0.037,i===4?h:m,-0.043]],7));
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+i*2.43, x=Math.cos(a)*w,z=Math.sin(a)*w;
      const v=y+Math.sin(j*4+i)*0.074, l=0.854+0.19*Math.cos(a*3+i);
      const tint=(j+i)%3===0;
      parts.push(profile(cx,cz,[[v-0.124,w*0.096,w*0.109,d,x*l,z*l],
        [v+0.025,w*0.61,w*0.62,i<3?d:m,x*0.69,z*0.69],
        [v+0.148,w*0.63,w*0.624,tint&&i>1?h:m,x*0.432,z*0.432],
        [v+0.384,0.046,0.044,(i>2||tint)?h:m,x*0.122,z*0.122]],5));
    }
  }
  return mergeColoredBoxes(parts,"Tán lá");
}
