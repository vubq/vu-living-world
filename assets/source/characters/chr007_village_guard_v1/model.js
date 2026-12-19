// Lính gác · chr007 v1
import {createHuman3D} from "../../shared/human.js?v=35";

export const styles = {
  cyan_dark:   { tunic: 0x387c84, trim: 0x275960, pants: 0x34343c, hair: 0x232028, skin: 0xe6b488, role: "guard" },
};

export function create(entity, material){
  const key=Object.hasOwn(styles,entity.variantKey)?entity.variantKey:"cyan_dark";
  return createHuman3D(entity,material,styles[key],key);
}
