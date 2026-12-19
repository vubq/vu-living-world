import {loadExtras,token} from "./releases.js?v=30";
import "./icons.js?v=30";
import {
  MINIMAP_COLORS,
  generateProceduralWorld,
  populateDemo,
  updateWorldEntities,
} from "./world-gen.js?v=30";
import { LivingWorld3DEngine } from "./world3d.js?v=35";


const $ = id=>document.getElementById(id);
function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.hidden = true;
  }, 1800);
}

let lastTs = 0;
let fpsFrames = 0;
let fpsLastTs = 0;

function tick(ts) {
  requestAnimationFrame(tick);
  if (document.hidden) {
    lastTs = ts;
    return;
  }
  const dt = lastTs ? Math.min(64, ts - lastTs) : 16;
  lastTs = ts;

  fpsFrames++;
  if (ts - fpsLastTs >= 600) {
    const fps = Math.round((fpsFrames * 1000) / (ts - fpsLastTs));

    if ($("worldFpsHud")) $("worldFpsHud").textContent = `${fps} fps`;
    fpsFrames = 0;
    fpsLastTs = ts;
  }

  if (worldState.active) {
    drawProceduralWorld(dt);
    return;
  }

}

const WORLD_SIZES = [
  { id: "sm", label: "32×20 (Gọn)", mw: 32, mh: 20 },
  { id: "md", label: "44×28 (Chuẩn)", mw: 44, mh: 28 },
  { id: "lg", label: "60×38 (Rộng)", mw: 60, mh: 38 },
];

const WORLD_ARCHETYPES = [
  { id: "continent", label: "Lục địa & Cửa sông" },
  { id: "archipelago", label: "Quần đảo Biển rộng" },
  { id: "valley", label: "Thung lũng Rừng & Lầy" },
];

const WORLD_SEASONS = [
  { id: "default", label: "Mùa Hạ", mapKey: "summer" },
  { id: "spring", label: "Mùa Xuân", mapKey: "spring" },
  { id: "autumn", label: "Mùa Thu", mapKey: "autumn" },
  { id: "winter", label: "Mùa Đông (Băng)", mapKey: "winter" },
];


const worldState = {
  active: false,
  seed: 202617,
  population: 0,
  sizeId: "md",
  archetype: "continent",
  season: "default",
  playing: true,
  speed: 1,
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragMoved: false,
  showHumans: true,
  showDragons: true,
  showMinimap: true,
  showGrid: false,
  followId: null,
  world: null,
};

function smoothWorldGridForIso(w) {
  // Smooth isolated 1-tile water puddles & 1-tile jagged land spikes so isometric coastlines curve cleanly!
  const isW = (c) => c === "O" || c === "L" || c === "R" || c === "Q";
  for (let pass = 0; pass < 2; pass++) {
    const next = w.baseGrid.map((r) => r.slice());
    for (let y = 1; y < w.mh - 1; y++) {
      for (let x = 1; x < w.mw - 1; x++) {
        if (w.overGrid[y][x]) continue;
        const cur = w.baseGrid[y][x];
        const curW = isW(cur);
        const nb = [w.baseGrid[y - 1][x], w.baseGrid[y + 1][x], w.baseGrid[y][x - 1], w.baseGrid[y][x + 1]];
        const oppCount = nb.filter((c) => isW(c) !== curW).length;
        if (oppCount >= 3) {
          next[y][x] = curW ? "G" : "L";
        }
      }
    }
    w.baseGrid = next;
  }
}

const WORLD_TIME_PRESETS = [
  { id: "dawn",  label: "Bình minh", t: 0.27, auto: false },
  { id: "day",   label: "Ban ngày",  t: 0.36, auto: false },
  { id: "dusk",  label: "Hoàng hôn", t: 0.72, auto: false },
  { id: "night", label: "Đêm trăng", t: 0.92, auto: false },
  { id: "auto",  label: "4p/ngày",   t: null, auto: true  },
];

const PIXEL_PRESETS = [
  { px: 0, label: "Tự động" },
  { px: 1, label: "1× Chi tiết" },
  { px: 2, label: "2× Toàn cảnh" },
  { px: 3, label: "3× Sa bàn" },
  { px: 4, label: "4× Đậm chất" },
];

