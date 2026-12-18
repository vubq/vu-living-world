// Sa bàn thử nghiệm. Dữ liệu từng cư dân vẫn do world-gen cập nhật.
import * as THREE from "./vendor/three.module.js";
import { mergeBoxes, profile } from "./forms.js?v=2";

const MAX_INSTANCES = 2048;
const directions = Object.fromEntries(
  ["down","down_right","right","up_right","up","up_left","left","down_left"]
    .map((name,i) => [name, i * Math.PI / 4])
);
const clothes = {
  default: 0x558e49, silver_hair: 0xc4583c, blue_shirt: 0x397cbe, cyan_dark: 0x358384,
  indigo: 0x4b558c, linen_gold: 0xd4be8a,
};
const palette = new Map(Object.entries(clothes).map(([key, hex]) => [key, new THREE.Color(hex)]));

function makeBatch(close = false) {
  // Mỗi đỉnh mang một màu nền. Phần áo trắng được nhuộm theo biến thể.
  // Cùng mốc hông, vai và cằm với dáng đầy đủ ở entities3d.
  const sides = close ? 8 : 4;
  const geo = mergeBoxes([
    ...[-1,1].flatMap(side => [
      profile(side*0.05,0,[[0,0.071,0.125,0x352422,0,0.025],[0.053,0.061,0.077,0x492e26],
        [0.177,0.075,0.083,0x78432e],[0.392,0.082,0.097,0x453834]],4),
      profile(side*0.113,0,[[0.333,0.044,0.051,0xd59570,0,0.034],
        [0.397,0.045,0.055,0xefb68c,0,0.012],[0.433,0.048,0.059,0x763a22],
        [0.595,0.068,0.083,0xffffff,-side*0.015],[0.617,0.049,0.05,0xffffff,-side*0.048]],4),
    ]),
    profile(0,0,[[0.346,0.173,0.144,0xffffff],[0.428,0.143,0.112,0xffffff],
      [0.585,0.179,0.134,0xffffff],[0.633,0.104,0.1,0xffffff]],sides),
    profile(0,0,[[0.622,0.079,0.083,0xe8b087],[0.674,0.088,0.11,0xe8b087],
      [0.72,0.144,0.15,0xf5c699],[0.791,0.15,0.156,0xf5c699],
      [0.834,0.165,0.168,0x64402a],[0.869,0.091,0.094,0x4e3024]],sides),
    [0,0.768,-0.052,0.145,0.126,0.072,0x533529],
    [0,0.422,0,0.166,0.033,0.131,0x5b3625],
    ...(close ? [
      profile(0,-0.042,[[0.85,0.051,0.056,0x614126],[0.899,0.079,0.078,0x56321f],[0.929,0.048,0.048,0x734128]],6),
      [0,0.699,0.067,0.025,0.007,0.008,0xb56048],
      [0,0.423,0.071,0.034,0.029,0.012,0xe1b261],
      [0,0.607,0.054,0.048,0.042,0.022,0xf1cb84,0,0,0.78],
      [0,0.511,-0.078,0.121,0.118,0.058,0x966038],
      ...[-1,1].flatMap(side=>[
        [side*0.031,0.739,0.075,0.016,0.024,0.014,0x34231b],
        [side*0.036,0.789,0.071,0.077,0.032,0.027,0x51372a,0,0,-side*0.21],
      ]),
    ] : []),
  ]);
  const gait = new THREE.InstancedBufferAttribute(new Float32Array(MAX_INSTANCES * 2), 2);
  geo.setAttribute("gait", gait.setUsage(THREE.DynamicDrawUsage));
  // Dùng thuộc tính màu riêng để phần tóc và da giữ đúng màu.
  const tint = new THREE.InstancedBufferAttribute(new Float32Array(MAX_INSTANCES * 3), 3);
  geo.setAttribute("tint", tint.setUsage(THREE.DynamicDrawUsage));
  const mat = new THREE.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = "attribute vec2 gait; attribute vec3 tint;\n" + shader.vertexShader
      .replace("#include <color_vertex>", `
        #include <color_vertex>
        if (color.b > 0.99) vColor.rgb *= tint;
        else if (color.r < 0.30 && (position.y > 0.78 || (position.y > 0.69 && position.z < -0.015))) {
          if (tint.r > 0.37 && tint.g < 0.21) vColor.rgb = vec3(0.64,0.67,0.73);
          else if (gait.y > 1.5) vColor.rgb *= vec3(0.42,0.50,0.73);
          else if (gait.y < 0.5) vColor.rgb *= vec3(2.34,2.17,1.68);
        }
      `)
      .replace("#include <begin_vertex>", `
        #include <begin_vertex>
        if (position.y > 0.87 && abs(gait.y - 1.0) > 0.1) transformed.y = 0.852;
        float reach = abs(position.x) > 0.087 && position.y < 0.58
          ? position.y-0.595 : (position.y < 0.3 ? 0.39-position.y : 0.0);
        transformed.z += sign(position.x) * reach * gait.x;
        transformed.y += min(1.0, position.y / 0.39) * abs(gait.x) * 0.029;
      `);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, MAX_INSTANCES);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false; // Lọc riêng từng người trước khi ghi dữ liệu.
  mesh.receiveShadow = true;
  mesh.count = 0;
  return mesh;
}

