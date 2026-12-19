// Thợ gặt · chr006 v1
import {createHuman3D} from "../../shared/human.js?v=35";

export const styles = {
  silver_hair: { tunic: 0xb6553c, trim: 0x8a3d29, pants: 0x453b34, hair: 0xd5dce4, skin: 0xeeb98c, role: "harvester" },
};

export function create(entity, material){
  const key=Object.hasOwn(styles,entity.variantKey)?entity.variantKey:"silver_hair";
  return createHuman3D(entity,material,styles[key],key);
}
