import * as T from "./files/vendor/three.module.js";
import {createEntity3DVisual} from "./files/shared/entities3d.js?v=35";
import {crowdSample} from "./files/shared/crowd.js?v=35";
import {PixelStage} from "./files/shared/pixel-stage.js?v=30";
import {plants} from "./files/shared/nature.js?v=30";
import {geometry, mountStructure, makeSceneryMaterial, initSmoke, animateStructures, poseShip} from "./files/shared/asset-kit.js?v=30";
import {inspectParts} from "./parts.js?v=30";
import {prototype} from "./files/shared/prototypes.js?v=30";

const paint=new T.MeshLambertMaterial({vertexColors:true});
const poses={"Đứng":"idle","Bay":"fly","Đi bộ":"walk","Phun lửa":"fire_breath","Làm việc":"action"};

function build(item,variant,action,level="full"){
  const kind=item.model;
  if(item.prototype)return prototype(kind,paint);
  if(kind.startsWith("chr")||kind.startsWith("crt")){
    const id=({blue_shirt:2,cyan_dark:3,silver_hair:4})[variant]??1;
    const e={kind,id,variantKey:variant,x:0,y:0,vx:0,vy:action==="Đi bộ"?12:0,
      action:poses[action],airborne:action==="Bay",altitude:0};
    if(kind==="chr001"&&level!=="full")return crowdSample(e,level==="near");
    const vis=createEntity3DVisual(e,paint);
    if(vis.root.userData.asset!==item.code)throw Error("Sai mã nhân vật "+item.code);
    vis.yaw=0;
    return {root:vis.root,update:(t,dt)=>vis.update(e,dt,0,t)};
  }
  const root=new T.Group();
  const stage={worldGroup:root,fxGroup:root,windmills:[],glowMeshes:[],pointLights:[],smokePuffs:[]};
  const code=item.code;
  if(Object.hasOwn(plants,code)){
    const time={value:0};
    const plant=new T.Mesh(geometry(code,variant),makeSceneryMaterial(time));
    plant.castShadow=code!=="prp006"&&code!=="prp013";
    plant.receiveShadow=true;
    root.add(plant);
    return {root,update:t=>time.value=t};
  }
  const mesh=mountStructure(stage,makeSceneryMaterial(),code,variant,0,0,0);
  const obj={root,stage};
  if(stage.smokePuffs.length){
    for(const sp of stage.smokePuffs)sp.t=0;
    initSmoke(stage);
  }
  if(stage.smokePuffs.length||stage.windmills.length)obj.update=(_,dt)=>animateStructures(stage,dt);
  if(code==="prp008")obj.update=t=>poseShip(mesh,t,0,0,0,0);
  return obj;
}

function release(root){
  root.removeFromParent();
  root.traverse(o=>{
    if(o.isInstancedMesh)o.dispose();
    o.geometry?.dispose();
    if(o.material && o.material!==paint)o.material.dispose();
  });
}

// Đo các đỉnh thật trong hệ tọa độ của máy quay. Loại phần ẩn như lửa
// khi rồng đứng yên. Cố định khung giữa các bước để tránh rung.
function bounds(root,rotation){
  const box=new T.Box3(),v=new T.Vector3(),matrix=new T.Matrix4();
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{
    if(!o.isMesh||o.userData.effect)return;
    matrix.multiplyMatrices(rotation,o.matrixWorld);
    const {attributes:{position:pos},drawRange,index}=o.geometry;
    if(!drawRange.count)return;
    const partial=Number.isFinite(drawRange.count)&&index;
    const count=partial?drawRange.count:pos.count;
    for(let i=0;i<count;i++){
      const vertex=partial?index.getX(drawRange.start+i):i;
      box.expandByPoint(v.fromBufferAttribute(pos,vertex).applyMatrix4(matrix));
    }
  });
  return box;
}

class Preview extends PixelStage {
  constructor(renderer){
    super();
    this.renderer=renderer;
    this.scene=new T.Scene();
    this.camera=new T.OrthographicCamera(-1,1,1,-1,.01,150);
    this.camTarget=new T.Vector3();
    this.timeOfDay=.34;
    this.camZoom=6;
    this.camPitch=.74;
    this.initStage(true);
  }
  render(obj){
    this.pointLights=obj.stage?.pointLights??[];
    this.glowMeshes=obj.stage?.glowMeshes??[];
    this.rtW=this.renderer.domElement.width;
    this.rtH=this.renderer.domElement.height;
    this.rt.setSize(this.rtW,this.rtH);
    this.updateSunAndAtmosphere();
    this.drawStage();
  }
}

function home(kind){
  return {yaw:kind==="crt003"?-1.06:kind==="crt004"?-.64:-.54,
    pitch:kind.startsWith("chr")?-.18:-.32,zoom:1};
}

function fit(cam,root,angle,ratio,fill,action,offset=0){
  cam.rotation.set(angle.pitch,angle.yaw,0,"YXZ");
  const inverse=new T.Matrix4().makeRotationFromQuaternion(cam.quaternion).invert();
  // Máy chiếu đặt ở phía trên mặt đất.
  const box=bounds(root,inverse);
  const size=box.getSize(new T.Vector3());
  const center=box.getCenter(new T.Vector3());
  let span=Math.max(size.x/ratio,size.y,.12)/fill;
  if(action==="Bay"||action==="Phun lửa")span*=1.16;
  const target=center.applyQuaternion(cam.quaternion);
  cam.position.copy(target).add(new T.Vector3(0,0,55).applyQuaternion(cam.quaternion));
  cam.left=-span*ratio/2;cam.right=-cam.left;
  cam.top=span/2;cam.bottom=-cam.top;
  cam.zoom=angle.zoom;
  cam.updateProjectionMatrix();
  cam.setViewOffset(ratio,1,0,offset,ratio,1);
  return target;
}