const WORLD_ENTITY_MODES = [
  { id: "3d", label: "3D Pixel" },
  { id: "2d", label: "2D · 8 hướng" },
];

let world3d = null;
let worldTimePresetId = "day";
let worldPixelScale = 0;
let worldEntityMode = "3d";

function ensureWorld3DEngine() {
  if (world3d) return world3d;
  const cv = $("worldCanvas");
  if (!cv) return null;
  try {
    world3d = new LivingWorld3DEngine(cv);
    world3d.setPixelScale(worldPixelScale);
    world3d.setEntityRenderMode(worldEntityMode);
    window.__vlw3d = world3d;
  } catch (err) {
    console.error("Không khởi tạo được WebGL2/Three.js:", err);
    showToast("Trình duyệt không hỗ trợ WebGL2 cho Sa bàn 3D-Pixel");
    return null;
  }
  return world3d;
}

// Chỉ tải bộ dựng thử khi có phiên bản được duyệt. Bỏ kết quả cũ nếu đã đổi seed.
let syncId=0;
async function syncExtras(focusCode){
  const id=++syncId,engine=world3d;
  if(!engine?.world)return;
  try{
    const items=await loadExtras();
    const kit=items.length ? await import("./additions.js?v=30") : null;
    if(id!==syncId)return;
    const signature=items.map(token).join(",");
    if(engine.extrasSignature!==signature){
      for(const {root} of engine.extras.values()){
        root.removeFromParent();
        engine._clearGroup(root);
      }
      engine.extras.clear();
      kit?.decorate(engine,items);
      engine.extrasSignature=signature;
    }
    if(!focusCode||!worldState.active)return;
    const sample=engine.extras.get(focusCode);
    if(!sample){showToast("Chưa có ô đất trống phù hợp cho mẫu.");return;}
    worldState.followId=null;
    engine.camTarget.copy(sample.root.position);
    engine.camTarget.y+=.45;
    engine.camZoom=6;
    renderWorldSidebar();
  }catch(error){
    if(id===syncId)showToast("Chưa tải được mẫu thử. Hãy tải lại trang.");
    console.error(error);
  }
}

function rebuildProceduralWorld(newSeed = worldState.seed,focusCode) {
  const sz = WORLD_SIZES.find((s) => s.id === worldState.sizeId) || WORLD_SIZES[1];
  worldState.seed = (Math.abs(Math.floor(Number(newSeed) || 202617)) % 999999) || 1337;
  worldState.world = generateProceduralWorld(worldState.seed, sz.mw, sz.mh, worldState.archetype);
  smoothWorldGridForIso(worldState.world);

  worldState.followId = null;
  const eng = ensureWorld3DEngine();
  if (eng) {
    eng.setSeason(worldState.season);
    eng.buildWorld(worldState.world);
    populateDemo(worldState.world, worldState.population);
    syncExtras(focusCode);
  }
  centerWorldCamera();
  renderWorldSidebar();
}

function centerWorldCamera() {
  if (!worldState.world) return;
  if (world3d) {
    world3d.centerCamera();
    world3d.camZoom = 1.24;
    world3d.camYaw = Math.PI * 0.21;
    if ($("worldZoomVal")) $("worldZoomVal").textContent = "1.2×";
  }
}


let gallery;
function route(){
  const world = location.hash === "#world";
  if(world){
    if($("stage").classList.contains("expanded"))$("expand").click();
  }
  worldState.active = world;
  document.body.classList.toggle("world-mode",world);
  $("worldView").hidden = !world;
  $("library").hidden = world;
  $("mapLink").setAttribute("aria-current",world?"page":"false");
  $("libraryLink").setAttribute("aria-current",world?"false":"page");
  if(world){
    const focus=$("mapLink").dataset.focus;
    delete $("mapLink").dataset.focus;
    if(!worldState.world)rebuildProceduralWorld(worldState.seed,focus);
    else {world3d?.resize();renderWorldSidebar();syncExtras(focus);}
  } else {
    gallery ??= import("./library.js?v=37").then(m=>m.mount(PIXEL_PRESETS,WORLD_TIME_PRESETS)).catch(error=>{
      gallery=null;
      $("error").hidden=false;
      console.error(error);
    });
    gallery.then(view=>{if(!worldState.active)view?.open(location.hash);});
  }
  window.scrollTo(0,0);
}

