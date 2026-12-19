/**
 * VuLivingWorld — Hybrid 3D-Pixelized Living World Renderer (Phương án A)
 * -----------------------------------------------------------------------
 * Kiến trúc dựng hình sa bàn sống (tương đương chuẩn kỹ thuật Hearth & Harbor):
 *   1. Camera 3D Orthographic xoay tự do 360° + Zoom mượt + Texel Snapping chống rung pixel.
 *   2. Render vào bộ đệm độ phân giải pixel thấp (NearestFilter) + Hậu kỳ vignette ấm nhẹ.
 *   3. Địa hình 3D liên tục sinh theo Seed + Splatmap 2 kênh (0 đường lưới ô, cỏ loang êm,
 *      bãi cát lượn hữu cơ, đường đá phẳng dịu, ruộng lúa thẳng hàng).
 *   4. Shader nước theo khoảng cách bờ (SDF): 3 tầng nước (xanh ngọc nông -> lục lam -> biển sâu),
 *      sóng bọt bờ xô vào-ra, gợn sóng biển chéo, đốm nắng & nhận bóng đổ thời gian thực.
 *   5. Hệ cây 3D cụm tán (Sồi, Thông, Cây quả — InstancedMesh + gió đung đưa), làng cảng 3D
 *      (nhà gỗ mái ngói/tranh + khói ống khói, lò rèn phát ánh lửa PointLight thật, giếng đá,
 *      tường thành & cổng đá, tháp canh, hải đăng cảng, bến tàu gỗ, cối xay gió quay cánh,
 *      thuyền buồm rẽ sóng tạo vệt bọt chữ V) — KHÔNG viền đen, đổ bóng Mặt Trời thời gian thực.
 *   6. Nhân vật 2D Pixel Billboard (Người, Long Tộc, Thanh Long, Rồng Lửa) lấy hình chiếu
 *      từ mẫu 3D, tự quay đúng 8 hướng theo góc camera xoay!
 *   7. 4 mùa đồng bộ (Xuân/Hạ/Thu/Đông) + Chu kỳ Ngày/Đêm 4 phút thực (chuẩn Luật L11).
 */
import * as THREE from "./files/vendor/three.module.js";
import { createEntity3DVisual } from "./files/shared/entities3d.js?v=35";
import {PixelStage} from "./files/shared/pixel-stage.js?v=30";
import {SEASON_THEMES, hash2i} from "./files/shared/nature.js?v=30";
import {shipVariants} from "./files/shared/architecture.js?v=30";
import {geometry, landmarks, mountStructure, makeSceneryMaterial, initSmoke, animateStructures, poseShip} from "./files/shared/asset-kit.js?v=30";
import { Projections } from "./projections.js?v=35";
import { Crowd } from "./files/shared/crowd.js?v=35";

const WATER_CODES = new Set(["O", "L", "R", "Q"]);
const DIR8_ORDER = ["right", "down_right", "down", "down_left", "left", "up_left", "up", "up_right"];

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ---------------------------------------------------------------------------
// Fast 2D Chamfer Distance Field for Smooth Organic Shorelines
// ---------------------------------------------------------------------------
function computeDistanceField(mask, w, h, maxDist) {
  const INF = 1e6;
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = mask[i] ? 0 : INF;
  const SQ2 = 1.41421356;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) d = Math.min(d, dist[i - w] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - w - 1] + SQ2);
      if (x + 1 < w && y > 0) d = Math.min(d, dist[i - w + 1] + SQ2);
      dist[i] = d;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x + 1 < w) d = Math.min(d, dist[i + 1] + 1);
      if (y + 1 < h) d = Math.min(d, dist[i + w] + 1);
      if (x + 1 < w && y + 1 < h) d = Math.min(d, dist[i + w + 1] + SQ2);
      if (x > 0 && y + 1 < h) d = Math.min(d, dist[i + w - 1] + SQ2);
      dist[i] = Math.min(d, maxDist);
    }
  }
  return dist;
}

function boxBlurField(src, w, h, passes = 2) {
  let a = new Float32Array(src);
  let b = new Float32Array(w * h);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = clamp(y + dy, 0, h - 1);
          for (let dx = -1; dx <= 1; dx++) {
            const nx = clamp(x + dx, 0, w - 1);
            sum += a[ny * w + nx];
            cnt++;
          }
        }
        b[y * w + x] = sum / cnt;
      }
    }
    const tmp = a; a = b; b = tmp;
  }
  return a;
}

// ---------------------------------------------------------------------------
export class LivingWorld3DEngine extends PixelStage {
  constructor(canvas) {
    super();
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SEASON_THEMES.default.bgHex);

