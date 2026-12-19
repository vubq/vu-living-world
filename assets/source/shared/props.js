import * as T from "../vendor/three.module.js";
import {part,profile,mergeBoxes} from "./forms.js?v=30";

export const oak=0x9d502d, wood=0xd18b48, dark=0x4d2830, brass=0xe9a43e, gold=0xffdd82;
export const jade=0x23c8b3, iron=0x424960, stone=0x757889, steel=0xb6cede;
export const sides=[-1,1], tau=Math.PI*2;

export function rocks(){
  return part("Đá",Array.from({length:8},(_,i)=>{
    const x=Math.sin(tau*i/8),z=Math.cos(tau*i/8);
    return profile(.517*x,.517*z,[[0,.417,.383,iron],[.152,.438,.46,i%2?iron:stone],
      [.227+.052*(i%3),.303,.237,i%2?stone:0x939497,.033*x,.03*z]],6);
  }));
}

export function mountProp(parts,mat,scale){
  const root=new T.Group();
  root.scale.setScalar(scale);
  const model=new T.Mesh(mergeBoxes(parts),mat);
  model.castShadow=model.receiveShadow=true;
  root.add(model);
  return root;
}
