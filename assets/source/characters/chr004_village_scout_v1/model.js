// Dân làng · chr004 v1
import {createHuman3D} from "../../shared/human.js?v=35";

export const styles = {
  default:     { tunic: 0x4e8c48, trim: 0x3b6938, pants: 0x524134, hair: 0x593a24, skin: 0xf1c296, role: "villager" },
  linen_gold:  { tunic: 0xd4be8a, trim: 0xa88f5c, pants: 0x5d4736, hair: 0xc9923c, skin: 0xf3c69c, role: "villager" },
};

export function create(entity, material){
  const key=Object.hasOwn(styles,entity.variantKey)?entity.variantKey:"default";
  return createHuman3D(entity,material,styles[key],key);
}