    // Orthographic 3D camera (rotatable 360°, pixel-snapped every frame!)
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -60, 140);
    this.camTarget = new THREE.Vector3(22, 0.35, 14);
    this.camYaw = Math.PI * 0.21;   // Classic scenic coastal diorama angle (smoothly rotatable 360°!)
    this.camPitch = 0.74;           // ~42° Hearth & Harbor diorama angle
    this.camZoom = 1.24;            // 0.50 .. 6.0
    this.pixelScale = 2;            // Crisp studio pixel density default (2=sharp diorama, 3=balanced, 4=chunky)
    this.season = "default";
    this.timeOfDay = 0.34;          // [0..1]: 0.25 dawn, 0.36 warm morning-noon, 0.72 sunset, 0.90 night
    this.dayCycleAuto = false;      // 4 real minutes / game day (240s) per Law L11
    this.elapsedSec = 0;
    this.sceneTime = { value: 0 };

    this.initStage();

    // Groups for cleanly rebuilding world on seed/size change
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.foliageGroup = new THREE.Group();
    this.worldGroup.add(this.foliageGroup);
    this.entityGroup = new THREE.Group();
    this.scene.add(this.entityGroup);
    this.entity3dGroup = new THREE.Group();
    this.scene.add(this.entity3dGroup);
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    this.entityRenderMode = "3d"; // "3d" (articulated 3D-Pixelized voxel) | "2d" (original 2D pixel billboard)
    this.entity3dMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.entity3dVisuals = new Map();

    this.world = null;
    this.heightGrid = null;
    this.hW = 0;
    this.hH = 0;
    this.terrainUniforms = null;
    this.waterUniforms = null;
    this.texGeo = null;
    this.texOverlay = null;
    this.pointLights = [];
    this.glowMeshes = [];
    this.windmills = [];
    this.ships = [];
    this.smokePuffs = [];
    this.wakePuffs = [];
    this.treePlacements = { oaks: [], pines: [], orchards: [], bushes: [], boulders: [], crops: [], grasses: [] };

    this.entityVisuals = new Map();
    this.followRing = null;
    this.gridOverlay = null;

    this._initFollowRing();
    this.updateSunAndAtmosphere();
  }

  _initFollowRing() {
    const ringGeo = new THREE.RingGeometry(0.42, 0.56, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbe178,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthTest: true,
    });
    this.followRing = new THREE.Mesh(ringGeo, ringMat);
    this.followRing.visible = false;
    this.scene.add(this.followRing);
  }

  _clearGroup(grp) {
    while (grp.children.length > 0) {
      const ch = grp.children[0];
      grp.remove(ch);
      ch.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose();
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  }

  setSeason(seasonKey) {
    this.season = SEASON_THEMES[seasonKey] ? seasonKey : "default";
    const th = SEASON_THEMES[this.season];
    this.scene.background.setHex(th.bgHex);
    if (this.terrainUniforms) {
      this.terrainUniforms.uGrassA.value.setHex(th.grassA);
      this.terrainUniforms.uGrassB.value.setHex(th.grassB);
      this.terrainUniforms.uGrassC.value.setHex(th.grassC);
      this.terrainUniforms.uGrassSpeck.value.setHex(th.grassSpeck);
      this.terrainUniforms.uSavannaA.value.setHex(th.savannaA);
      this.terrainUniforms.uSavannaB.value.setHex(th.savannaB);
      this.terrainUniforms.uForestA.value.setHex(th.forestA);
      this.terrainUniforms.uForestB.value.setHex(th.forestB);
      this.terrainUniforms.uSandA.value.setHex(th.sandA);
      this.terrainUniforms.uSandB.value.setHex(th.sandB);
      this.terrainUniforms.uRoadA.value.setHex(th.roadA);
      this.terrainUniforms.uRoadB.value.setHex(th.roadB);
      this.terrainUniforms.uYardA.value.setHex(th.yardA);
      this.terrainUniforms.uYardB.value.setHex(th.yardB);
      this.terrainUniforms.uFarmSoil.value.setHex(th.farmSoil);
      this.terrainUniforms.uFarmCrop.value.setHex(th.farmCrop);
      this.terrainUniforms.uSwampA.value.setHex(th.swampA);
      this.terrainUniforms.uSwampB.value.setHex(th.swampB);
    }
    if (this.waterUniforms) {
      this.waterUniforms.uFoam.value.setHex(th.waterFoam);
      this.waterUniforms.uShallow.value.setHex(th.waterShallow);
      this.waterUniforms.uMid.value.setHex(th.waterMid);
      this.waterUniforms.uDeep.value.setHex(th.waterDeep);
    }
    if (this.world) {
      this._rebuildFoliageInstances();
    }
  }

  setEntityRenderMode(mode) {
    this.entityRenderMode = mode === "2d" ? "2d" : "3d";
    this.entity3dGroup.visible = this.entityRenderMode === "3d";
    this.entityGroup.visible = this.entityRenderMode === "2d";
  }

  setPixelScale(px) {
    this.autoDetail = px === 0;
    this.pixelScale = this.autoDetail ? 2 : clamp(Math.round(px), 1, 5);
    this.resize();
  }

  setTimeOfDay(t01) {
    this.timeOfDay = ((t01 % 1) + 1) % 1;
    this.updateSunAndAtmosphere();
  }

  sampleHeight(wx, wz) {
    if (!this.heightGrid || !this.world) return 0.36;
    const fx = clamp(wx * this.hW / this.world.mw - 0.5, 0, this.hW - 1.001);
    const fz = clamp(wz * this.hH / this.world.mh - 0.5, 0, this.hH - 1.001);
    const x0 = Math.floor(fx), z0 = Math.floor(fz);
    const tx = fx - x0, tz = fz - z0;
    const h00 = this.heightGrid[z0 * this.hW + x0];
    const h10 = this.heightGrid[z0 * this.hW + x0 + 1];
    const h01 = this.heightGrid[(z0 + 1) * this.hW + x0];
    const h11 = this.heightGrid[(z0 + 1) * this.hW + x0 + 1];
    return (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
  }

  // -------------------------------------------------------------------------
  // Build Complete 3D-Pixelized World from Procedural World Grid
  // -------------------------------------------------------------------------
  buildWorld(w) {
    this.world = w;
    this.extras = new Map();
    this.extrasSignature = "";
    this._clearGroup(this.worldGroup);
    this.foliageGroup = new THREE.Group();
    this.worldGroup.add(this.foliageGroup);
    this._clearGroup(this.entityGroup);
    this._clearGroup(this.entity3dGroup);
    this.crowd = new Crowd(this.entity3dGroup);
    this._clearGroup(this.fxGroup);
    this.entityVisuals.clear();
    this.entity3dVisuals.clear();
    this.pointLights = [];
    this.glowMeshes = [];
    this.windmills = [];
    this.ships = [];
    this.smokePuffs = [];
    this.wakePuffs = [];
    this.gridOverlay = null;
    if (this.texGeo) { this.texGeo.dispose(); this.texGeo = null; }
    if (this.texOverlay) { this.texOverlay.dispose(); this.texOverlay = null; }

    const mw = w.mw, mh = w.mh;
    const SUB = 4;
    const sw = mw * SUB, sh = mh * SUB;
    this.hW = sw;
    this.hH = sh;

    // 1. Pre-plan original VuLivingWorld village structures around hubs & coasts so dirt yards bake cleanly!
    const occupied = new Set();
    const buildings = [];
    const wallCells = [];
    const halfWidth = type => type.startsWith("cottage") ? 0.86 :
      ({ citadel: 1.48, forge: 1.2, windmill: 1.44, watchtower: 0.62, lighthouse: 0.55 }[type] ?? 0.48);
    const fits = (x, z, type) => buildings.every(b =>
      Math.max(Math.abs(b.x - x), Math.abs(b.z - z)) >= halfWidth(type) + halfWidth(b.type));
    const harborPiers = [];
    const yardCells = new Set();
    const isW = (c) => WATER_CODES.has(c);
    const bAt = (x, y) => (x >= 0 && x < mw && y >= 0 && y < mh) ? w.baseGrid[y][x] : "O";
    const oAt = (x, y) => (x >= 0 && x < mw && y >= 0 && y < mh) ? (w.overGrid[y][x] || "") : "";

    const canBuildFootprint = (cx, cy, rad = 0) => {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || x >= mw - 2 || y < 2 || y >= mh - 2) return false;
          const b = bAt(x, y);
          if (isW(b) || b === "B" || oAt(x, y)) return false;
          if (occupied.has(`${x},${y}`)) return false;
        }
      }
      return true;
    };
    const markFootprint = (cx, cy, rad = 0) => {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          occupied.add(`${cx + dx},${cy + dy}`);
          yardCells.add(`${cx + dx},${cy + dy}`);
        }
      }
    };

    // Place iconic landmarks at each settlement hub (Citadel Hall, Blacksmith Forge, Cottages, Market, Well, Watchtowers, Windmill, Wall Perimeter!)
    const hubs = w.hubs || [];
    hubs.forEach((hub, hIdx) => {
      // Main Hall / Keep near hub center
      let hallPlaced = false;
      for (let r = 1; r <= 4 && !hallPlaced; r++) {
        for (const [dx, dy] of [[0, -r], [r, 0], [-r, 0], [0, r], [r, -r], [-r, -r]]) {
          const hx = hub.x + dx, hy = hub.y + dy;
          if (canBuildFootprint(hx, hy, 1) && fits(hx + 0.5, hy + 0.5, "citadel")) {
            buildings.push({ type: hIdx === 0 ? "citadel" : "cottage0", x: hx + 0.5, z: hy + 0.5, rot: 0 });
            markFootprint(hx, hy, 1);
            hallPlaced = true;
            break;
          }
        }
      }
      // Forge, Cottages, Market Stalls, Well, Windmill, Lanterns around hub
      const slots = [
        [2, 2, "forge"], [-2, 2, "cottage0"], [3, -1, "cottage1"], [-3, -1, "cottage2"],
        [0, 2, "well"], [2, -2, "market0"], [-2, -2, "market1"], [4, 2, "windmill"],
        [-4, 1, "cottage0"], [1, -3, "cottage1"], [-1, 3, "cottage2"], [3, 3, "watchtower"],
        [-3, 3, "watchtower"], [-3, -3, "watchtower"], [3, -3, "watchtower"],
      ];
      for (const [ox, oy, type] of slots) {
        const rad = type === "forge" ? 1 : 0;
        // Thử ô kế bên nếu mái lấn công trình trước, quay cửa về trung tâm làng.
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const bx = hub.x + ox + dx, by = hub.y + oy + dy;
          if (!canBuildFootprint(bx, by, rad) || !fits(bx + 0.5, by + 0.5, type)) continue;
          const angle = Math.atan2(hub.x - bx, hub.y - by);
          const rot = type === "forge" ? 0 : Math.round(angle / (Math.PI / 2)) * Math.PI / 2;
          buildings.push({ type, x: bx + 0.5, z: by + 0.5, rot });
          markFootprint(bx, by, rad);
          break;
        }
      }

      // Fortified Stone Wall perimeter around primary hub (Hearth & Harbor signature walled town!)
      if (hIdx === 0) {
        const wr = 5;
        for (let wx = hub.x - wr; wx <= hub.x + wr; wx++) {
          for (const wy of [hub.y - wr, hub.y + wr]) {
            if (wx < 2 || wx >= mw - 2 || wy < 2 || wy >= mh - 2) continue;
            if (isW(bAt(wx, wy)) || oAt(wx, wy) || occupied.has(`${wx},${wy}`)) continue;
            // Leave tidy open gate gaps on cardinal axes
            if (Math.abs(wx - hub.x) <= 1 || !fits(wx + 0.5, wy + 0.5, "wall")) continue;
            wallCells.push({ x: wx + 0.5, z: wy + 0.5, rot: 0 });
            occupied.add(`${wx},${wy}`);
          }
        }
        for (let wy = hub.y - wr + 1; wy <= hub.y + wr - 1; wy++) {
          for (const wx of [hub.x - wr, hub.x + wr]) {
            if (wx < 2 || wx >= mw - 2 || wy < 2 || wy >= mh - 2) continue;
            if (isW(bAt(wx, wy)) || oAt(wx, wy) || occupied.has(`${wx},${wy}`)) continue;
            if (Math.abs(wy - hub.y) <= 1 || !fits(wx + 0.5, wy + 0.5, "wall")) continue;
            wallCells.push({ x: wx + 0.5, z: wy + 0.5, rot: Math.PI / 2 });
            occupied.add(`${wx},${wy}`);
          }
        }
      }
    });

    // Bỏ mẩu tường đứng lẻ, khép góc hai đoạn vuông góc.
    const wallKeys = new Set(wallCells.map(c => c.z * mw + c.x));
    for (let i = wallCells.length - 1; i >= 0; i--) {
      const c = wallCells[i];
      const key = c.z * mw + c.x;
      const vertical = wallKeys.has(key + mw) || wallKeys.has(key - mw);
      const horizontal = wallKeys.has(key + 1) || wallKeys.has(key - 1);
      if (!vertical && !horizontal) {
        occupied.delete(`${c.x - 0.5},${c.z - 0.5}`);
        wallCells.splice(i, 1);
      } else if (vertical && !c.rot) {
        c.corner = true;
      }
    }

    // Place 1 Coastal Harbor Lighthouse + 2 Wooden Piers along scenic shoreline near hub[0]
    let lighthousePlaced = false;
    const shoreSpots = [];
    for (let y = 3; y < mh - 3; y++) {
      for (let x = 3; x < mw - 3; x++) {
        if (isW(bAt(x, y)) || oAt(x, y) || occupied.has(`${x},${y}`)) continue;
        // Check adjacent open sea (water + 1 step further water)
        for (const [dx, dy, rot] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
          if (isW(bAt(x + dx, y + dy)) && isW(bAt(x + dx * 2, y + dy * 2))) {
            const dHub = hubs[0] ? Math.hypot(x - hubs[0].x, y - hubs[0].y) : 10;
            shoreSpots.push({ x, y, dx, dy, rot, dHub });
            break;
          }
        }
      }
    }
    shoreSpots.sort((a, b) => a.dHub - b.dHub);
    for (const sp of shoreSpots) {
      if (!lighthousePlaced) {
        if (!fits(sp.x + 0.5, sp.y + 0.5, "lighthouse")) continue;
        buildings.push({ type: "lighthouse", x: sp.x + 0.5, z: sp.y + 0.5, rot: sp.rot });
        markFootprint(sp.x, sp.y, 0);
        lighthousePlaced = true;
      } else if (fits(sp.x + 0.5, sp.y + 0.5, "pier") && harborPiers.length < 3 && harborPiers.every((p) => Math.hypot(p.gx - sp.x, p.gy - sp.y) >= 4.0)) {
        harborPiers.push({
          gx: sp.x, gy: sp.y,
          x: sp.x + 0.5 + sp.dx * 0.95,
          z: sp.y + 0.5 + sp.dy * 0.95,
          rot: sp.rot,
        });
        markFootprint(sp.x, sp.y, 0);
      }
      if (lighthousePlaced && harborPiers.length >= 3) break;
    }

    // 2. Build 4x High-Res Distance Fields & Dual Splatmaps (ZERO tile borders!)
    const waterMask = new Uint8Array(sw * sh);
    const landMask = new Uint8Array(sw * sh);
    const forestF = new Float32Array(sw * sh);
    const savannaF = new Float32Array(sw * sh);
    const roadF = new Float32Array(sw * sh);
    const yardF = new Float32Array(sw * sh);
    const farmF = new Float32Array(sw * sh);
    const swampF = new Float32Array(sw * sh);
    const rawH = new Float32Array(sw * sh);

    for (let sy = 0; sy < sh; sy++) {
      const gy = Math.floor(sy / SUB);
      const ly = (sy % SUB + 0.5) / SUB;
      for (let sx = 0; sx < sw; sx++) {
        const gx = Math.floor(sx / SUB);
        const lx = (sx % SUB + 0.5) / SUB;
        const i = sy * sw + sx;
        const b = bAt(gx, gy);
        const ov = oAt(gx, gy);
        const water = isW(b);
        waterMask[i] = water ? 1 : 0;
        landMask[i] = water ? 0 : 1;

        if (b === "F" || b === "J") forestF[i] = 1.0;
        if (b === "S") savannaF[i] = 1.0;
        if (b === "B" || b === "U") swampF[i] = 1.0;
        if (yardCells.has(`${gx},${gy}`)) yardF[i] = 1.0;
        if (ov === "P") farmF[i] = 1.0;

        // Crisp slender road ribbons connecting cardinal neighbors cleanly
        if (ov === "C" || ov === "D" || ov === "K") {
          const halfW = 0.27;
          let onR = Math.abs(lx - 0.5) <= halfW && Math.abs(ly - 0.5) <= halfW;
          const isR = (x, y) => { const c = oAt(x, y); return c === "C" || c === "D" || c === "K"; };
          if (isR(gx, gy - 1) && ly <= 0.5 && Math.abs(lx - 0.5) <= halfW) onR = true;
          if (isR(gx, gy + 1) && ly >= 0.5 && Math.abs(lx - 0.5) <= halfW) onR = true;
          if (isR(gx - 1, gy) && lx <= 0.5 && Math.abs(ly - 0.5) <= halfW) onR = true;
          if (isR(gx + 1, gy) && lx >= 0.5 && Math.abs(ly - 0.5) <= halfW) onR = true;
          if (onR) roadF[i] = 1.0;
        }

        // Smooth natural terrain relief (flat villages & roads, gentle coastal beach slope, rolling wooded hills)
        if (b === "O") rawH[i] = -0.68;
        else if (water) rawH[i] = -0.24;
        else if (b === "A") rawH[i] = 0.16;
        else if (b === "B" || b === "U") rawH[i] = 0.24;
        else if ((b === "F" || b === "J") && !ov && !occupied.has(`${gx},${gy}`)) rawH[i] = 0.54;
        else rawH[i] = 0.36;
      }
    }

    const maxWaterPx = SUB * 4.5;
    const maxLandPx = SUB * 3.0;
    const distFromLand = computeDistanceField(landMask, sw, sh, maxWaterPx);
    const distFromWater = computeDistanceField(waterMask, sw, sh, maxLandPx);
    const smForest = boxBlurField(forestF, sw, sh, 3);
    const smSavanna = boxBlurField(savannaF, sw, sh, 3);
    const smSwamp = boxBlurField(swampF, sw, sh, 2);
    const smYard = boxBlurField(yardF, sw, sh, 1);
    const smHeight = boxBlurField(rawH, sw, sh, 3);

    // Flatten village hubs/roads cleanly on height grid while preserving soft coastlines
    for (let i = 0; i < sw * sh; i++) {
      if (roadF[i] > 0.5 || yardF[i] > 0.5 || farmF[i] > 0.5) {
        smHeight[i] = Math.max(smHeight[i], 0.34);
      }
    }
    this.heightGrid = smHeight;

    const geoData = new Uint8Array(sw * sh * 4);
    const ovData = new Uint8Array(sw * sh * 4);
    for (let i = 0; i < sw * sh; i++) {
      const k = i * 4;
      geoData[k]     = Math.round(clamp(distFromLand[i] / maxWaterPx, 0, 1) * 255);
      geoData[k + 1] = Math.round(clamp(distFromWater[i] / maxLandPx, 0, 1) * 255);
      geoData[k + 2] = Math.round(clamp(smForest[i], 0, 1) * 255);
      geoData[k + 3] = Math.round(clamp(smSavanna[i], 0, 1) * 255);

      ovData[k]     = Math.round(clamp(roadF[i], 0, 1) * 255);
      ovData[k + 1] = Math.round(clamp(smYard[i], 0, 1) * 255);
      ovData[k + 2] = Math.round(clamp(farmF[i], 0, 1) * 255);
      ovData[k + 3] = Math.round(clamp(smSwamp[i], 0, 1) * 255);
    }

    this.texGeo = new THREE.DataTexture(geoData, sw, sh, THREE.RGBAFormat);
    this.texGeo.minFilter = THREE.LinearFilter;
    this.texGeo.magFilter = THREE.LinearFilter;
    this.texGeo.wrapS = THREE.ClampToEdgeWrapping;
    this.texGeo.wrapT = THREE.ClampToEdgeWrapping;
    this.texGeo.needsUpdate = true;

    this.texOverlay = new THREE.DataTexture(ovData, sw, sh, THREE.RGBAFormat);
    this.texOverlay.minFilter = THREE.LinearFilter;
    this.texOverlay.magFilter = THREE.LinearFilter;
    this.texOverlay.wrapS = THREE.ClampToEdgeWrapping;
    this.texOverlay.wrapT = THREE.ClampToEdgeWrapping;
    this.texOverlay.needsUpdate = true;

    // 3. Build Continuous 3D Terrain Mesh with Custom Quantized Splatmap Shader (Receives Sun Shadows!)
    const segX = Math.min(132, mw * 3);
    const segZ = Math.min(96, mh * 3);
    const terrainGeo = new THREE.PlaneGeometry(mw, mh, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    terrainGeo.translate(mw / 2, 0, mh / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const wx = tPos.getX(i);
      const wz = tPos.getZ(i);
      tPos.setY(i, this.sampleHeight(wx, wz));
    }
    terrainGeo.computeVertexNormals();

    const th = SEASON_THEMES[this.season];
    this.terrainUniforms = {
      uGeoMap: { value: this.texGeo },
      uOvMap: { value: this.texOverlay },
      uWorldSize: { value: new THREE.Vector2(mw, mh) },
      uGrassA: { value: new THREE.Color(th.grassA) },
      uGrassB: { value: new THREE.Color(th.grassB) },
      uGrassC: { value: new THREE.Color(th.grassC) },
      uGrassSpeck: { value: new THREE.Color(th.grassSpeck) },
      uSavannaA: { value: new THREE.Color(th.savannaA) },
      uSavannaB: { value: new THREE.Color(th.savannaB) },
      uForestA: { value: new THREE.Color(th.forestA) },
      uForestB: { value: new THREE.Color(th.forestB) },
      uSandA: { value: new THREE.Color(th.sandA) },
      uSandB: { value: new THREE.Color(th.sandB) },
      uRoadA: { value: new THREE.Color(th.roadA) },
      uRoadB: { value: new THREE.Color(th.roadB) },
      uYardA: { value: new THREE.Color(th.yardA) },
      uYardB: { value: new THREE.Color(th.yardB) },
      uFarmSoil: { value: new THREE.Color(th.farmSoil) },
      uFarmCrop: { value: new THREE.Color(th.farmCrop) },
      uSwampA: { value: new THREE.Color(th.swampA) },
      uSwampB: { value: new THREE.Color(th.swampB) },
    };

    const terrainMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    terrainMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.terrainUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWPos;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", /* glsl */`
          #include <common>
          varying vec3 vWPos;
          uniform sampler2D uGeoMap;
          uniform sampler2D uOvMap;
          uniform vec2 uWorldSize;
          uniform vec3 uGrassA, uGrassB, uGrassC, uGrassSpeck;
          uniform vec3 uSavannaA, uSavannaB, uForestA, uForestB;
          uniform vec3 uSandA, uSandB, uRoadA, uRoadB, uYardA, uYardB;
          uniform vec3 uFarmSoil, uFarmCrop, uSwampA, uSwampB;

          float vlwHash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float vlwNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(vlwHash(i), vlwHash(i + vec2(1.0, 0.0)), u.x),
              mix(vlwHash(i + vec2(0.0, 1.0)), vlwHash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          float vlwFbm(vec2 p) {
            return 0.62 * vlwNoise(p) + 0.38 * vlwNoise(p * 2.13 + vec2(5.2, 1.3));
          }
        `)
        .replace("#include <map_fragment>", /* glsl */`
          // Snap sampling slightly in world-space for ultra-crisp pixel-art biome patches!
          vec2 wp = floor(vWPos.xz * 8.0) / 8.0;
          vec2 mapUv = clamp(vWPos.xz / uWorldSize, 0.001, 0.999);
          vec4 geo = texture2D(uGeoMap, mapUv);
          vec4 ov  = texture2D(uOvMap,  mapUv);

          float landDist = geo.g;
          float forestW  = geo.b;
          float savW     = geo.a;
          float roadW    = ov.r;
          float yardW    = ov.g;
          float farmW    = ov.b;
          float swampW   = ov.a;

          // Broad calm low-contrast meadow patches (EXACT Hearth & Harbor feel, ZERO tile seams!)
          float nBroad = vlwFbm(wp * 0.42);
          float nMed   = vlwFbm(wp * 1.15 + vec2(12.4, 7.1));
          float speck  = vlwHash(floor(vWPos.xz * 4.5));

          vec3 col = (nBroad > 0.60) ? uGrassA : ((nBroad < 0.36) ? uGrassC : uGrassB);
          if (speck > 0.986 && nBroad > 0.44) col = uGrassSpeck;

          // Savanna sunlit golden plains
          float savMask = step(0.48, savW + (nMed - 0.5) * 0.24);
          vec3 savCol = (nBroad > 0.52) ? uSavannaA : uSavannaB;
          col = mix(col, savCol, savMask);

          // Woodland mossy floor
          float forMask = step(0.48, forestW + (nMed - 0.5) * 0.24);
          vec3 forCol = (nBroad > 0.50) ? uForestA : uForestB;
          col = mix(col, forCol, forMask);

          // Marsh / swamp damp peat
          float swMask = step(0.46, swampW + (nMed - 0.5) * 0.20);
          vec3 swCol = (nMed > 0.52) ? uSwampA : uSwampB;
          col = mix(col, swCol, swMask);

          // Điểm cỏ sáng và tối theo cụm, để trống phần lớn nền.
          float fleck = vlwHash(floor(vWPos.xz * 8.0));
          if (speck > 0.76 && fleck > 0.60) {
            col *= fleck > 0.78 ? vec3(1.19,1.13,1.04) : vec3(0.78,0.84,0.90);
          }
          // Smooth organic sandy beach along shoreline (landDist near 0)
          float beachEdge = 0.22 + (nMed - 0.5) * 0.12;
          if (landDist < beachEdge) {
            col = (nBroad > 0.48) ? uSandA : uSandB;
          }

          // Village dirt yards under buildings (warm packed earth)
          if (yardW > 0.42 && landDist >= beachEdge * 0.55) {
            col = (nMed > 0.50) ? uYardA : uYardB;
          }

          // Clean flat warm-stone village roads (ZERO busy grid lines!)
          if (roadW > 0.42) {
            vec2 stone = vWPos.xz * vec2(3.6, 5.0);
            stone.x += 0.5 * mod(floor(stone.y), 2.0);
            float pebble = vlwHash(floor(stone));
            col = mix(uRoadB, uRoadA, step(0.48, pebble));
            if (min(fract(stone.x), fract(stone.y)) < 0.075) col *= 0.78;
          }

          // Neat plowed golden-wheat farmland rows
          if (farmW > 0.45) {
            float furrow = fract(vWPos.z * 4.0);
            col = mix(uFarmSoil, uFarmCrop, furrow > 0.26 ? 0.46 : 0.16);
          }

          // Đá dăm sáng và vệt cỏ tối ở rìa đường, không trải kín mặt cỏ.
          vec2 grainCell=floor(vWPos.xz*vec2(16.0,22.0));
          float grain=fract(52.982*fract(dot(grainCell,vec2(0.06711,0.00583))+0.371*vlwHash(floor(wp*1.9))));
          float rim=max(roadW,yardW);
          if(rim>0.14 && rim<0.49 && grain>0.73) col=mix(col,uRoadB,0.63);
          if(rim<0.42 && farmW<0.45){
            float groundNoise=vlwFbm(wp*2.18);
            col*=groundNoise<0.37?vec3(0.80,0.88,0.85):groundNoise>0.61?vec3(1.12,1.07,1.01):vec3(1.);
            if(grain>0.964 && groundNoise<0.51) col*=1.17;
          }
          diffuseColor.rgb = col;
        `);
    };

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.worldGroup.add(terrainMesh);

    // 4. Build Depth-Based Real-Time Water Plane (Surf Foam Waves + Sea Swells + Receives Shadows!)
    const waterGeo = new THREE.PlaneGeometry(mw + 28, mh + 28, 1, 1);
    waterGeo.rotateX(-Math.PI / 2);
    waterGeo.translate(mw / 2, 0.0, mh / 2);

    this.waterUniforms = {
      uGeoMap: { value: this.texGeo },
      uWorldSize: { value: new THREE.Vector2(mw, mh) },
      uTime: this.sceneTime,
      uFoam: { value: new THREE.Color(th.waterFoam) },
      uShallow: { value: new THREE.Color(th.waterShallow) },
      uMid: { value: new THREE.Color(th.waterMid) },
      uDeep: { value: new THREE.Color(th.waterDeep) },
    };

    const waterMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: true,
    });
    waterMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.waterUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWPos;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", /* glsl */`
          #include <common>
          varying vec3 vWPos;
          uniform sampler2D uGeoMap;
          uniform vec2 uWorldSize;
          uniform float uTime;
          uniform vec3 uFoam, uShallow, uMid, uDeep;

          float wHash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float wNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(wHash(i), wHash(i + vec2(1.0, 0.0)), u.x),
              mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
        `)
        .replace("#include <map_fragment>", /* glsl */`
          vec2 wp = floor(vWPos.xz * 7.0) / 7.0;
          vec2 mapUv = vWPos.xz / uWorldSize;
          bool inBounds = mapUv.x >= 0.0 && mapUv.x <= 1.0 && mapUv.y >= 0.0 && mapUv.y <= 1.0;
          float wDist = inBounds ? texture2D(uGeoMap, mapUv).r : 1.0;

          float nWave = wNoise(wp * 0.75 + vec2(uTime * 0.16, -uTime * 0.10));
          float dEff  = wDist + (nWave - 0.5) * 0.08;

          // Chia nước thành dải màu, nhiễu neo theo mặt đất để tránh rung.
          float rib=wNoise(vec2(wp.x*2.7-wp.y*0.6,wp.y*4.4)+uTime*0.15);
          float zone=dEff+(rib-0.5)*0.064;
          float shallows=floor(5.0*smoothstep(0.027,0.34,zone))/5.0;
          float offshore=floor(5.0*smoothstep(0.29,0.79,zone))/5.0;
          vec3 wCol=mix(mix(uShallow,uMid,shallows),uDeep,offshore);
          float alpha=mix(0.71,1.0,smoothstep(0.0,0.23,dEff));
          float surf=sin(dEff*32.0+uTime*1.85+nWave*4.2);
          if(wDist>0.001 && wDist<0.27){
            float curl=smoothstep(0.34,0.72,rib);
            float line=1.0-smoothstep(0.012,0.036,dEff-0.017*sin(uTime*1.7+nWave*7.0));
            float broken=step(0.86,surf)*curl*0.75;
            wCol=mix(wCol,uFoam,max(line*(0.27+0.65*curl),broken));
            alpha=max(alpha,line*0.91);
          }

          // Gentle diagonal open-sea current swells & subtle soft cyan-white sun glints
          float swell = sin((wp.x * 1.15 - wp.y * 0.85) * 1.65 - uTime * 0.75 + nWave * 2.4);
          if (dEff >= 0.36 && swell > 0.84 && nWave > 0.49) {
            wCol = mix(wCol, uMid, 0.23);
          }
          float glintCell = wNoise(vec2(wp.x * 1.5 + uTime * 0.22, wp.y * 1.5 - uTime * 0.14));
          vec2 fine=floor(vWPos.xz*24.0)/24.0;
          float glintFine=wNoise(vec2(fine.x*3.1-uTime*0.35,fine.y*14.2+uTime*0.41));
          wCol*=0.96+0.026*floor(rib*4.0);
          if (dEff >= 0.32 && glintCell * glintFine > 0.65) {
            wCol = mix(wCol,uFoam,0.41);
          }

          diffuseColor = vec4(wCol, clamp(alpha, 0.0, 1.0));
        `);
    };

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.receiveShadow = true;
    this.worldGroup.add(waterMesh);

    // 5. Place 3D Village Buildings, Citadel, Stone Walls, Harbor Lighthouse, Piers & Windmills!
    const sharedMat = makeSceneryMaterial();
    for (const b of buildings) {
      const by = Math.max(0.18, this.sampleHeight(b.x, b.z) - 0.04);
      const [code, variant] = landmarks[b.type];
      mountStructure(this, sharedMat, code, variant, b.x, by, b.z, b.rot);
    }

    // Instanced Stone Wall segments
    if (wallCells.length > 0) {
      const wallGeo = geometry("bld004");
      const wallInst = new THREE.InstancedMesh(wallGeo, sharedMat, wallCells.length);
      wallInst.castShadow = true;
      wallInst.receiveShadow = true;
      const dObj = new THREE.Object3D();
      wallCells.forEach((wc, idx) => {
        dObj.position.set(wc.x, Math.max(0.24, this.sampleHeight(wc.x, wc.z) - 0.04), wc.z);
        dObj.rotation.set(0, wc.rot, 0);
        dObj.scale.set(1, 1, wc.corner ? 2.4 : 1);
        dObj.updateMatrix();
        wallInst.setMatrixAt(idx, dObj.matrix);
      });
      wallInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(wallInst);
    }

    // Coastal Wooden Piers + Street Lanterns near cobble roads
    const pierGeo = geometry("bld009");
    for (const p of harborPiers) {
      mountStructure(this, sharedMat, "bld009", "default", p.x, 0.02, p.z, p.rot, pierGeo.clone());
    }
    pierGeo.dispose();

    const lanternGeo = geometry("prp009");
    let lanternCount = 0;
    for (let y = 2; y < mh - 2 && lanternCount < 6; y += 3) {
      for (let x = 2; x < mw - 2 && lanternCount < 6; x += 4) {
        if (oAt(x, y) || isW(bAt(x, y)) || occupied.has(`${x},${y}`)) continue;
        const nearC = oAt(x + 1, y) === "C" || oAt(x - 1, y) === "C" || oAt(x, y + 1) === "C" || oAt(x, y - 1) === "C";
        if (nearC && fits(x + 0.5, y + 0.5, "lantern")) {
          const ly = Math.max(0.24, this.sampleHeight(x + 0.5, y + 0.5) - 0.02);
          mountStructure(this, sharedMat, "prp009", "default", x + 0.5, ly, y + 0.5, 0, lanternGeo.clone());
          occupied.add(`${x},${y}`);
          lanternCount++;
        }
      }
    }
    lanternGeo.dispose();

    // 6. Scatter Natural Breathing Groves of 3D Trees, Bushes & Mossy Boulders!
    const oaks = [], pines = [], orchards = [], bushes = [], boulders = [];
    const crops = [], grasses = [], flowers = [];
    for (let y = 1; y < mh - 1; y++) {
      for (let x = 1; x < mw - 1; x++) {
        const b = bAt(x, y);
        const ov = oAt(x, y);
        if (ov === "P") {
          crops.push({ x: x + 0.5, y: this.sampleHeight(x + 0.5, y + 0.5) - 0.04, z: y + 0.5, rot: 0, sc: 1 });
        }
        if (isW(b) || ov || occupied.has(`${x},${y}`)) continue;
        const h = hash2i(x, y, w.seed + 71);
        const jx = x + 0.25 + ((h & 15) / 15) * 0.5;
        const jz = y + 0.25 + (((h >> 4) & 15) / 15) * 0.5;
        const py = this.sampleHeight(jx, jz) - 0.04;
        const rot = ((h >> 8) & 7) * (Math.PI / 4);
        const sc = 0.85 + (((h >> 11) & 7) / 7) * 0.34;

        if (["G","S","F","J"].includes(b) && py>0.217) {
          const nearPath=[[1,0],[0,1],[-1,0],[0,-1]].some(([dx,dy])=>
            oAt(x+dx,y+dy) || occupied.has(`${x+dx},${y+dy}`));
          if(nearPath || h%4===0 || (b==="F" && h%2===0)){
            (h%5===0?flowers:grasses).push({x:jx,y:py,z:jz,rot,sc:sc*(0.57+0.48*((h>>>18)%9)/8)});
          }
        }
        if (b === "F" || b === "J") {
          // Lush breathable woodland groves (mix of Pines & Oaks with open sightlines!)
          if (h % 5 < 2) {
            (h % 3 === 0 ? oaks : pines).push({ x: jx, y: py, z: jz, rot, sc });
          } else if (h % 13 === 0) {
            bushes.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.9 });
          }
        } else if (b === "G") {
          // Keep open meadows serene & spacious (<4% scattered groves & orchard trees!)
          if (h % 37 === 0) {
            orchards.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.95 });
          } else if (h % 43 === 1) {
            oaks.push({ x: jx, y: py, z: jz, rot, sc });
          } else if (h % 59 === 2) {
            bushes.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.85 });
          }
        } else if (b === "S") {
          // Wide sunlit golden plains with occasional stone outcrop or dry oak
          if (h % 47 === 0) boulders.push({ x: jx, y: py, z: jz, rot, sc });
          else if (h % 79 === 3) oaks.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.88 });
        }
      }
    }
    // Dùng chung vị trí với bộ chọn đích và kiểm tra đường đi của demo.
    w.walkTargets = new Map();
    w.blockedCells = new Set();
    for (const key of occupied) {
      const [x, z] = key.split(",").map(Number);
      w.blockedCells.add(z * mw + x);
    }
    for (const item of [...oaks, ...pines, ...orchards, ...boulders]) {
      w.blockedCells.add(Math.floor(item.z) * mw + Math.floor(item.x));
    }
    this.treePlacements = { oaks, pines, orchards, bushes, boulders, crops, grasses, flowers };
    this._rebuildFoliageInstances();

    // 7. Spawn Sailing Wooden Boats / Longships patrolling open sea lanes!
    const seaTiles = [];
    for (let y = 2; y < mh - 2; y++) {
      for (let x = 2; x < mw - 2; x++) {
        if (bAt(x, y) === "O" && bAt(x + 1, y) === "O" && bAt(x - 1, y) === "O" && bAt(x, y + 1) === "O" && bAt(x, y - 1) === "O") {
          seaTiles.push({ x: x + 0.5, z: y + 0.5 });
        }
      }
    }
    const targetShips = Math.min(6, Math.floor(seaTiles.length / 22));
    for (let s = 0; s < targetShips; s++) {
      const pick = seaTiles[Math.floor(((s + 0.5) / Math.max(1, targetShips)) * seaTiles.length)];
      if (!pick) break;
      const shipMesh = new THREE.Mesh(geometry("prp008", shipVariants[s % shipVariants.length]), sharedMat);
      shipMesh.castShadow = true;
      shipMesh.receiveShadow = true;
      shipMesh.position.set(pick.x, 0.02, pick.z);
      this.worldGroup.add(shipMesh);
      this.ships.push({
        mesh: shipMesh,
        cx: pick.x,
        cz: pick.z,
        rx: 1.6 + (s % 3) * 0.7,
        rz: 1.1 + ((s + 1) % 3) * 0.6,
        phase: s * 1.35,
        speed: 0.24 + (s % 3) * 0.06,
        wakeAcc: 0,
      });
    }

    // 8. Initialize Smoke & Ship V-Wake Particle Pools (Crisp Tiny Pixel Cubes!)
    this._initFxParticles();

    // 9. Optional subtle world grid overlay (toggled via UI checkbox)
    const gridHelper = new THREE.GridHelper(Math.max(mw, mh), Math.max(mw, mh), 0xffffff, 0xffffff);
    gridHelper.position.set(mw / 2, 0.40, mh / 2);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.14;
    gridHelper.visible = false;
    this.worldGroup.add(gridHelper);
    this.gridOverlay = gridHelper;

    this.centerCamera();
    this.updateSunAndAtmosphere();
  }

  _rebuildFoliageInstances() {
    this._clearGroup(this.foliageGroup);
    const mat = makeSceneryMaterial(this.sceneTime);
    const dObj = new THREE.Object3D();

    const addInst = (list, geo) => {
      if (!list.length) { geo.dispose(); return; }
      const inst = new THREE.InstancedMesh(geo, mat, list.length);
      inst.castShadow = list !== this.treePlacements.grasses && list !== this.treePlacements.crops;
      inst.receiveShadow = true;
      list.forEach((p, idx) => {
        dObj.position.set(p.x, p.y, p.z);
        dObj.rotation.set(0, p.rot, 0);
        dObj.scale.setScalar(p.sc);
        dObj.updateMatrix();
        inst.setMatrixAt(idx, dObj.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      this.foliageGroup.add(inst);
    };

    const tiles = {oaks:"prp001", pines:"prp002", orchards:"prp003", bushes:"prp004",
      boulders:"prp007", crops:"prp013", grasses:"prp006"};
    for(const [list, code] of Object.entries(tiles)){
      addInst(this.treePlacements[list], geometry(code, this.season));
    }
    const roots=[];
    if(this.season!=="winter"){
      for(const item of [...this.treePlacements.oaks,...this.treePlacements.pines]){
        const {x,z,rot,sc}=item;
        if(hash2i(Math.floor(x),Math.floor(z))%3===1)continue;
        const a=x+Math.cos(rot)*0.37,b=z+Math.sin(rot)*0.39;
        const y=this.sampleHeight(a,b);
        if(y>0.225)roots.push({x:a,y:y-0.024,z:b,rot,sc});
      }
    }
    if(roots.length)addInst(roots,geometry("prp014",this.season));
    addInst(this.treePlacements.flowers,geometry("prp005",this.season));
  }

  _initFxParticles() {
    initSmoke(this);
    const wakeGeo = new THREE.PlaneGeometry(0.18, 0.18);
    wakeGeo.rotateX(-Math.PI / 2);
    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xe6f7f4,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(wakeGeo, wakeMat.clone());
      m.visible = false;
      this.fxGroup.add(m);
      this.wakePuffs.push({ mesh: m, life: 0, maxLife: 1.4, vx: 0, vz: 0 });
    }
  }

  centerCamera() {
    if (!this.world) return;
    const hub = this.world.hubs?.[0];
    if (hub) {
      this.camTarget.set(hub.x + 0.5, 0.56, hub.y + 0.5);
    } else {
      this.camTarget.set(this.world.mw / 2, 0.36, this.world.mh / 2);
    }
  }

  // -------------------------------------------------------------------------
  // Sync & Render 2D Outlined Pixel Billboards (Humans, Dragonkin & 2 Dragons!)
  // -------------------------------------------------------------------------
  _syncEntities(dtSec, showHumans, showDragons, followId) {
    if (!this.world) return;
    const is3dMode = this.entityRenderMode === "3d";
    this.entity3dGroup.visible = is3dMode;
    this.entityGroup.visible = !is3dMode;

    this.crowd.select(this, showHumans, showDragons, followId);
    if (is3dMode) {
      let followTargetPos = null;
      let followIsBig = false;
      const activeIds = new Set();

      for (const e of this.crowd.special) {
        const isHuman = e.kind === "chr001" || e.kind === "chr002";
        const isDragon = e.kind === "crt003" || e.kind === "crt004";
        if (isHuman && !showHumans) continue;
        if (isDragon && !showDragons) continue;

        activeIds.add(e.id);
        let vis3d = this.entity3dVisuals.get(e.id);
        if (!vis3d) {
          vis3d = createEntity3DVisual(e, this.entity3dMat);
          this.entity3dGroup.add(vis3d.root);
          this.entity3dVisuals.set(e.id, vis3d);
        }
        vis3d.root.visible = true;
        const wx = e.x / 16.0;
        const wz = e.y / 16.0;
        const groundY = Math.max(0.03, this.sampleHeight(wx, wz));
        vis3d.update(e, dtSec, groundY, this.elapsedSec);

        if (followId === e.id) {
          followTargetPos = new THREE.Vector3(wx, groundY, wz);
          followIsBig = isDragon;
        }
      }

      for (const [eid, vis3d] of this.entity3dVisuals.entries()) {
        if (activeIds.has(eid)) continue;
        vis3d.root.visible = false;
        if (this.entity3dVisuals.size > 64) {
          this.entity3dGroup.remove(vis3d.root);
          vis3d.root.traverse(obj => {
            obj.geometry?.dispose();
            if (obj.material && obj.material !== this.entity3dMat) obj.material.dispose();
          });
          this.entity3dVisuals.delete(eid);
        }
      }

      if (followTargetPos) {
        this.followRing.visible = true;
        this.followRing.position.set(followTargetPos.x, followTargetPos.y + 0.04, followTargetPos.z);
        this.followRing.scale.setScalar(followIsBig ? 2.1 : 1.0);
      } else {
        this.followRing.visible = false;
      }
      return;
    }

    this.projections ??= new Projections();
    // Camera right & screen-down basis vectors in XZ plane for true camera-relative 8-direction heading!
    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();
    const camScreenDown = new THREE.Vector3(-camForward.x, 0, -camForward.z).normalize();

    const activeIds = new Set();
    let followTargetPos = null;

    for (const e of this.crowd.special) {
      const isHuman = e.kind === "chr001" || e.kind === "chr002";
      const isDragon = e.kind === "crt003" || e.kind === "crt004";
      if (isHuman && !showHumans) continue;
      if (isDragon && !showDragons) continue;

      activeIds.add(e.id);
      let vis = this.entityVisuals.get(e.id);
      if (!vis) {
        const isBig = isDragon;
        const sizeWorld = e.kind === "chr001" ? 0.68 : (e.kind === "chr002" ? 1.06 : (e.kind === "crt003" ? 2.55 : 3.15));
        const quadGeo = new THREE.PlaneGeometry(sizeWorld, sizeWorld);
        const mat = new THREE.MeshBasicMaterial({alphaTest:0.5});
        const mesh = new THREE.Mesh(quadGeo, mat);
        mesh.renderOrder = isBig ? 4 : 2;
        this.entityGroup.add(mesh);

        // Ground shadow disc synced to sun offset & Dragon flight altitude
        const shRad = e.kind === "chr001" ? 0.24 : (e.kind === "chr002" ? 0.34 : (e.kind === "crt003" ? 0.78 : 0.98));
        const shGeo = new THREE.CircleGeometry(shRad, 14);
        shGeo.rotateX(-Math.PI / 2);
        const shMat = new THREE.MeshBasicMaterial({
          color: 0x0b1218,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        });
        const shMesh = new THREE.Mesh(shGeo, shMat);
        shMesh.renderOrder = 1;
        this.entityGroup.add(shMesh);

        vis = { mesh, mat, shMesh, sizeWorld, entity: e };
        this.entityVisuals.set(e.id, vis);
      }

      // Compute camera-relative 8-dir row
      let dirKey = e.dir || "down";
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.05) {
        const sdx = (e.vx * camRight.x + e.vy * camRight.z);
        const sdy = (e.vx * camScreenDown.x + e.vy * camScreenDown.z);
        const idx = ((Math.round(Math.atan2(sdy, sdx) / (Math.PI / 4)) % 8) + 8) % 8;
        dirKey = DIR8_ORDER[idx];
      }

      const target = this.projections.frame(this.renderer,e,DIR8_ORDER.indexOf(dirKey));
      vis.mat.map = target.texture;
      vis.mat.color.copy(this.spriteLightTint);

      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const groundY = Math.max(0.03, this.sampleHeight(wx, wz));
      const liftY = (e.altitude || 0) * 0.12 + (e.airborne ? 0.65 : 0.0);
      const anchorFrac = isDragon ? 0.64 : 0.88;

      // Upright billboard facing camera
      vis.mesh.position.set(wx, groundY + liftY + vis.sizeWorld * (anchorFrac - 0.5), wz);
      vis.mesh.quaternion.copy(this.camera.quaternion);
      vis.mesh.visible = true;

      // Ground shadow shifts slightly with sun direction & fades subtly when high in air
      const shOffX = 0.14 + liftY * 0.35;
      const shOffZ = 0.12 + liftY * 0.22;
      vis.shMesh.position.set(wx + shOffX, groundY + 0.025, wz + shOffZ);
      const shScale = clamp(1.0 - liftY * 0.08, 0.55, 1.05);
      vis.shMesh.scale.setScalar(shScale);
      vis.shMesh.material.opacity = clamp(0.36 - liftY * 0.04, 0.16, 0.36);
      vis.shMesh.visible = true;

      if (followId === e.id) {
        followTargetPos = new THREE.Vector3(wx, groundY, wz);
      }
    }

    // Hide visuals for toggled-off categories
    for (const [eid, vis] of this.entityVisuals.entries()) {
      if (!activeIds.has(eid)) {
        vis.mesh.visible = false;
        vis.shMesh.visible = false;
        if (this.entityVisuals.size > 144) {
          for (const mesh of [vis.mesh, vis.shMesh]) {
            this.entityGroup.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
          }
          this.entityVisuals.delete(eid);
        }
      }
    }

    if (followTargetPos) {
      this.followRing.visible = true;
      this.followRing.position.set(followTargetPos.x, followTargetPos.y + 0.04, followTargetPos.z);
    } else {
      this.followRing.visible = false;
    }
  }

  // -------------------------------------------------------------------------
  // Resize & Per-Frame Update + Pixel-Snapped Render
  // -------------------------------------------------------------------------
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 960));
    const cssH = Math.max(200, Math.round(rect.height || 560));
    if (this.canvas.width !== cssW || this.canvas.height !== cssH) {
      this.renderer.setSize(cssW, cssH, false);
    }
    const scale = this.autoDetail ? (this.camZoom >= 1.8 ? 1 : 2) : this.pixelScale;
    const newRtW = Math.max(160, Math.floor(cssW / scale));
    const newRtH = Math.max(120, Math.floor(cssH / scale));
    if (newRtW !== this.rtW || newRtH !== this.rtH) {
      this.rtW = newRtW;
      this.rtH = newRtH;
      this.rt.setSize(this.rtW, this.rtH);
    }
  }

  _updateCamera(followEntity, dtSec) {
    if (followEntity) {
      const fx = followEntity.x / 16.0;
      const fz = followEntity.y / 16.0;
      const height = this.entityRenderMode === "3d" ? (followEntity.altitude || 0) * 0.15 : 0;
      const fy = Math.max(0.20, this.sampleHeight(fx, fz)) + height;
      const lerpK = Math.min(1, dtSec * 6.0);
      this.camTarget.x += (fx - this.camTarget.x) * lerpK;
      this.camTarget.z += (fz - this.camTarget.z) * lerpK;
      this.camTarget.y += (fy - this.camTarget.y) * lerpK;
    }
    if (this.world) {
      this.camTarget.x = clamp(this.camTarget.x, 1, this.world.mw - 1);
      this.camTarget.z = clamp(this.camTarget.z, 1, this.world.mh - 1);
    }

    const aspect = this.rtW / Math.max(1, this.rtH);
    const baseHalfH = 8.6; // Shows ~17 world units vertically at 1x zoom (crisp diorama framing!)
    this.camera.left = -baseHalfH * aspect;
    this.camera.right = baseHalfH * aspect;
    this.camera.top = baseHalfH;
    this.camera.bottom = -baseHalfH;
    this.camera.zoom = this.camZoom;
    this.camera.updateProjectionMatrix();

    // Place orthographic camera on sphere around camTarget
    const dist = 34;
    const horiz = Math.cos(this.camPitch) * dist;
    const camX = this.camTarget.x + Math.sin(this.camYaw) * horiz;
    const camY = this.camTarget.y + Math.sin(this.camPitch) * dist;
    const camZ = this.camTarget.z + Math.cos(this.camYaw) * horiz;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.camTarget);
    this.camera.updateMatrixWorld();

    // CRITICAL: Texel Snapping — lock camera view-plane to exact multiples of 1 virtual pixel!
    // Eliminates pixel shimmer/crawl completely when panning or rotating!
    const worldPerPxX = (this.camera.right - this.camera.left) / (this.camera.zoom * this.rtW);
    const worldPerPxY = (this.camera.top - this.camera.bottom) / (this.camera.zoom * this.rtH);
    const viewRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const viewUp = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    const projX = this.camTarget.dot(viewRight);
    const projY = this.camTarget.dot(viewUp);
    const snapDx = Math.round(projX / worldPerPxX) * worldPerPxX - projX;
    const snapDy = Math.round(projY / worldPerPxY) * worldPerPxY - projY;
    this.camera.position.addScaledVector(viewRight, snapDx).addScaledVector(viewUp, snapDy);
    this.camera.updateMatrixWorld();
  }

  _updateAnimations(dtSec) {
    this.elapsedSec += dtSec;
    this.sceneTime.value = this.elapsedSec;
    for(const sample of this.extras.values())sample.update?.(this.elapsedSec,dtSec);
    if (this.dayCycleAuto) {
      // Exact VuLivingWorld Law L11: 4 real minutes (240 seconds) = 1 full game day!
      this.timeOfDay = (this.timeOfDay + dtSec / 240.0) % 1.0;
    }
    this.updateSunAndAtmosphere();

    animateStructures(this, dtSec);

    // Sail wooden ships along open ocean & emit white pixel V-wake trails!
    let nextWakeIdx = 0;
    for (const sh of this.ships) {
      const ang = this.elapsedSec * sh.speed + sh.phase;
      const nx = sh.cx + Math.cos(ang) * sh.rx;
      const nz = sh.cz + Math.sin(ang) * sh.rz;
      const vx = -Math.sin(ang) * sh.rx * sh.speed;
      const vz = Math.cos(ang) * sh.rz * sh.speed;
      const yaw = Math.atan2(vx, vz);
      poseShip(sh.mesh, this.elapsedSec, sh.phase, nx, nz, yaw);

      sh.wakeAcc += dtSec;
      if (sh.wakeAcc >= 0.26) {
        sh.wakeAcc = 0;
        for (const side of [-1, 1]) {
          // Find free wake slot
          while (nextWakeIdx < this.wakePuffs.length && this.wakePuffs[nextWakeIdx].life > 0) nextWakeIdx++;
          const wp = this.wakePuffs[nextWakeIdx % this.wakePuffs.length];
          nextWakeIdx = (nextWakeIdx + 1) % this.wakePuffs.length;
          const backX = -Math.sin(yaw), backZ = -Math.cos(yaw);
          const sideX = Math.cos(yaw) * side, sideZ = -Math.sin(yaw) * side;
          wp.mesh.position.set(nx + backX * 0.58 + sideX * 0.22, 0.022, nz + backZ * 0.58 + sideZ * 0.22);
          wp.vx = sideX * 0.26;
          wp.vz = sideZ * 0.26;
          wp.life = wp.maxLife;
          wp.mesh.visible = true;
        }
      }
    }

    for (const wp of this.wakePuffs) {
      if (wp.life <= 0) continue;
      wp.life -= dtSec;
      if (wp.life <= 0) {
        wp.mesh.visible = false;
      } else {
        const f = wp.life / wp.maxLife;
        wp.mesh.position.x += wp.vx * dtSec;
        wp.mesh.position.z += wp.vz * dtSec;
        wp.mesh.scale.setScalar(0.65 + (1.0 - f) * 0.85);
        wp.mesh.material.opacity = f * 0.68;
      }
    }
  }

  panByScreenDelta(dxCss, dyCss) {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const frustumW = (this.camera.right - this.camera.left) / this.camera.zoom;
    const frustumH = (this.camera.top - this.camera.bottom) / this.camera.zoom;

    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    const rightXZ = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();
    const forwardXZ = new THREE.Vector3(camForward.x, 0, camForward.z).normalize();

    const moveRight = -(dxCss / w) * frustumW;
    const moveFwd = (dyCss / h) * frustumH / Math.max(0.35, Math.sin(this.camPitch));
    this.camTarget.addScaledVector(rightXZ, moveRight).addScaledVector(forwardXZ, moveFwd);
  }

  pickEntityAtScreen(clientX, clientY) {
    if (!this.world) return null;
    const rect = this.canvas.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (this.entityRenderMode === "3d") {
      // Tọa độ thân và cánh khi bay khác xa điểm neo dưới đất.
      const ray = new THREE.Raycaster();
      ray.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
      let nearest = Infinity, selected = null;
      for (const e of this.crowd.special) {
        const root = this.entity3dVisuals.get(e.id)?.root;
        if (!root?.visible) continue;
        const hit = ray.intersectObject(root, true).find(h => h.object.visible && h.object.castShadow);
        if (hit && hit.distance < nearest) {
          nearest = hit.distance;
          selected = e;
        }
      }
      if (this.crowd.mesh.visible) {
        const hit = ray.intersectObject(this.crowd.mesh, false)[0];
        if (hit && hit.distance < nearest) selected = this.crowd.visible[hit.instanceId];
      }
      if (selected) return selected;
    }
    const p = new THREE.Vector3();
    let best = null;
    let bestD = 0.085; // NDC hit radius
    for (const e of this.crowd.special) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const gy = Math.max(0.03, this.sampleHeight(wx, wz));
      if (this.entityRenderMode === "3d") {
        const root = this.entity3dVisuals.get(e.id)?.root;
        if (!root?.visible) continue;
        if (e.kind === "crt003") p.copy(this.entity3dVisuals.get(e.id).head.position);
        else {
          p.copy(root.position);
          p.y += e.kind === "crt004" ? 0.8 : 0.45;
        }
      } else {
        const lift = e.kind === "crt003" ? 2.2 : ((e.altitude || 0) * 0.12 + 0.45);
        p.set(wx, gy + lift, wz);
      }
      p.project(this.camera);
      const d = Math.hypot(p.x - ndcX, p.y - ndcY);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  renderFrame({
    dtSec,
    playing,
    speed,
    showHumans,
    showDragons,
    showGrid,
    followId,
  }) {
    this.resize();
    if (!this.world) return;

    if (this.gridOverlay) {
      this.gridOverlay.visible = Boolean(showGrid);
    }

    if (playing) {
      this._updateAnimations(dtSec * speed);
    } else {
      this.updateSunAndAtmosphere();
    }

    const followEnt = followId ? this.world.entities.find((e) => e.id === followId) : null;
    this._updateCamera(followEnt, dtSec);
    this._syncEntities(playing ? dtSec * speed : 0, showHumans, showDragons, followId);

    this.drawStage();
    this.projections?.trim();
  }
}
