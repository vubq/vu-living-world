// Kiếm thủy triều · itm002 v1
import {profile} from "../../shared/forms.js?v=30";
import {oak, dark, brass, gold, jade, iron, stone, steel, sides, rocks, mountProp} from "../../shared/props.js?v=30";

function blade(){
  const parts=[...rocks(),profile(0,0,[[0,1.081,.97,iron],[.41,.94,.85,stone],[.597,.653,.588,0x9fa1ab]],7),
    profile(0,0,[[.498,.18,.091,steel],[1.839,.247,.099,steel],[1.937,.37,.124,0xe3fbff],
      [2.062,.265,.134,iron],[2.157,.163,.163,brass],[2.588,.108,.108,dark],[2.622,.167,.167,brass]],4),
    [0,2.696,0,.142,.146,.128,jade,0,0,.785]];
  for(let i=0;i<5;i++)parts.push([0,2.18+i*.079,0,.119,.027,.119,oak,0,0,.252]);
  for(const s of sides)parts.push([0,1.447,s*.051,.041,1.01,.021,0x218690],
    [s*.19,2.018,0,.423,.108,.148,brass,0,0,-s*.196],
    [s*.389,2.05,0,.212,.084,.098,gold,0,0,s*.736],
    [0,2.033,s*.099,.177,.177,.088,gold,0,0,.785],[0,2.033,s*.149,.117,.117,.061,jade,0,0,.785]);
  return parts;
}

export function create(mat){
  const root=mountProp(blade(),mat,.41);
  return {root};
}
