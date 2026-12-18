import { test } from "node:test";
import assert from "node:assert/strict";
import { Group, OrthographicCamera } from "../../asset-workspace/demo-web/public/vendor/three.module.js";
import { Crowd } from "../../asset-workspace/demo-web/public/crowd.js";
import { mergeBoxes, profile } from "../../asset-workspace/demo-web/public/forms.js";
import { populateDemo, updateWorldEntities } from "../../asset-workspace/demo-web/public/world-gen.js";

function scene(count) {
  const camera = new OrthographicCamera(-14,14,8.6,-8.6,0.1,100);
  camera.position.set(22,32,14);
  camera.up.set(0,0,-1);
  camera.lookAt(22,0,14);
  camera.updateMatrixWorld();
  const world = {mw:44, mh:28, seed:202617, blockedCells:new Set([11*44+22]),
    baseGrid:Array(28).fill("G".repeat(44)), overGrid:Array(28).fill(" ".repeat(44)),
    entities:[{id:1,kind:"chr001",variantKey:"default",speed:14}, {id:2,kind:"crt003"}]};
  populateDemo(world,count);
  return {world,camera,camPitch:Math.PI/2,rtH:287,entityRenderMode:"3d",sampleHeight:()=>0.36};
}

test("100.000 người giữ nguyên dữ liệu khi lọc và đổi mức chi tiết", () => {
  const engine = scene(100000);
  const crowd = new Crowd(new Group());
  const {entities,blockedCells} = engine.world;
  assert.equal(entities.length,100001);
  assert.equal(new Set(entities.map(e=>e.id)).size,entities.length);
  assert.ok(entities.slice(0,-1).every(e=>!blockedCells.has(e.home.y*44+e.home.x)));
  const follow = entities[42];
  crowd.select(engine,true,true,follow.id);
  assert.ok(crowd.special.includes(follow));
  assert.ok(!crowd.visible.includes(follow));
  assert.ok(crowd.candidates>2048 && crowd.candidates<100000);
  assert.ok(crowd.count<=2048 && crowd.count>0);
  assert.equal(crowd.mesh.count,crowd.count);
  const ids = crowd.visible.map(e=>e.id);
  crowd.select(engine,true,true,follow.id);
  assert.deepEqual(crowd.visible.map(e=>e.id),ids);
  engine.camera.zoom = 5;
  engine.camera.updateProjectionMatrix();
  crowd.select(engine,true,true,null);
  assert.ok(crowd.count<=640 && crowd.mesh===crowd.near);
  engine.entityRenderMode = "2d";
  crowd.select(engine,true,true,null);
  assert.ok(!crowd.mesh.visible && crowd.count<=128);
  crowd.select(engine,false,false,null);
  assert.equal(crowd.special.length+crowd.count,0);
  assert.equal(entities.length,100001);
  assert.equal(entities[42],follow);
});

test("Mô phỏng vẫn tiến cho người ngoài camera và dùng chung đích hợp lệ", () => {
  const engine=scene(1000);
  const crowd=new Crowd(new Group());
  crowd.select(engine,true,true,null);
  const invisible=engine.world.entities.find(e=>e.kind==="chr001" && !crowd.visible.includes(e));
  const e={...invisible, stateTimer:0};
  const w={...engine.world, entities:[e,{...e,id:1002}]};
  updateWorldEntities(w,50);
  assert.equal(w.walkTargets.size,1);
  assert.equal(e.animAcc,invisible.animAcc+50);
  assert.ok(crowd.count<1000 && crowd.count===crowd.candidates);
});

test("Khối thuôn ghép cùng hộp có pháp tuyến hướng ra ngoài và chỉ số hợp lệ", () => {
  const g=mergeBoxes([profile(0,0,[[0,1,1,0xffcc55],[1,0.5,0.5,0x778866]],8),
    [0,1.2,0,0.25,0.4,0.25,0x335555]]);
  const {position,normal,color}=g.attributes;
  assert.equal(position.count,color.count);
  assert.ok(g.index.array.every(i=>i<position.count));
  assert.ok(position.array.every(Number.isFinite));
  for(let i=0;i<position.count-24;i++) {
    const dot=normal.getX(i)*position.getX(i)+normal.getY(i)*(position.getY(i)-0.5)+normal.getZ(i)*position.getZ(i);
    assert.ok(dot>0);
  }
});