function renderWorldSidebar() {
  const w = worldState.world;
  if (!w) return;
  $("worldSeedBadge").textContent = `Seed #${w.seed} · ${w.mw}×${w.mh}`;
  $("worldSeedInput").value = String(w.seed);
  $("worldZoomVal").textContent = `${(world3d ? world3d.camZoom : 1.0).toFixed(1)}×`;

  const archWrap = $("worldArchetypePills");
  archWrap.innerHTML = "";
  for (const ar of WORLD_ARCHETYPES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${worldState.archetype === ar.id ? " active" : ""}`;
    btn.textContent = ar.label;
    btn.onclick = () => {
      worldState.archetype = ar.id;
      rebuildProceduralWorld(worldState.seed);
    };
    archWrap.appendChild(btn);
  }

  const sizeWrap = $("worldSizePills");
  sizeWrap.innerHTML = "";
  for (const sz of WORLD_SIZES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${worldState.sizeId === sz.id ? " active" : ""}`;
    btn.textContent = sz.label;
    btn.onclick = () => {
      worldState.sizeId = sz.id;
      rebuildProceduralWorld(worldState.seed);
    };
    sizeWrap.appendChild(btn);
  }

  const peopleWrap = $("worldPopulationPills");
  peopleWrap.replaceChildren();
  for (const [count,label] of [[0,"Mặc định"], [1000,"1.000"], [100000,"100.000"]]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.className = "pill-btn" + (count === worldState.population ? " active" : "");
    btn.setAttribute("aria-pressed", String(count === worldState.population));
    btn.onclick = () => {
      if (worldState.population === count) return;
      worldState.population = count;
      rebuildProceduralWorld(worldState.seed);
    };
    peopleWrap.appendChild(btn);
  }
  $("worldPopulationStats").hidden = !worldState.population;

  const seaWrap = $("worldSeasonPills");
  seaWrap.innerHTML = "";
  for (const se of WORLD_SEASONS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn variant${worldState.season === se.id ? " active" : ""}`;
    btn.textContent = se.label;
    btn.onclick = () => {
      worldState.season = se.id;
      world3d?.setSeason(se.id);
      renderWorldSidebar();
    };
    seaWrap.appendChild(btn);
  }

  const timeWrap = $("worldTimePills");
  if (timeWrap) {
    timeWrap.innerHTML = "";
    for (const tp of WORLD_TIME_PRESETS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn${worldTimePresetId === tp.id ? " active" : ""}`;
      btn.textContent = tp.label;
      btn.onclick = () => {
        worldTimePresetId = tp.id;
        if (world3d) {
          world3d.dayCycleAuto = tp.auto;
          if (tp.t !== null) world3d.setTimeOfDay(tp.t);
        }
        renderWorldSidebar();
      };
      timeWrap.appendChild(btn);
    }
  }

  const pxWrap = $("worldPixelPills");
  if (pxWrap) {
    pxWrap.innerHTML = "";
    for (const pp of PIXEL_PRESETS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn${worldPixelScale === pp.px ? " active" : ""}`;
      btn.textContent = pp.label;
      btn.onclick = () => {
        worldPixelScale = pp.px;
        world3d?.setPixelScale(pp.px);
        renderWorldSidebar();
      };
      pxWrap.appendChild(btn);
    }
  }

  const emWrap = $("worldEntityModePills");
  if (emWrap) {
    emWrap.innerHTML = "";
    for (const em of WORLD_ENTITY_MODES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn${worldEntityMode === em.id ? " active" : ""}`;
      btn.textContent = em.label;
      btn.onclick = () => {
        worldEntityMode = em.id;
        world3d?.setEntityRenderMode(em.id);
        renderWorldSidebar();
      };
      emWrap.appendChild(btn);
    }
  }

  const cntByKind = { chr001: 0, chr002: 0, crt003: 0, crt004: 0 };
  for (const e of w.entities) cntByKind[e.kind] = (cntByKind[e.kind] || 0) + 1;
  const st = w.stats;
  $("worldStatsGrid").innerHTML = `
    <div class="world-stat-item"><span class="world-stat-label">Biển &amp; Sông</span><span class="world-stat-val">${st.waterPct}% · ${st.riverCount} sông</span></div>
    <div class="world-stat-item"><span class="world-stat-label">Đồng &amp; Thảo nguyên</span><span class="world-stat-val">${st.plainsPct}%</span></div>
    <div class="world-stat-item"><span class="world-stat-label">Rừng &amp; Nhiệt đới</span><span class="world-stat-val">${st.forestPct}%</span></div>
    <div class="world-stat-item"><span class="world-stat-label">Bùn &amp; Đầm lầy</span><span class="world-stat-val">${st.swampPct}%</span></div>
    <div class="world-stat-item"><span class="world-stat-label">Khu dân cư &amp; Thuyền</span><span class="world-stat-val">${st.hubCount} khu · ${world3d?.ships?.length || 0} thuyền</span></div>
    <div class="world-stat-item"><span class="world-stat-label">Sinh thể đang sống</span><span class="world-stat-val">${cntByKind.chr001} dân · ${cntByKind.chr002} Long Tộc</span></div>
  `;

  const scWrap = $("worldEntityShortcuts");
  scWrap.innerHTML = "";
  const featured = [
    ...w.entities.filter((e) => e.kind === "crt003"),
    ...w.entities.filter((e) => e.kind === "crt004"),
    ...w.entities.filter((e) => e.kind === "chr002").slice(0, 2),
    ...w.entities.filter((e) => e.kind === "chr001").slice(0, 2),
  ];
  for (const e of featured) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${worldState.followId === e.id ? " active" : ""}`;
    btn.textContent = `${e.labelVi} #${e.id}`;
    btn.onclick = () => {
      worldState.followId = e.id;
      if (world3d) {
        world3d.camTarget.set(e.x / 16, Math.max(0.25, world3d.sampleHeight(e.x / 16, e.y / 16)), e.y / 16);
        if (world3d.camZoom < 1.2) world3d.camZoom = 1.4;
      }
      renderWorldSidebar();
    };
    scWrap.appendChild(btn);
  }
}