export class Crowd {
  constructor(parent) {
    const disc = new THREE.CircleGeometry(0.21, 8).rotateX(-Math.PI/2);
    const mat = new THREE.MeshBasicMaterial({color:0x241a27, transparent:true, opacity:0.28, depthWrite:false});
    this.shadow = new THREE.InstancedMesh(disc,mat,MAX_INSTANCES);
    this.shadow.frustumCulled = false;
    this.shadow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.far = makeBatch();
    this.near = makeBatch(true);
    this.mesh = this.far;
    parent.add(this.far, this.near, this.shadow);
    this.visible = [];
    this.representatives = [];
    this.special = [];
    this.slots = new Uint8Array(0);
    this.batched = false;
    this.view = new THREE.Matrix4();
    this.matrix = new THREE.Matrix4();
    this.count = 0;
    this.candidates = 0;
  }

  // Tọa độ trực giao. Loại ngoài khung trước khi dựng bất kỳ khớp nào.
  select(engine, showHumans, showDragons, followId) {
    const {camera, world, camPitch} = engine;
    const m = this.view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
    this.special.length = this.visible.length = 0;
    this.candidates = this.count = this.mesh.count = 0;
    this.far.visible = this.near.visible = this.shadow.visible = false;
    this.mesh = engine.rtH * camera.zoom / 17.2 > 46 ? this.near : this.far;
    const width = (camera.right - camera.left) / camera.zoom;
    const height = (camera.top - camera.bottom) / camera.zoom;
    const padX = 1 + 1.2 / width, padY = 1 + 2.2 / height;
    for (const e of world.entities) {
      if (e.kind !== "chr001" && e.kind !== "chr002") {
        if (showDragons) this.special.push(e);
        continue;
      }
      if (!showHumans) continue;
      if (e.id === followId || e.kind === "chr002") {
        this.special.push(e);
        continue;
      }
      const x = e.x / 16, z = e.y / 16;
      if (Math.abs(m[0]*x + m[8]*z + m[12]) > padX) continue;
      const y = 0.72;
      if (Math.abs(m[1]*x + m[5]*y + m[9]*z + m[13]) > padY) continue;
      this.visible.push(e);
    }
    this.candidates = this.visible.length;
    const budget = engine.entityRenderMode === "3d" ? (this.mesh === this.near ? 640 : MAX_INSTANCES) : 128;
    if (this.candidates > budget) {
      // Ô cố định theo mặt đất để khi lia không đổi người liên tục.
      // Tăng cạnh ô nếu rìa camera vẫn còn nhiều hơn ngân sách.
      let side = Math.max(0.58, Math.sqrt((width+1.2)*(height+2.2) / Math.sin(camPitch) / budget));
      let count;
      do {
        const stride = Math.ceil(world.mw/side) + 1;
        const size = stride * (Math.ceil(world.mh/side) + 1);
        if (size > this.slots.length) this.slots = new Uint8Array(size);
        else this.slots.fill(0,0,size);
        count = 0;
        for (let i=0; i<this.candidates; i++) {
          const e = this.visible[i];
          const key = Math.floor(e.x / (16*side)) + Math.floor(e.y / (16*side)) * stride;
          if (this.slots[key]) continue;
          this.slots[key] = 1;
          this.representatives[count++] = e;
          if (count > budget) break;
        }
        side *= 1.25;
      } while (count > budget);
      this.visible.length = count;
      for (let i=0; i<count; i++) this.visible[i] = this.representatives[i];
    }
    this.count = this.visible.length;
    // Hai ngưỡng tránh nhấp nháy khi số người ở rìa khung dao động.
    this.batched = this.count > (this.batched ? 34 : 48);
    if (engine.entityRenderMode !== "3d" || !this.batched) {
      this.special.push(...this.visible);
      return;
    }
    this.updateInstances(engine);
  }

  updateInstances(engine) {
    const mesh = this.mesh;
    const {gait, tint} = mesh.geometry.attributes;
    for (let i = 0; i < this.count; i++) {
      const e = this.visible[i], x = e.x / 16, z = e.y / 16;
      const speed = Math.hypot(e.vx, e.vy);
      const yaw = speed ? Math.atan2(e.vx, e.vy) : (directions[e.dir] ?? e.id * 2.4);
      const ground = Math.max(0.03,engine.sampleHeight(x,z));
      this.matrix.makeRotationY(yaw).setPosition(x, ground, z);
      mesh.setMatrixAt(i,this.matrix);
      this.matrix.makeTranslation(x,ground+0.022,z);
      this.shadow.setMatrixAt(i,this.matrix);
      const c = palette.get(e.variantKey) || palette.get("default");
      tint.setXYZ(i,c.r,c.g,c.b);
      const swing = speed ? 0.38 * Math.sin(e.animAcc * 0.0006545 * speed + e.id) : 0;
      gait.setXY(i,swing,e.id % 4);
    }
    this.shadow.count = mesh.count = this.count;
    mesh.boundingSphere = null;
    this.shadow.visible = mesh.visible = true;
    for (const attr of [mesh.instanceMatrix, this.shadow.instanceMatrix, tint, gait]) {
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, this.count * attr.itemSize);
      attr.needsUpdate = true;
    }
  }
}
