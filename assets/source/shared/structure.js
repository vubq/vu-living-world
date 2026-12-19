import * as THREE from "../vendor/three.module.js";

export function assemble(stage, sharedMat, code, x, by, z, rot, geo, makeWindmillSailsGeometry) {
  const m = new THREE.Mesh(geo, sharedMat);
  m.position.set(x, by, z);
  m.rotation.y = code==="bld006" ? 0 : rot;
  m.castShadow = m.receiveShadow = true;
  stage.worldGroup.add(m);

  const addWarmGlow = (x, y, z, colorHex, lightIntensity = 2.8, dist = 5.5, size = 0.18) => {
    const gMat = new THREE.MeshBasicMaterial({ color: colorHex });
    const gm = new THREE.Mesh(new THREE.SphereGeometry(size*0.606,10,6),gMat);
    gm.position.set(x, y, z);
    gm.userData.part=code==="prp009"?"Đèn":"";
    gm.userData.baseHex = colorHex;
    stage.worldGroup.add(gm);
    stage.glowMeshes.push(gm);

    if (stage.pointLights.length < 7 && lightIntensity > 0) {
      const pl = new THREE.PointLight(colorHex, lightIntensity, dist, 1.7);
      pl.position.set(x, y + 0.15, z);
      pl.userData.baseIntensity = lightIntensity;
      stage.worldGroup.add(pl);
      stage.pointLights.push(pl);
    }
  };

  if (code === "bld002") {
    addWarmGlow(x, by + 0.94, z + 1.19, 0xffd370, 2.6, 6.0, 0.16);
  } else if (code === "bld005") {
    addWarmGlow(x + 0.54, by + 0.42, z - 0.06, 0xffae34, 4.2, 7.5, 0.28);
    stage.smokePuffs.push({ x: x + 0.54, y: by + 1.82, z: z - 0.34, t: 0.0, dark: true });
  } else if (code === "bld001") {
    // Cùng phép xoay với nhà, cả vị trí cửa lẫn ống khói.
    const sin = Math.sin(rot), cos = Math.cos(rot);
    const wx = x - 0.369 * cos + 0.663 * sin;
    const wz = z + 0.369 * sin + 0.663 * cos;
    addWarmGlow(wx, by+0.731,wz,0xffc164,0,0,0.217);
    const pane=stage.glowMeshes.at(-1);
    pane.rotation.y=rot;
    pane.scale.set(1.039,1.451,0.068);
    stage.smokePuffs.push({ x: x - 0.50 * cos - 0.26 * sin, y: by + 2.21, z: z + 0.50 * sin - 0.26 * cos, t: Math.random(), dark: false });
  } else if (code === "bld003") {
    addWarmGlow(x, by + 1.98, z, 0xffbc48, 2.2, 5.5, 0.18);
  } else if (code === "bld010") {
    addWarmGlow(x, by + 2.74, z, 0xffe896, 4.5, 9.0, 0.44);
  } else if (code === "prp009") {
    addWarmGlow(x + 0.18, by + 0.88, z, 0xffd26a, 1.8, 4.5, 0.14);
  } else if (code === "bld006") {
    const sails = new THREE.Mesh(makeWindmillSailsGeometry(), sharedMat);
    sails.position.set(x, by + 1.88, z + 0.55);
    sails.castShadow = true;
    sails.userData.part="Cánh quạt";
    stage.worldGroup.add(sails);
    stage.windmills.push(sails);
  }
  return m;
}

export function initSmoke(stage) {
  const wisp = new THREE.IcosahedronGeometry(0.091,0);
  for (const sp of stage.smokePuffs) {
    sp.plume = Array.from({length:4},()=>{
      const m = new THREE.Mesh(wisp, new THREE.MeshBasicMaterial({
        color: sp.dark ? 0x7d7480 : 0xfff6e3,
        transparent:true, depthWrite:false, opacity:0,
      }));
      if(!sp.dark)m.userData.part="Ống khói";
      m.userData.effect=true;
      stage.fxGroup.add(m);
      return m;
    });
  }
}

export function animateStructures(stage, dtSec) {
  // Rotate 3D windmill sails
  for (const sails of stage.windmills) {
    sails.rotation.z -= dtSec * 1.15;
  }

  // Animate chimney smoke puffs rising gently
  for (const sp of stage.smokePuffs) {
    sp.t = (sp.t + dtSec * 0.38) % 1.0;
    sp.plume.forEach((m,i)=>{
      const t=(sp.t+i/4)%1;
      const drift=t*t*0.472;
      m.position.set(sp.x+drift+0.038*Math.sin(8*t),sp.y+t*0.942,sp.z-drift*0.47);
      m.rotation.y=2.5*t+i;
      m.scale.set(0.54+t,0.78+t*0.81,0.56+t);
      m.material.opacity=0.42*(1-t)*Math.min(t*14,1);
    });
  }
}

export function poseShip(mesh, t, phase, nx, nz, yaw) {
  const bob = Math.sin(t * 2.6 + phase) * 0.03;
  mesh.position.set(nx, 0.02 + bob, nz);
  mesh.rotation.set(Math.sin(t * 2.1 + phase) * 0.04, yaw, Math.cos(t * 1.8 + phase) * 0.04);
}