export function studio(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  const main=new Preview(renderer),previews=new Preview(renderer);
  const cam=main.camera,lens=previews.camera;
  const frame=new T.Group();
  main.scene.add(frame);
  let sample,item,action,angle,focus,dirty=true,t=.6,last=0,w=0,h=0;
  let parts,pixelScale=1;
  let spinning=false,playing=!matchMedia("(prefers-reduced-motion: reduce)").matches;
  const thumbs=new Map();

  function select(a,v,act,reset,level){
    if(sample)release(sample.root);
    item=a;action=act;
    sample=build(a,v,act,level);
    frame.add(sample.root);
    t=.6;
    sample.update?.(t,0);
    if(reset||!angle)angle=home(item.model);
    focus=null; dirty=true;
    parts=inspectParts(sample.root);
    return parts.names;
  }

  function thumbnail(a,target){
    if(!thumbs.has(a.code)){
      const obj=build(a,Object.keys(a.variants)[0],a.actions[0]);
      obj.update?.(.6,0);
      previews.scene.add(obj.root);
      fit(lens,obj.root,home(a.model),1.5,.83);
      // Dùng chung một WebGL context, không tạo renderer cho mỗi thẻ.
      renderer.setSize(204,136,false);
      previews.render(obj);
      const snapshot=document.createElement("canvas");
      snapshot.width=204;snapshot.height=136;
      snapshot.getContext("2d").drawImage(canvas,0,0);
      thumbs.set(a.code,snapshot);
      release(obj.root);
      dirty=true;
    }
    target.getContext("2d").drawImage(thumbs.get(a.code),0,0);
  }

  function tick(now){
    requestAnimationFrame(tick);
    draw(now);
  }
  function draw(now){
    const dt=last?T.MathUtils.clamp((now-last)*.001,0,.05):0;
    last=now;
    if(!sample||document.hidden||!canvas.clientWidth||!canvas.clientHeight)return;
    if(w!==canvas.clientWidth||h!==canvas.clientHeight){
      w=canvas.clientWidth;h=canvas.clientHeight;
      focus=null; dirty=true;
    }
    // Giữ máy quay theo khung CSS. Chỉ đổi số điểm ảnh WebGL, kể cả khi
    // đang dừng hoặc vừa dùng chung bộ dựng để vẽ một thẻ 204×136.
    const step=pixelScale || (angle.zoom>=1.8 ? 1 : 2);
    const width=Math.max(1,Math.floor(w/step)),height=Math.max(1,Math.floor(h/step));
    if(canvas.width!==width || canvas.height!==height){
      renderer.setSize(width,height,false);
      dirty=true;
    }
    if(spinning){angle.yaw+=dt*.46;dirty=true;}
    if(playing&&sample.update){t+=dt;sample.update(t,dt);dirty=true;}
    if(!dirty)return;
    if(!focus){
      const fill=item.model==="crt004"?.65:item.model==="crt003"?.77:.704;
      focus=fit(cam,frame,angle,w/h,fill,action,.046);
    }
    cam.rotation.set(angle.pitch,angle.yaw,0,"YXZ");
    cam.position.copy(focus).add(new T.Vector3(0,0,55).applyQuaternion(cam.quaternion));
    cam.zoom=angle.zoom;
    cam.updateProjectionMatrix();
    main.render(sample);
    dirty=false;
  }
  requestAnimationFrame(tick);
  let drag;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag=[e.clientX,e.clientY];
    if(spinning)document.getElementById("spin").click();
  };
  canvas.onpointermove=e=>{
    if(!drag||!canvas.hasPointerCapture(e.pointerId))return;
    angle.yaw-=(e.clientX-drag[0])*.011;
    angle.pitch=T.MathUtils.clamp(angle.pitch+(e.clientY-drag[1])*.009,-1.42,1.42);
    drag=[e.clientX,e.clientY];dirty=true;
  };
  canvas.onlostpointercapture=()=>drag=null;
  const zoom=f=>{angle.zoom=T.MathUtils.clamp(angle.zoom*f,.45,3.75);dirty=true;};
  canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0014));},{passive:false});
  canvas.onkeydown=e=>{
    if(e.key.startsWith("Arrow")){
      e.preventDefault();
      angle.yaw+=e.key==="ArrowRight"?.24:e.key==="ArrowLeft"?-.24:0;
      angle.pitch=T.MathUtils.clamp(angle.pitch+(e.key==="ArrowUp"?.14:e.key==="ArrowDown"?-.14:0),-1.42,1.42);
      dirty=true;
    }
  };
  return {select,thumbnail,zoom,refresh:()=>draw(last),
    isolate(name){parts.solo(name);focus=null;dirty=true;},
    mapAngle(){angle={yaw:Math.PI*.21,pitch:-.74,zoom:1};focus=null;dirty=true;},
    light(t){main.timeOfDay=t;dirty=true;},
    setPixelScale(px){pixelScale=px;dirty=true;},
    get animated(){return Boolean(sample.update);},
    get playing(){return playing;},
    play(){return playing=!playing;},
    spin(){return spinning=!spinning;},
    restore([yaw,pitch,z]){
      angle={yaw:yaw*Math.PI/180,pitch:-pitch*Math.PI/180,zoom:Number(z)};
      focus=null;
      dirty=true;
    },
    reset(){angle=home(item.model);focus=null;dirty=true;},
    pose(){return [Math.round(angle.yaw*180/Math.PI)%360,Math.round(-angle.pitch*180/Math.PI),angle.zoom.toFixed(2)];}
  };
}
