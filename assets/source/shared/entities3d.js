import {create as chr003} from "../characters/chr003_dragon_guard_v1/model.js?v=30";
import {create as chr004} from "../characters/chr004_village_scout_v1/model.js?v=35";
import {create as chr005} from "../characters/chr005_village_carpenter_v1/model.js?v=35";
import {create as chr006} from "../characters/chr006_village_harvester_v1/model.js?v=35";
import {create as chr007} from "../characters/chr007_village_guard_v1/model.js?v=35";
import {create as crt005} from "../creatures/crt005_ember_dragon_v1/model.js?v=30";
import {create as crt006} from "../creatures/crt006_jade_dragon_v1/model.js?v=30";

const actors={chr003,chr004,chr005,chr006,chr007,crt005,crt006};
const byKind={chr002:"chr003",crt003:"crt006",crt004:"crt005"};
const humanCodes={default:"chr004",blue_shirt:"chr005",silver_hair:"chr006",
  cyan_dark:"chr007",linen_gold:"chr004",indigo:"chr005"};
const variants=Object.keys(humanCodes);

// Giữ nguyên khóa mô phỏng và thứ tự chọn kiểu dự phòng theo id.
export function createEntity3DVisual(entity, sharedMat) {
  let code=byKind[entity.kind];
  if(!code){
    const variantKey=Object.hasOwn(humanCodes,entity.variantKey)
      ? entity.variantKey : variants[entity.id % variants.length]??"default";
    code=humanCodes[variantKey];
    if(variantKey!==entity.variantKey)entity={...entity,variantKey};
  }
  const visual=actors[code](entity,sharedMat);
  visual.root.userData.asset=code;
  return visual;
}