function drawWorldMinimap() {
  const mm = $("worldMinimap");
  const w = worldState.world;
  if (!mm || !w || !worldState.showMinimap) return;
  const s = 3;
  const mwPx = w.mw * s;
  const mhPx = w.mh * s;
  if (mm.width !== mwPx || mm.height !== mhPx) {
    mm.width = mwPx;
    mm.height = mhPx;
  }
  const mctx = mm.getContext("2d");
  const palKey = (WORLD_SEASONS.find((x) => x.id === worldState.season) || WORLD_SEASONS[0]).mapKey;
  const pal = MINIMAP_COLORS[palKey] || MINIMAP_COLORS.summer;
  if (w.entities.length > 5000) {
    const now = performance.now();
    if (now < w.nextMinimap && palKey === w.minimapSeason) return;
    w.nextMinimap = now + 100;
    w.minimapSeason = palKey;
  }

  for (let y = 0; y < w.mh; y++) {
    for (let x = 0; x < w.mw; x++) {
      const ov = w.overGrid[y][x];
      mctx.fillStyle = (ov && pal[ov]) || pal[w.baseGrid[y][x]] || "#405c38";
      mctx.fillRect(x * s, y * s, s, s);
    }
  }
  // Vẽ mỗi dấu cùng loại tại cùng pixel một lần khi bản đồ quá đông.
  const dense = w.entities.length > mwPx * mhPx;
  if (dense) {
    if (!w.minimapDots || w.minimapDots.length !== mwPx * mhPx) w.minimapDots = new Uint8Array(mwPx * mhPx);
    w.minimapDots.fill(0);
  }
  for (const e of w.entities) {
    if ((e.kind === "chr001" || e.kind === "chr002") && !worldState.showHumans) continue;
    if ((e.kind === "crt003" || e.kind === "crt004") && !worldState.showDragons) continue;
    if (dense && (e.kind === "chr001" || e.kind === "chr002")) {
      const index = Math.round(e.x * s / 16) + Math.round(e.y * s / 16) * mwPx;
      const flag = e.kind === "chr001" ? 1 : 2;
      if (w.minimapDots[index] & flag) continue;
      w.minimapDots[index] |= flag;
    }
    mctx.fillStyle = dense && e.kind === "chr001" ? "rgba(255,241,175,0.46)" : e.kind === "crt004" ? "#ff5c47" : (e.kind === "crt003" ? "#5eead4" : (e.kind === "chr002" ? "#facc15" : "#f8fafc"));
    const dot = e.kind.startsWith("crt") ? 3 : dense && e.kind === "chr001" ? 1 : 2;
    mctx.fillRect(Math.round((e.x / 16) * s - dot / 2), Math.round((e.y / 16) * s - dot / 2), dot, dot);
  }
  // Camera center crosshair on minimap from 3D world target
  const cx = (world3d ? world3d.camTarget.x : w.mw / 2) * s;
  const cy = (world3d ? world3d.camTarget.z : w.mh / 2) * s;
  mctx.strokeStyle = "#f4ecc4";
  mctx.lineWidth = 1.5;
  mctx.strokeRect(cx - 10, cy - 7, 20, 14);
}

