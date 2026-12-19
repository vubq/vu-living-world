// Luống lúa · prp013 v1
import {part, mergeBoxes as mergeColoredBoxes, profile} from "../../shared/forms.js?v=30";
import {hash2i} from "../../shared/seasons.js?v=30";

export function create(th) {
  // Các luống so le. Từng loại dùng một lệnh vẽ cho toàn bản đồ.
  const stalks = [];
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 5; i++) {
      const h = hash2i(i, row);
      for(let k=-1;k<=1;k++){
        const height=0.168+((h+7*k)%9)*0.011;
        const dx=k*0.039+0.022;
        stalks.push(profile(i*0.19-0.38+k*0.051,row*0.25-0.35+0.029*k,[
          [-0.049,0.041,0.043,th.farmSoil],[height*0.67,0.035,0.039,th.savannaB,dx*0.41],
          [height,0.074,0.076,th.farmCrop,dx],[height+0.069,0.016,0.02,0xffda72,dx*1.66]],4));
        stalks.at(-1).part="Hàng "+(row+1);
      }
    }
  }
  return mergeColoredBoxes(stalks);
}
