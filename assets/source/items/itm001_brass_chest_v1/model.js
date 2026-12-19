// Rương kho báu · itm001 v1
import {part, alongX} from "../../shared/forms.js?v=30";
import {oak, wood, dark, brass, gold, jade, iron, sides, mountProp} from "../../shared/props.js?v=30";

function chest(){
  const parts=[[0,.35,0,1.43,.65,.86,dark],[0,.62,0,1.52,.067,.94,brass]];
  for(let j=0;j<4;j++) parts.push([0,.13+j*.122,0,1.47,.114,.89,j%2?oak:0xb86633]);
  const lid=parts.length;
  for(let j=-3;j<=3;j++){
    const a=j*.45;
    parts.push([0,.64+.425*Math.cos(a),.425*Math.sin(a),1.45,.072,.204,j%2?oak:wood,a]);
    for(const side of sides)parts.push([side*.56,.64+.46*Math.cos(a),.46*Math.sin(a),.091,.061,.224,brass,a]);
  }
  part("Nắp rương",parts.slice(lid));
  for(const side of sides){
    parts.push(alongX([[side*.69,.856,.84,oak,.635],[side*.742,.856,.84,oak,.635]].sort((a,b)=>a[0]-b[0]),14));
    for(const z of sides){
      parts.push([side*.56,.324,z*.454,.091,.647,.055,brass],[side*.56,.477,z*.49,.039,.039,.02,gold],
        [side*.657,.094,z*.383,.224,.154,.211,brass]);
    }
  }
  return [...parts,[0,.603,.493,.236,.236,.065,gold,0,0,.785],[0,.603,.54,.151,.151,.045,iron,0,0,.785],
    [0,.603,.576,.103,.103,.041,jade,0,0,.785]];
}

export function create(mat){
  const root=mountProp(chest(),mat,.48);
  return {root};
}
