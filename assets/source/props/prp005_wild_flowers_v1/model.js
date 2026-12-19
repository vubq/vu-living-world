// Hoa dại · prp005 v1
import {meadow} from "../../shared/foliage.js?v=30";
import {SEASON_THEMES} from "../../shared/seasons.js?v=30";

export function create(theme){
  return meadow(theme,theme===SEASON_THEMES.winter?null:theme===SEASON_THEMES.spring?0xff9baf:0xffefbf);
}
