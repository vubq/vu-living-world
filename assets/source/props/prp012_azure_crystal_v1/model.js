// Tinh thể lam · prp012 v1
import {profile} from "../../shared/forms.js?v=30";
import {iron, tau, rocks, mountProp} from "../../shared/props.js?v=30";

function crystal(){
  const parts=rocks();
  for(let i=0;i<7;i++){
    const h=i===0?2.1:.76+.247*(i%4);
    const x=i?Math.sin(i*tau/6):0,z=i?Math.cos(i*tau/6):0;
    parts.push(profile(.187*x,.187*z,[[.11,.392,.418,iron],[.524,.365,.34,0x274584,.19*x,.19*z],
      [h,.328,.301,i%2?0x296ac1:0x128cb3,.481*x,.481*z],
      [h+.243,.195,.192,0x36dfec,.512*x,.531*z],[h+.377,.005,.005,0xaefdf5,.595*x,.603*z]],6));
  }
  return parts;
}

export function create(mat){
  const root=mountProp(crystal(),mat,.44);
  return {root};
}
