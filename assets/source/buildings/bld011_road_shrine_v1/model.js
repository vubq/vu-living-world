// Miếu ven đường · bld011 v1
import {part, profile} from "../../shared/forms.js?v=30";
import {oak, dark, brass, gold, jade, iron, stone, sides, mountProp} from "../../shared/props.js?v=30";

function shrine(){
  const parts=[];
  for(let i=0;i<3;i++)parts.push([0,i*.135+.071,0,2.26-i*.28,.13,1.99-i*.24,i===2?stone:iron]);
  parts.push([0,1,-.34,1.364,1.22,.61,oak],[0,1,.013,.712,1,.127,dark],
    [0,1.136,.096,.436,.436,.072,brass,0,0,.785],[0,1.136,.14,.296,.296,.074,jade,0,0,.785]);
  for(const s of sides){
    parts.push([s*.627,1.04,.48,.162,1.37,.162,0xab3026],[s*.627,.531,.48,.24,.19,.24,iron],
      [s*.627,1.416,.48,.205,.112,.205,brass]);
    parts.push(profile(s*.882,.664,[[.859,.028,.031,brass],[.988,.04,.04,brass],
      [1.02,.161,.146,iron],[1.107,.251,.236,0xd83c26],[1.291,.252,.236,0xff6732],
      [1.357,.152,.143,0xcc281d],[1.406,.16,.151,brass],[1.67,.023,.023,iron]]));
  }
  const roof=parts.length;
  for(let i=0;i<2;i++){
    const y=1.54+i*.565,w=2.31-i*.5;
    parts.push([0,y,0,w,.109,w*.84,oak],[0,y+.067,0,w+.05,.052,w*.84,brass],
      profile(0,0,[[y+.088,w,.84*w,iron],[y+.179,w*.76,.65*w,0x14767c],
        [y+.44,.91,.79,0x255264],[y+.54,.89,.769,0xc94826]],4));
    for(const s of sides)for(const t of sides){
      parts.push([s*w*.461,y+.175,t*w*.381,.329,.096,.246,0x277d81,t*.372,0,s*.416],
        [s*w*.526,y+.264,t*w*.422,.083,.128,.082,gold]);
    }
  }
  parts.push(profile(0,0,[[2.6,.44,.44,dark],[2.701,.338,.338,brass],[2.85,.106,.106,brass],[3.112,.012,.012,gold]]));
  part("Mái đền",parts.slice(roof));
  return parts;
}

export function create(mat){
  const root=mountProp(shrine(),mat,.45);
  return {root};
}
