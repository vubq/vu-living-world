import {assemble} from "./structure.js?v=30";
import {plants, SEASON_THEMES} from "./nature.js?v=30";
import {structures, makeWindmillSailsGeometry} from "./architecture.js?v=30";

export function geometry(code, variant = "default") {
  const geo = Object.hasOwn(plants, code)
    ? plants[code](SEASON_THEMES[variant])
    : structures[code](variant);
  geo.userData.asset = code;
  geo.userData.variant = variant;
  return geo;
}

export const landmarks = {
  cottage0:["bld001","0"], cottage1:["bld001","1"], cottage2:["bld001","2"],
  citadel:["bld002"], watchtower:["bld003"], forge:["bld005"], windmill:["bld006"],
  market0:["bld007","red"], market1:["bld007","blue"], well:["bld008"], lighthouse:["bld010"],
};

export {makeSceneryMaterial} from "./materials.js?v=30";

export {initSmoke, animateStructures, poseShip} from "./structure.js?v=30";

export function mountStructure(stage, sharedMat, code, variant, x, by, z, rot=0, geo=geometry(code,variant)) {
  return assemble(stage,sharedMat,code,x,by,z,rot,geo,makeWindmillSailsGeometry);
}