function drawProceduralWorld(dt) {
  const w = worldState.world;
  if (!w) return;

  if (worldState.playing) {
    updateWorldEntities(w, dt, worldState.speed);
  }

  const eng = ensureWorld3DEngine();
  if (!eng) return;

  const followed = worldState.followId ? w.entities.find((e) => e.id === worldState.followId) : null;
  if (followed) {
    $("worldFollowHud").hidden = false;
    $("worldUnfollowBtn").hidden = false;
    $("worldFollowHud").textContent = `Theo dõi: ${followed.labelVi} #${followed.id} · ${followed.action}`;
  } else {
    $("worldFollowHud").hidden = true;
    $("worldUnfollowBtn").hidden = true;
  }

  eng.renderFrame({
    dtSec: dt / 1000,
    playing: worldState.playing,
    speed: worldState.speed,
    showHumans: worldState.showHumans,
    showDragons: worldState.showDragons,
    showGrid: worldState.showGrid,
    followId: worldState.followId,
  });

  if (worldState.population && performance.now() >= (worldState.nextCountTime || 0)) {
    worldState.nextCountTime = performance.now() + 250;
    const c = eng.crowd;
    const label = `${c.count.toLocaleString("vi-VN")} đại diện / ${c.candidates.toLocaleString("vi-VN")} người quanh camera`;
    const el = $("worldPopulationStats");
    if (el.textContent !== label) el.textContent = label;
  }
  drawWorldMinimap();
}

