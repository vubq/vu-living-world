// Đá phủ rêu · prp007 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";

export function create(theme) {
  const parts=[];
  for(const [x,z,r] of [[-0.092,-0.068,0.388],[0.241,0.026,0.207],[-0.084,0.284,0.152],[0.19,0.247,0.079]]){
    parts.push(profile(x,z,[[-0.119,r*1.62,r*1.35,0x494554],[0.25*r,r*1.846,r*1.57,0x625d64],
      [r*0.68,r*1.692,r*1.384,0x827d7e,r*0.137],[r,r*1.084,r,0xb6aca0,r*0.01,-r*0.119],
      [r*1.035,r*0.78,r*0.713,theme.forestA,0,-r*0.178]],6));
  }
  part("Đá nhỏ",parts.slice(1));
  return mergeColoredBoxes(parts,"Đá chính");
}
