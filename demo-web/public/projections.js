import * as T from "./files/vendor/three.module.js";
import {createEntity3DVisual} from "./files/shared/entities3d.js?v=35";

// Chỉ dùng khi người xem bật 2D. Tái sử dụng khung hình theo loài, biến thể,
// động tác và hướng. Không ghi ảnh ra đĩa hoặc đổi dữ liệu thế giới.
export class Projections {
  constructor(){
    this.scene = new T.Scene();
    this.camera = new T.OrthographicCamera(-1,1,1,-1,0.1,50);
    const sun = new T.DirectionalLight(0xffeed1,2.25);
    sun.position.set(-4,6,3);
    this.scene.add(sun,new T.HemisphereLight(0xfffaff,0xe2c1ab,1.62));
    this.material = new T.MeshLambertMaterial({vertexColors:true});
    this.models = new Map();
    this.frames = new Map();
  }

  frame(renderer,e,dir){
    const key = e.kind + "/" + e.variantKey;
    const step = Math.floor(e.animAcc/110);
    const pose = [key,dir,e.action,e.airborne,step].join("/");
    if (this.frames.has(pose)) return this.frames.get(pose);
    if (!this.models.has(key)){
      this.models.set(key,createEntity3DVisual({...e,id:1,vx:0,vy:0},this.material));
    }
    const model = this.models.get(key);
    const flying = !!e.airborne;
    const walk = e.action === "walk";
    model.yaw = 0;
    model.stride = step * Math.PI / 4;
    model.walkWeight = walk ? 1 : 0;
    model.update({...e,id:1,x:0,y:0,vx:0,vy:walk?12:0,altitude:0,airborne:flying},0,0,step*.11);
    const [size,cy,cz] = {
      chr001:[1.32,.55,0],chr002:[2.15,.67+(flying?.55:0),0],
      crt003:[5.5,2.9,-1.56],crt004:[5.8,.95,e.action==="fire_breath"?.55:-.48],
    }[e.kind];
    const cam = this.camera;
    const yaw = dir*Math.PI/4-Math.PI/2;
    cam.position.set(10*Math.sin(yaw),cy+3,cz+10*Math.cos(yaw));
    cam.lookAt(0,cy,cz);
    cam.zoom = 2/size;
    cam.updateProjectionMatrix();
    const px = e.kind.startsWith("chr") ? 48 : 112;
    const target = new T.WebGLRenderTarget(px,px,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    const last = renderer.getRenderTarget(), alpha = renderer.getClearAlpha();
    this.scene.add(model.root);
    renderer.setRenderTarget(target);
    renderer.setClearAlpha(0);
    renderer.render(this.scene,cam);
    renderer.setRenderTarget(last);
    renderer.setClearAlpha(alpha);
    this.scene.remove(model.root);
    this.frames.set(pose,target);
    return target;
  }

  // Chỉ giải phóng sau khi vẽ xong, kể cả khi nhiều người dùng chung texture.
  trim(){
    while(this.frames.size > 192){
      const key = this.frames.keys().next().value;
      this.frames.get(key).dispose();
      this.frames.delete(key);
    }
  }
}