function bindWorldControls() {
  $("worldBackBtn").onclick = ()=>$("libraryLink").click();
  $("libraryLink").onclick = ()=>{
    const code=$("libraryLink").dataset.code;
    if(worldState.active)location.hash=code ? "#asset/"+code : "#library";
    else window.scrollTo(0,0);
  };
  $("worldRollBtn")?.addEventListener("click", () => {
    const rndSeed = Math.floor(10000 + Math.random() * 980000);
    rebuildProceduralWorld(rndSeed);
    showToast(`Đã sinh thế giới 3D-Pixel mới · Seed #${rndSeed}`);
  });

  $("worldApplySeedBtn")?.addEventListener("click", () => {
    rebuildProceduralWorld($("worldSeedInput").value);
    showToast(`Đã nạp Seed #${worldState.seed}`);
  });

  $("worldCenterBtn")?.addEventListener("click", () => {
    worldState.followId = null;
    centerWorldCamera();
    renderWorldSidebar();
  });

  $("worldUnfollowBtn")?.addEventListener("click", () => {
    worldState.followId = null;
    renderWorldSidebar();
  });

  $("worldPlayBtn")?.addEventListener("click", () => {
    worldState.playing = !worldState.playing;
    $("worldPlayBtn").textContent = worldState.playing ? "Tạm dừng" : "Phát tiếp";
  });

  const setZoom3d = (nextZ) => {
    if (!world3d) return;
    world3d.camZoom = Math.max(0.5, Math.min(6, nextZ));
    $("worldZoomVal").textContent = `${world3d.camZoom.toFixed(1)}×`;
  };

  $("worldZoomInBtn")?.addEventListener("click", () => setZoom3d((world3d?.camZoom || 1.0) * 1.25));
  $("worldZoomOutBtn")?.addEventListener("click", () => setZoom3d((world3d?.camZoom || 1.0) / 1.25));
  $("worldRotLeftBtn")?.addEventListener("click", () => { if (world3d) world3d.camYaw -= Math.PI / 4; });
  $("worldRotRightBtn")?.addEventListener("click", () => { if (world3d) world3d.camYaw += Math.PI / 4; });

  window.addEventListener("keydown", (e) => {
    if (!worldState.active) return;
    if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "SELECT") return;
    if (e.key === "q" || e.key === "Q") { if (world3d) world3d.camYaw -= 0.14; }
    if (e.key === "e" || e.key === "E") { if (world3d) world3d.camYaw += 0.14; }
  });

  $("worldSpeedSelect")?.addEventListener("change", (e) => {
    worldState.speed = Number(e.target.value);
  });
  $("worldShowHumans")?.addEventListener("change", (e) => { worldState.showHumans = e.target.checked; });
  $("worldShowDragons")?.addEventListener("change", (e) => { worldState.showDragons = e.target.checked; });
  $("worldShowGrid")?.addEventListener("change", (e) => { worldState.showGrid = e.target.checked; });
  $("worldShowMinimap")?.addEventListener("change", (e) => {
    worldState.showMinimap = e.target.checked;
    $("worldMinimap").hidden = !e.target.checked;
  });

  const wcv = $("worldCanvas");
  let dragMode = "none"; // "pan" | "rotate"
  let prevX = 0, prevY = 0;

  wcv?.addEventListener("contextmenu", (ev) => ev.preventDefault());
  wcv?.addEventListener("pointerdown", (ev) => {
    worldState.dragging = true;
    worldState.dragMoved = false;
    worldState.dragStartX = ev.clientX;
    worldState.dragStartY = ev.clientY;
    prevX = ev.clientX;
    prevY = ev.clientY;
    dragMode = (ev.button === 2 || ev.shiftKey) ? "rotate" : "pan";
    wcv.setPointerCapture(ev.pointerId);
  });

  wcv?.addEventListener("pointermove", (ev) => {
    if (!worldState.world || !world3d) return;
    if (worldState.dragging) {
      const dx = ev.clientX - prevX;
      const dy = ev.clientY - prevY;
      prevX = ev.clientX;
      prevY = ev.clientY;
      if (Math.hypot(ev.clientX - worldState.dragStartX, ev.clientY - worldState.dragStartY) > 5) {
        worldState.dragMoved = true;
        if (dragMode === "pan") worldState.followId = null;
      }
      if (dragMode === "rotate") {
        world3d.camYaw -= dx * 0.008;
        world3d.camPitch = Math.max(0.42, Math.min(1.08, world3d.camPitch + dy * 0.005));
      } else {
        world3d.panByScreenDelta(dx, dy);
      }
    }
    const deg = Math.round((((world3d.camYaw * 180) / Math.PI) % 360 + 360) % 360);
    $("worldCursorHud").textContent = `Sa bàn 3D-Pixel (${world3d.rtW}×${world3d.rtH}) · góc ${deg}° · zoom ${world3d.camZoom.toFixed(1)}× · Seed #${worldState.world.seed}`;
  });

  wcv?.addEventListener("pointerup", (ev) => {
    const wasClick = worldState.dragging && !worldState.dragMoved && dragMode === "pan";
    worldState.dragging = false;
    dragMode = "none";
    if (wasClick && world3d) {
      const hit = world3d.pickEntityAtScreen(ev.clientX, ev.clientY);
      if (hit) {
        worldState.followId = hit.id;
        renderWorldSidebar();
      }
    }
  });
  wcv?.addEventListener("pointercancel", () => { worldState.dragging = false; dragMode = "none"; });

  wcv?.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    if (!world3d) return;
    const factor = ev.deltaY < 0 ? 1.12 : 1 / 1.12;
    setZoom3d(world3d.camZoom * factor);
  }, { passive: false });

  $("worldMinimap")?.addEventListener("pointerdown", (ev) => {
    const mm = $("worldMinimap");
    const w = worldState.world;
    if (!w || !world3d) return;
    const r = mm.getBoundingClientRect();
    const rx = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    const ry = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
    worldState.followId = null;
    world3d.camTarget.set(rx * w.mw, Math.max(0.25, world3d.sampleHeight(rx * w.mw, ry * w.mh)), ry * w.mh);
  });
}


bindWorldControls();
window.addEventListener("hashchange",route);
route();
if ("serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) {
      reloaded = true;
      location.reload();
    }
  });
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
requestAnimationFrame(tick);
