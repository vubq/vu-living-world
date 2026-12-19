import {create as prp010} from "../props/prp010_merchant_cart_v1/model.js?v=30";
import {create as itm001} from "../items/itm001_brass_chest_v1/model.js?v=30";
import {create as itm002} from "../items/itm002_tide_blade_v1/model.js?v=30";
import {create as bld011} from "../buildings/bld011_road_shrine_v1/model.js?v=30";
import {create as prp012} from "../props/prp012_azure_crystal_v1/model.js?v=30";
import {create as vfx001} from "../vfx/vfx001_camp_fire_v1/model.js?v=30";

const samples={
  cart: prp010,
  chest: itm001,
  blade: itm002,
  shrine: bld011,
  crystal: prp012,
  bonfire: vfx001,
};
export function prototype(key,mat){
  return samples[key](mat);
}
