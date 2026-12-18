import { test } from "node:test";
import assert from "node:assert/strict";
import { MeshLambertMaterial, Vector3 } from "../../asset-workspace/demo-web/public/vendor/three.module.js";
import { alongX, alongZ, mergeBoxes } from "../../asset-workspace/demo-web/public/forms.js";
import { createEntity3DVisual } from "../../asset-workspace/demo-web/public/entities3d.js";

test("Tiết diện theo trục X và Z giữ pháp tuyến hướng ra ở hai đầu và sườn",()=>{
  for (const build of [alongX,alongZ]) {
    const geo=mergeBoxes([build([[-1,0.7,1,0xff0000],[1,0.51,0.9,0x663322]])]);
    geo.computeBoundingBox();
    const size=geo.boundingBox.getSize(new Vector3());
    assert.equal(build===alongX?size.x:size.z,2);
    const {position,normal}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const n=new Vector3().fromBufferAttribute(normal,i);
      assert.ok(n.dot(new Vector3().fromBufferAttribute(position,i))>0);
    }
  }
});

function soleHeight(foot) {
  foot.geometry.computeBoundingBox();
  return foot.geometry.boundingBox.clone().applyMatrix4(foot.matrixWorld).min.y;
}

test("Cả hai đế ủng chạm sàn khi đứng, gối gập luân phiên và chân trụ không trượt",()=>{
  for (const variantKey of ["blue_shirt","silver_hair","cyan_dark","default"]){
    const e={id:1,variantKey,kind:"chr001",x:0,y:0,vx:0,vy:0};
    const material=new MeshLambertMaterial();
    const idle=createEntity3DVisual(e,material);
    idle.update(e,0,0,0);
    idle.root.updateMatrixWorld();
    const names=["leftBoot","rightBoot"];
    for(const name of names) assert.ok(Math.abs(soleHeight(idle.root.getObjectByName(name)))<1e-6);
    e.vy=12;
    const walk=createEntity3DVisual(e,material);
    walk.yaw=0;
    walk.stride=0;
    const boots=names.map(n=>walk.root.getObjectByName(n));
    let contact=null, previous;
    // Một chu kỳ 0,6 đơn vị ở 0,75 đơn vị mỗi giây.
    for(let i=0;i<=96;i++){
      const t=i/120;
      e.y=t*e.vy;
      walk.update(e,i?1/120:0,0,t);
      walk.root.updateMatrixWorld();
      const planted=i<=24 || i>72 ? 0:1;
      const boot=boots[planted];
      const point=new Vector3().setFromMatrixPosition(boot.matrixWorld);
      assert.ok(Math.abs(soleHeight(boot))<1e-6,variantKey+" trụ ở khung "+i);
      if(planted===previous) assert.ok(contact.distanceTo(point)<1e-6);
      else contact=point;
      previous=planted;
      if(i===0||i===48){
        const raised=boots[1-planted];
        assert.ok(soleHeight(raised)>0.025);
        assert.ok(raised.parent.rotation.x>boot.parent.rotation.x);
      }
    }
  }
});

test("Hai mép màng cánh chung trục khi bay và khi gầm",()=>{
  const e={id:4,kind:"crt004",x:0,y:0,vx:0,vy:0};
  const model=createEntity3DVisual(e,new MeshLambertMaterial());
  const wings=model.root.children[0].children.filter(c=>Math.abs(c.position.x)===0.319);
  assert.equal(wings.length,2);
  for(const wing of wings){
    const [inner,outer]=wing.children;
    const seam=(mesh,x)=>{
      const points=mesh.geometry.attributes.position;
      const edge=[];
      for(let i=0;i<points.count;i++){
        const p=new Vector3().fromBufferAttribute(points,i);
        if(Math.abs(p.x-x)<1e-6 && Math.abs(p.z+1.29)<1e-6 && Math.abs(p.y)<0.02) edge.push(p);
      }
      assert.ok(edge.length>=2);
      return edge.reduce((a,b)=>a.add(b),new Vector3()).divideScalar(edge.length);
    };
    const inside=seam(inner,outer.position.x),outside=seam(outer.children[0],0);
    for(let i=0;i<100;i++){
      e.airborne=i<80;
      e.action=e.airborne?"fly":"roar_flare";
      model.update(e,1/60,0,i/60);
      model.root.updateMatrixWorld();
      const a=inside.clone().applyMatrix4(inner.matrixWorld);
      const b=outside.clone().applyMatrix4(outer.matrixWorld);
      assert.ok(a.distanceTo(b)<1e-5);
    }
  }
});

test("Kiểm tra đỉnh, pháp tuyến và khớp của 6 trang phục, 4 hệ Long Tộc và 2 rồng",()=>{
  const groups={
    chr001:["default","blue_shirt","silver_hair","cyan_dark","linen_gold","indigo"],
    chr002:["default","emerald_forest","glacier_frost","obsidian_gold"],
    crt003:["default"],crt004:["default"],
  };
  const material=new MeshLambertMaterial();
  for(const [kind,styles] of Object.entries(groups)) {
    for(const [id,variantKey] of styles.entries()){
      const e={kind,variantKey,id:id+1,x:12,y:16,vx:0,vy:0};
      const model=createEntity3DVisual(e,material);
      model.root.traverse(node=>{
        if(!node.geometry)return;
        const {position,normal}=node.geometry.attributes;
        assert.ok(position.array.every(Number.isFinite));
        for(let j=0;j<normal.count;j++){
          const length=new Vector3().fromBufferAttribute(normal,j).lengthSq();
          assert.ok(Math.abs(length-1)<0.0001,kind+" "+variantKey+" "+j);
        }
      });
      for(const action of ["idle","walk","action","roar_flare","fly"]){
        Object.assign(e,{action,airborne:action==="fly",vx:action==="walk"?8:0});
        model.update(e,1/30,0.21,1.3);
        model.root.updateMatrixWorld();
        model.root.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
      }
    }
  }
});
