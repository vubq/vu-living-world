// Lửa trại · vfx001 v1
import * as T from "../../vendor/three.module.js";
import {part, profile, mergeBoxes} from "../../shared/forms.js?v=30";
import {oak, gold, tau, rocks, mountProp} from "../../shared/props.js?v=30";

function bonfire(){
  const parts=rocks();
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    parts.push([.206*Math.sin(a),.31,.206*Math.cos(a),.151,.153,.834,oak,.646,a]);
  }
  return parts;
}

export function create(mat){
  const root=mountProp(bonfire(),mat,.54);
  const flames=Array.from({length:24},(_,i)=>{
    const a=i*2.4;
    const shape=i<8?mergeBoxes([profile(0,0,[[0,.205,.21,0xff451e],
      [.324,.262,.275,0xff7927],[.69,.119,.129,0xffc738,.052],[.93,.01,.01,0xfff480,-.079]],5)])
      :new T.BoxGeometry(.039,.051,.039);
    const mesh=new T.Mesh(shape,new T.MeshBasicMaterial(i<8?{vertexColors:true}:{color:gold}));
    mesh.userData.part=i<8?"Ngọn lửa":"Tàn lửa";
    root.add(mesh);
    return {mesh,a};
  });
  return {root,update(t){
    flames.forEach(({mesh,a},i)=>{
      const f=(i*.61+t*.678)%1;
      const r=i<8?.231:.35;
      mesh.position.set(Math.sin(a+t*.71)*r,i<8?.268:.715+f*1.043,Math.cos(a+t*.71)*r);
      if(i<8)mesh.scale.y=.788+.318*Math.sin(t*6+a);
      else mesh.scale.setScalar(1-f);
    });
  }};
}
