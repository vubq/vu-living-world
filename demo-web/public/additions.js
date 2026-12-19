import * as T from "./files/vendor/three.module.js";
import {prototype} from "./files/shared/prototypes.js?v=30";

// Lớp trang trí trên đất trống. Không ghi vào ô đất, mục tiêu đi bộ hay danh sách thực thể.
function sites(engine){
  const {mw,mh,baseGrid,overGrid,blockedCells,hubs}=engine.world;
  const hub=hubs?.[0]??{x:mw/2,y:mh/2};
  const busy=new Set(blockedCells);
  for(const p of engine.treePlacements.bushes)busy.add(Math.floor(p.z)*mw+Math.floor(p.x));
  const free=[];
  for(let z=1;z<mh-1;z++)for(let x=1;x<mw-1;x++){
    if(!["G","A","F","S"].includes(baseGrid[z][x])||overGrid[z][x]||busy.has(z*mw+x))continue;
    const y=engine.sampleHeight(x+.5,z+.5);
    if(y<.24)continue;
    let penalty=0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      if(busy.has((z+j)*mw+x+i)||Math.abs(y-engine.sampleHeight(x+i+.5,z+j+.5))>.11)penalty+=8;
    }
    free.push({x:x+.5,z:z+.5,y,score:Math.hypot(x-hub.x,z-hub.y)+penalty});
  }
  return free.sort((a,b)=>a.score-b.score);
}

export function decorate(engine,items){
  const free=sites(engine),used=[];
  for(const item of items){
    const slot=free.find(p=>used.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=1.9));
    if(!slot)break;
    const sample=prototype(item.model,new T.MeshLambertMaterial({vertexColors:true}));
    const {root}=sample;
    root.position.set(slot.x,slot.y-.015,slot.z);
    root.userData.asset=item.code;
    engine.worldGroup.add(root);
    engine.extras.set(item.code,sample);
    sample.update?.(engine.elapsedSec,0);
    used.push(slot);
  }
}
