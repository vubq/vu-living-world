// Xe chở hàng · prp010 v1
import {part, profile} from "../../shared/forms.js?v=30";
import {oak, wood, dark, brass, iron, sides, tau, mountProp} from "../../shared/props.js?v=30";

function cart(){
  const parts=[[0,.45,0,1.31,.12,1.58,oak],[0,.374,0,1.84,.106,.12,iron]];
  for(const s of sides){
    parts.push([s*.46,.415,1.251,.086,.089,1.53,wood,-.12]);
    for(let i=0;i<3;i++)parts.push([s*.62,.588+i*.134,0,.047,.12,1.52,i%2?oak:wood],
      [0,.588+i*.134,s*.749,1.22,.12,.046,i%2?oak:wood]);
    for(const z of sides)parts.push([s*.626,.674,z*.714,.103,.589,.09,dark]);
    const wheel=parts.length;
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      parts.push([s*.789,.43+.387*Math.sin(a),.387*Math.cos(a),.116,.16,.088,oak,-a],
        [s*.789,.43+.434*Math.sin(a),.434*Math.cos(a),.128,.18,.023,iron,-a]);
      if(i%4===0)parts.push([s*.789,.43,0,.065,.751,.039,wood,a/2]);
    }
    parts.push([s*.86,.43,0,.162,.154,.154,brass]);
    part("Bánh xe",parts.slice(wheel));
    const goods=parts.length;
    for(const z of sides){
      const h=z===s?1.18:1.027;
      parts.push(profile(s*.28,z*.334,[[.512,.48,.52,oak],[.712,.54,.58,wood],[h,.501,.54,wood],
        [h+.034,.441,.48,0xf0c178]],8),[s*.28,(h+.54)/2,z*.334,.067,h-.452,.578,dark]);
    }
    part("Hàng hóa",parts.slice(goods));
  }
  return parts;
}

export function create(mat){
  const root=mountProp(cart(),mat,.46);
  return {root};
}
