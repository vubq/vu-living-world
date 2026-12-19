// Thợ mộc · chr005 v1
import {createHuman3D} from "../../shared/human.js?v=35";

export const styles = {
  blue_shirt:  { tunic: 0x3c76a8, trim: 0x2c567c, pants: 0x473c33, hair: 0x3c281b, skin: 0xf0be90, role: "carpenter" },
  indigo:      { tunic: 0x4b558c, trim: 0x353d69, pants: 0x3d3632, hair: 0x462d1e, skin: 0xedb98c, role: "carpenter" },
};

export function create(entity, material){
  const key=Object.hasOwn(styles,entity.variantKey)?entity.variantKey:"blue_shirt";
  return createHuman3D(entity,material,styles[key],key);
}
