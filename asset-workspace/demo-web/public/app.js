import {
  BIOME_LABELS_VI,
  OVERLAY_LABELS_VI,
  MINIMAP_COLORS,
  generateProceduralWorld,
  populateDemo,
  updateWorldEntities,
} from "./world-gen.js?v=10";
import { LivingWorld3DEngine } from "./world3d.js?v=13";

const DIR_ORDER = [
  "down",
  "down_left",
  "left",
  "up_left",
  "up",
  "up_right",
  "right",
  "down_right",
];

const DIR_LABELS = {
  down: "↓ Nam",
  down_left: "↙ TN",
  left: "← Tây",
  up_left: "↖ TB",
  up: "↑ Bắc",
  up_right: "↗ ĐB",
  right: "→ Đông",
  down_right: "↘ ĐN",
};

const COMPASS_CELLS = [
  "up_left", "up", "up_right",
  "left", "AUTO", "right",
  "down_left", "down", "down_right",
];

const state = {
  catalog: null,
  categoryFilter: "all",
  searchQuery: "",
  activeAsset: null,
  actionName: "idle",
  direction: "down_left",
  autoRotate: false,
  variantKey: "default",
  useShadow: false,
  showHumanRef: true,
  showGrid: false,
  backdrop: "meadow",
  zoom: 5,
  speed: 1,
  playing: true,
  frameIdx: 0,
  frameAccMs: 0,
  rotateAccMs: 0,
  activeTab: "eightdir",
  gifActionFilter: "showcase",
  layerVisibility: {},
  paradeAction: "walk",
  paradeDir: "down_left",
  paradeZoom: 4,
  docKind: "usage",
  tileViewMode: "map",
  tileBrush: "D",
  tileSeamGroup: "grass",
  tileGrid: null,
  tileOverGrid: null,
  tilePainting: false,
  waterBrush: "L",
  waterSeamGroup: "shallow",
  waterGrid: null,
  waterOverGrid: null,
  waterFrame: 0,
  waterAccMs: 0,
  forestBrush: "F",
  forestSeamGroup: "temperate",
  forestGrid: null,
  forestOverGrid: null,
  sandboxBrush: "D",
  sandboxGrid: null,
  sandboxOverGrid: null,
  isoBrush: "C",
  isoViewMode: "map",
  isoBaseGrid: null,
  isoOverGrid: null,
  isoPropMap: null,
};

const BIOME_PRIO = {
  O: 0, // Deep Sea
  L: 1, R: 1, Q: 1, // Shallow Water, River, Rapids
  B: 2, // Swamp Bog
  U: 3, // Wet Peat Mud
  A: 4, // Alluvial Sand / Beach
  S: 5, // Golden Savanna
  G: 6, // Meadow Grass
  F: 7, // Temperate Forest
  J: 8, // Tropical Jungle
};

const WATER_CODES = new Set(["O", "L", "R", "Q"]);
const OVERLAY_BRUSHES = new Set(["P", "D", "C", "K", "X"]);

const SANDBOX_DEFAULT_BASE = [
  "GGGGGGGRRGGFFFFJ",
  "GGGGGGGRQGGFFFJJ",
  "GGGGGGGRGGGGFFJJ",
  "GGGGAAALLGGSSFFJ",
  "GGAAALLLLAASSSFJ",
  "GGALLLGLLLLUSSSS",
  "GLLLLLOOOLLUBBSS",
  "LLLOOOOOOOLUBBBU",
  "LLOOOOOOOOOUBBUU",
  "OOOOOOOOOOOUUUUU",
];
const SANDBOX_DEFAULT_OVER = [
  "...D............",
  "...D...K........",
  "...DCCCCCCC.....",
  "...D...K..D.....",
  ".PPD...K..D.....",
  ".PP.......DK....",
  "...........KKK..",
  ".............K..",
  "................",
  "................",
];
const SANDBOX_NPCS = [
  { x: 52, y: 42, vx: 6, vy: 0, dirRow: 6 },
  { x: 148, y: 38, vx: -5, vy: 0, dirRow: 2 },
  { x: 204, y: 88, vx: 5, vy: 0, dirRow: 6 },
  { x: 28, y: 72, vx: 0, vy: 4, dirRow: 0 },
];

function resetSandboxGrid() {
  state.sandboxGrid = SANDBOX_DEFAULT_BASE.map((r) => r.split(""));
  state.sandboxOverGrid = SANDBOX_DEFAULT_OVER.map((r) => r.split("").map((c) => (c === "." ? "" : c)));
}
resetSandboxGrid();

const FOREST_DEFAULT_LAYOUT = [
  "GGGGFFFFFFFFJJ",
  "GGGGFFFFFFFJJJ",
  "GGGGFFFFFFJJJJ",
  "GGGGGGFFFFJJJJ",
  "GGGGFFFUUUJJJJ",
  "GGUUFFUUBBUUJJ",
  "GGBBUFUBBBUUFF",
  "GGBBUUUBBBUUFF",
];
const FOREST_DEFAULT_OVER = [
  ".D............",
  ".D............",
  ".DDDDDDD......",
  ".......D......",
  ".......DK.....",
  "........KKKK..",
  "........K.....",
  "..............",
];

const FOREST_NPCS = [
  { x: 24, y: 34, vx: 6, vy: 0, dirRow: 6 },
  { x: 112, y: 34, vx: -5, vy: 4, dirRow: 1 },
  { x: 186, y: 44, vx: 0, vy: 5, dirRow: 0 },
  { x: 132, y: 82, vx: 5, vy: 0, dirRow: 6 },
];

const FOREST_SEAM_GROUPS = {
  temperate: { label: "Rừng ôn đới", ids: [0, 1, 2, 3] },
  jungle: { label: "Rừng nhiệt đới", ids: [8, 9, 10, 11] },
  mud: { label: "Đất bùn ướt", ids: [16, 17] },
  bog: { label: "Vũng đầm lầy", ids: [18, 19] },
};

const FOREST_GROUPS_INFO = [
  { name: "temperate_forest_floor", label: "Rừng ôn đới & Nấm/Dương xỉ (R0 · 8 ô)", start: 0, count: 8 },
  { name: "tropical_jungle_floor", label: "Rừng nhiệt đới & Lan/Gỗ mục (R1 · 8 ô)", start: 8, count: 8 },
  { name: "swamp_mud_and_bog", label: "Bùn ướt / Đầm lầy / Đá & Ván α (R2 · 8 ô)", start: 16, count: 8 },
  { name: "temperate_forest_dual", label: "Rừng ôn đới Dual-Grid α (R3–4 · 16 ô)", start: 24, count: 16 },
  { name: "tropical_jungle_dual", label: "Nhiệt đới Dual-Grid α (R5–6 · 16 ô)", start: 40, count: 16 },
  { name: "swamp_mud_dual", label: "Bùn ướt 3/4 Dual-Grid α (R7–8 · 16 ô)", start: 56, count: 16 },
  { name: "swamp_bog_dual", label: "Đầm lầy Dual-Grid α (R9–10 · 16 ô)", start: 72, count: 16 },
  { name: "swamp_walkway_overlay", label: "Cầu ván & Đá bước α (R11 · 8 ô)", start: 88, count: 8 },
];

function isForestTileAsset(a = state.activeAsset) {
  return a?.category === "tile" && a?.code === "til003";
}

function resetForestGrid() {
  state.forestGrid = FOREST_DEFAULT_LAYOUT.map((r) => r.split(""));
  state.forestOverGrid = FOREST_DEFAULT_OVER.map((r) => r.split("").map((c) => (c === "." ? "" : c)));
}
resetForestGrid();

const WATER_DEFAULT_LAYOUT = [
  "GGGGGRRGGSSSSS",
  "GGGGRRQGGGSSSS",
  "GGGGGRGGGGGGSS",
  "GGGAAALLGGGGGG",
  "GGAAALLLLLAAGG",
  "GGALLLGLLLLLAG",
  "GLLLLLOOOLLLLG",
  "LLLOOOOOOOOLLL",
];
const WATER_DEFAULT_OVER = [
  "..............",
  ".........CC...",
  ".........C....",
  ".........C....",
  "..............",
  "..............",
  "..............",
  "..............",
];

const WATER_NPCS = [
  { x: 148, y: 34, vx: 0, vy: 5, dirRow: 0 },
  { x: 44, y: 62, vx: 6, vy: 0, dirRow: 6 },
  { x: 176, y: 32, vx: -5, vy: 0, dirRow: 2 },
  { x: 32, y: 22, vx: 7, vy: 0, dirRow: 6 },
];

const WATER_SEAM_GROUPS = {
  shallow: { label: "Nước cạn", ids: [0, 1] },
  lake: { label: "Hồ tĩnh", ids: [2, 3] },
  deep: { label: "Biển sâu", ids: [4, 5] },
  river: { label: "Sông chảy", ids: [9] },
};

const WATER_GROUPS_INFO = [
  { name: "water_surfaces", label: "Mặt nước & Hoa súng / Đá α (R0 · 8 ô × 4f)", start: 0, count: 8 },
  { name: "river_currents", label: "Sông 4 hướng, Ghềnh & Khúc ngoặt (R1 · 8 ô × 4f)", start: 8, count: 8 },
  { name: "shallow_dual", label: "Nước cạn Dual-Grid α (R2–3 · 16 ô × 4f)", start: 16, count: 16 },
  { name: "shore_foam_dual", label: "Bọt sóng / Băng bờ đa nền α (R4–5 · 16 ô × 4f)", start: 32, count: 16 },
  { name: "lake_dual", label: "Hồ / Thềm băng Dual-Grid α (R6–7 · 16 ô × 4f)", start: 48, count: 16 },
];

function isWaterTileAsset(a = state.activeAsset) {
  return a?.category === "tile" && a?.code === "til002";
}

function resetWaterGrid() {
  state.waterGrid = WATER_DEFAULT_LAYOUT.map((r) => r.split(""));
  state.waterOverGrid = WATER_DEFAULT_OVER.map((r) => r.split("").map((c) => (c === "." ? "" : c)));
}
resetWaterGrid();

function getSeasonSheetUrlByCode(code) {
  const item = state.catalog?.assets?.find((x) => x.code === code);
  if (!item) return null;
  if (state.variantKey !== "default") {
    const v = item.variants.find((x) => x.key === state.variantKey);
    if (v?.url) return v.url;
  }
  return item.masterClean?.url || null;
}

function preloadCompanionTileSheets() {
  for (const code of ["til001", "til002", "til003"]) {
    const u = getSeasonSheetUrlByCode(code);
    if (u) loadImage(u);
  }
}

const TILE_DEFAULT_LAYOUT = [
  "GGGGGGGGSSSS",
  "GGGGGGGSSSSS",
  "GGGGGGSSSSSS",
  "GGGGGGSSSSSS",
  "GGGGGGGSSSSS",
  "GGGGGGGGSSSS",
  "AAAGGGGGGGSS",
  "AAAAGGGGSSSS",
];
const TILE_DEFAULT_OVER = [
  "...D........",
  "...D........",
  "...D........",
  "...DCCCCCCC.",
  "...D..C..D..",
  ".PP.DDCDDD..",
  ".PP.DD..PP..",
  "........PP..",
];

const TILE_NPCS = [
  { x: 52, y: 40, vx: 0, vy: 8, dirRow: 0 },
  { x: 84, y: 51, vx: 9, vy: 0, dirRow: 6 },
  { x: 136, y: 53, vx: -8, vy: 0, dirRow: 2 },
  { x: 142, y: 34, vx: 5, vy: 4, dirRow: 7 },
  { x: 22, y: 92, vx: 6, vy: 0, dirRow: 6 },
];

const TILE_SEAM_GROUPS = {
  grass: { label: "Cỏ nền", ids: [0, 1, 2, 3] },
  savanna: { label: "Thảo nguyên", ids: [8, 9, 10, 11] },
  plowed: { label: "Đất cày", ids: [18] },
  cobble: { label: "Đường lát đá", ids: [22, 23] },
};

const TILE_GROUPS_INFO = [
  { name: "grass_base", label: "Cỏ đồng bằng (R0 · 8 ô)", start: 0, count: 8 },
  { name: "savanna_base", label: "Thảo nguyên (R1 · 8 ô)", start: 8, count: 8 },
  { name: "soil_and_roads_base", label: "Phù sa / Cày / Đường gốc (R2 · 8 ô)", start: 16, count: 8 },
  { name: "grass_dual", label: "Cỏ Dual-Grid α (R3–4 · 16 ô)", start: 24, count: 16 },
  { name: "savanna_dual", label: "Thảo nguyên Dual-Grid α (R5–6 · 16 ô)", start: 40, count: 16 },
  { name: "alluvial_dual", label: "Phù sa / Cát Dual-Grid α (R7–8 · 16 ô)", start: 56, count: 16 },
  { name: "plowed_dual", label: "Đất cày Dual-Grid α (R9–10 · 16 ô)", start: 72, count: 16 },
  { name: "dirt_path_overlay", label: "Đường đất phủ đa nền α (R11–12 · 16 ô)", start: 88, count: 16 },
  { name: "cobble_road_overlay", label: "Đường đá phủ đa nền α (R13–14 · 16 ô)", start: 104, count: 16 },
];

const ISO4_ORDER = ["sw", "se", "nw", "ne"];
const ISO4_LABELS = { sw: "↙ TN (SW)", se: "↘ ĐN (SE)", nw: "↖ TB (NW)", ne: "↗ ĐB (NE)" };

const ISO_V2_GROUPS_INFO = [
  { name: "iso_grass", label: "Cỏ 2:1 mịn & Điểm nhấn (R0 · 8 ô)", start: 0, count: 8 },
  { name: "iso_biomes", label: "Thảo nguyên / Cát / Rừng / Bùn / Cày (R1 · 8 ô)", start: 8, count: 8 },
  { name: "iso_shallow_water", label: "Nước cạn trong dịu · 8 khung mượt (R2 · 8 ô)", start: 16, count: 8 },
  { name: "iso_deep_water", label: "Nước sâu xanh dịu · 8 khung mượt (R3 · 8 ô)", start: 24, count: 8 },
  { name: "iso_dirt_road_overlay", label: "Đường đất 2:1 phủ α mềm (R4–5 · 16 ô)", start: 32, count: 16 },
  { name: "iso_cobble_road_overlay", label: "Đường đá 2:1 phủ α có rêu (R6–7 · 16 ô)", start: 48, count: 16 },
  { name: "iso_extra_terrain", label: "Cao nguyên đá / Đầm lầy / Lúa / Quảng trường / Sàn gỗ (R8 · 8 ô)", start: 64, count: 8 },
  { name: "iso_water_details", label: "Viền bờ nước 4 hướng / Lá sen / Lau sậy / Cầu tàu (R9 · 8 ô)", start: 72, count: 8 },
  { name: "iso_props_nature", label: "Cây nhiều tầng / Đá rêu / Bụi hoa / Cầu gỗ (R10 · 8 ô)", start: 80, count: 8 },
  { name: "iso_props_village", label: "Hàng rào / Giếng đá / Lửa trại / Thùng / Mỏ quặng / Đèn (R11 · 8 ô)", start: 88, count: 8 },
];

const ISO_V2_DEF_BASE = ["FFGGGGGG","FGGGGGGG","GGGGGGGG","GGGGGGGG","GGGWWGGG","GGWWWGGG","GWWOGGGG","WWOGGGGG"];
const ISO_V2_DEF_OVER = ["........","....HE..","..CCCC..","..C..D..","..K..D..","..K..D..","..DDDD..","........"];
const ISO_V2_DEF_PROPS = {
  "0,0":86,"1,0":87,"0,1":87,"3,2":90,"6,2":94,
  "6,6":87,"7,5":86,"3,4":76,"1,6":77,
};
const ISO_V2_ACTORS = [
  // 4 Người thường (chr001_v1 @ 2× -> 16×16 pixel-sharp trên ô thoi 64×32)
  { assetKey: "chr001_v1", variant: "default", act: "walk", gx: 2.8, gy: 2.0, vx: 0.72, vy: 0, dir: "down_right", minX: 2.3, maxX: 5.5, spriteScale: 2, shadowRx: 7, shadowRy: 3, phaseOff: 0.0 },
  { assetKey: "chr001_v1", variant: "blue_shirt", act: "walk", gx: 5.8, gy: 3.4, vx: 0, vy: 0.68, dir: "down_left", minY: 2.5, maxY: 5.8, spriteScale: 2, shadowRx: 7, shadowRy: 3, phaseOff: 0.35 },
  { assetKey: "chr001_v1", variant: "silver_hair", act: "action", gx: 4.3, gy: 5.0, vx: 0, vy: 0, dir: "down_left", spriteScale: 2, shadowRx: 7, shadowRy: 3, phaseOff: 0.15 },
  { assetKey: "chr001_v1", variant: "cyan_dark", act: "idle", gx: 2.1, gy: 4.3, vx: 0, vy: 0, dir: "down_right", spriteScale: 2, shadowRx: 7, shadowRy: 3, phaseOff: 0.6 },
  // 3 Long Tộc (chr002_v1 @ 2× -> 32×32, giữ chuẩn tỷ lệ tương quan với người)
  { assetKey: "chr002_v1", variant: "default", act: "walk", gx: 4.4, gy: 6.0, vx: -0.66, vy: 0, dir: "up_left", minX: 2.2, maxX: 5.5, spriteScale: 2, shadowRx: 9, shadowRy: 4, phaseOff: 0.2 },
  { assetKey: "chr002_v1", variant: "emerald_forest", act: "flame_cast", gx: 1.9, gy: 2.2, vx: 0, vy: 0, dir: "down_right", spriteScale: 2, shadowRx: 9, shadowRy: 4, phaseOff: 0.5 },
  { assetKey: "chr002_v1", variant: "glacier_frost", act: "fly", orbit: { cx: 3.1, cy: 5.3, rx: 1.0, ry: 0.75, speed: 0.68, phase: 0.8 }, lift: 14, bobAmp: 3, spriteScale: 2, shadowRx: 8, shadowRy: 3.5, airborne: true, phaseOff: 0.1 },
  // Rồng Lửa Phương Tây (crt004_v1 @ 1× -> 80×80, đậu gầm uy nghi trên gò thảo nguyên Đông-Bắc)
  { assetKey: "crt004_v1", variant: "default", act: "roar_flare", gx: 6.0, gy: 1.5, vx: 0, vy: 0, dir: "down_left", spriteScale: 1, shadowRx: 22, shadowRy: 9, phaseOff: 0.0 },
  // Rồng Phương Đông - Thanh Long (crt003_v1 @ 1× -> 64×64, bay uốn lượn 8 hướng trên bầu trời làng & sông)
  { assetKey: "crt003_v1", variant: "default", act: "fly", orbit: { cx: 3.8, cy: 3.9, rx: 2.45, ry: 2.0, speed: 0.44, phase: 0.0 }, lift: 34, bobAmp: 5, spriteScale: 1, shadowRx: 17, shadowRy: 7, airborne: true, phaseOff: 0.3 },
];

const ISO_V2_DIR8 = ["right", "down_right", "down", "down_left", "left", "up_left", "up", "up_right"];
let isoV2ClockSec = 0;

function isIso21TileAsset(a = state.activeAsset) {
  return a?.category === "tile" && (a?.version === "v2" || (a?.layout?.cellW === 64 && a?.layout?.cellH === 48));
}

function isIso4DirAsset(a = state.activeAsset) {
  if (!a || a.category === "tile") return false;
  if (a.directionsCount === 4) return true;
  const act = a.layout?.actions?.[0];
  return Boolean(act?.dirRows && act.dirRows.sw !== undefined && act.dirRows.down === undefined);
}

function isTileAsset(a = state.activeAsset) {
  return a?.category === "tile";
}

function resetTileGrid() {
  state.tileGrid = TILE_DEFAULT_LAYOUT.map((r) => r.split(""));
  state.tileOverGrid = TILE_DEFAULT_OVER.map((r) => r.split("").map((c) => (c === "." ? "" : c)));
}
resetTileGrid();

function resetIsoV2Grid() {
  state.isoBaseGrid = ISO_V2_DEF_BASE.map((r) => r.split(""));
  state.isoOverGrid = ISO_V2_DEF_OVER.map((r) => r.split("").map((c) => (c === "." ? "" : c)));
  state.isoPropMap = { ...ISO_V2_DEF_PROPS };
}
resetIsoV2Grid();

function tileHash(x, y) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + 1442695041) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return (n ^ (n >>> 16)) >>> 0;
}

function gridAt(grid, x, y) {
  const mh = grid.length;
  const mw = grid[0].length;
  return grid[Math.max(0, Math.min(mh - 1, y))][Math.max(0, Math.min(mw - 1, x))];
}

function overAt(grid, x, y) {
  if (!grid || y < 0 || y >= grid.length || x < 0 || x >= grid[0].length) return "";
  return grid[y][x] || "";
}

function applyDualBrush(baseGrid, overGrid, tx, ty, brush) {
  if (brush === "X") {
    overGrid[ty][tx] = "";
    return;
  }
  if (OVERLAY_BRUSHES.has(brush)) {
    const curBase = baseGrid[ty][tx];
    if (brush !== "K" && (WATER_CODES.has(curBase) || curBase === "B")) {
      // Allow dirt/cobble/plowed only on solid land; boardwalk K works everywhere (even bridges over water/bog)!
      return;
    }
    overGrid[ty][tx] = brush;
    return;
  }
  baseGrid[ty][tx] = brush;
  // Clear land-only overlays when painting water/bog, keep roads/farmland intact when changing land biome beneath!
  if ((WATER_CODES.has(brush) || brush === "B") && overGrid[ty][tx] && overGrid[ty][tx] !== "K") {
    overGrid[ty][tx] = "";
  }
}

// Decoded image cache: URL -> Promise<HTMLImageElement | ImageBitmap>
const imgPromiseCache = new Map();
const imgReadyCache = new Map();
const docCache = new Map();
let gifObserver = null;

const $ = (id) => document.getElementById(id);

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.hidden = true;
  }, 1800);
}

function loadImage(url) {
  if (!url) return Promise.resolve(null);
  if (imgReadyCache.has(url)) return Promise.resolve(imgReadyCache.get(url));
  if (imgPromiseCache.has(url)) return imgPromiseCache.get(url);

  const p = new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = async () => {
      try {
        if (typeof createImageBitmap === "function") {
          const bmp = await createImageBitmap(img);
          imgReadyCache.set(url, bmp);
          resolve(bmp);
          return;
        }
      } catch {
        // fallback to HTMLImageElement
      }
      imgReadyCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
  imgPromiseCache.set(url, p);
  return p;
}

function idlePrefetch(urls) {
  const work = () => {
    for (const u of urls) {
      if (u && !imgPromiseCache.has(u)) loadImage(u);
    }
  };
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(work, { timeout: 1200 });
  } else {
    setTimeout(work, 250);
  }
}

function getCurrentSheetUrl(asset = state.activeAsset) {
  if (!asset) return null;
  if (state.variantKey !== "default") {
    const v = asset.variants.find((x) => x.key === state.variantKey);
    if (v?.url) return v.url;
  }
  if (state.useShadow && asset.masterShadow?.url) {
    return asset.masterShadow.url;
  }
  return asset.masterClean?.url || null;
}

function getActiveAction(asset = state.activeAsset) {
  const actions = asset?.layout?.actions || [];
  return (
    actions.find((a) => a.name === state.actionName) ||
    actions[0] ||
    null
  );
}

function autoZoomForAsset(asset) {
  if (isIso21TileAsset(asset)) return 1;
  if (isTileAsset(asset)) return 3;
  const h = asset?.layout?.cellH || 32;
  if (h <= 12) return 10;
  if (h <= 24) return 8;
  if (h <= 56) return 5;
  return 4;
}

function renderSidebar() {
  const assets = state.catalog.assets;
  const groups = ["all", ...new Set(assets.map((a) => a.groupVi))];

  const filterBar = $("categoryFilters");
  filterBar.innerHTML = "";
  for (const g of groups) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-chip${state.categoryFilter === g ? " active" : ""}`;
    btn.textContent = g === "all" ? `Tất cả (${assets.length})` : g;
    btn.onclick = () => {
      state.categoryFilter = g;
      renderSidebar();
    };
    filterBar.appendChild(btn);
  }

  const q = state.searchQuery.trim().toLowerCase();
  const filtered = assets.filter((a) => {
    if (state.categoryFilter !== "all" && a.groupVi !== state.categoryFilter) {
      return false;
    }
    if (!q) return true;
    const hay = `${a.code} ${a.slug} ${a.title} ${a.folder} ${a.groupVi}`.toLowerCase();
    return hay.includes(q);
  });

  $("catalogSummary").textContent = `${filtered.length}/${assets.length} bộ asset`;

  const list = $("assetList");
  list.innerHTML = "";
  if (filtered.length === 0) {
    list.innerHTML = `<p style="color:var(--ink-muted);font-size:12px;padding:8px">Không tìm thấy bộ asset khớp "${q}".</p>`;
    return;
  }

  for (const a of filtered) {
    const aKey = a.key || `${a.code}_${a.version}`;
    const activeKey = state.activeAsset ? (state.activeAsset.key || `${state.activeAsset.code}_${state.activeAsset.version}`) : "";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "option";
    btn.className = `asset-item${activeKey === aKey ? " active" : ""}`;
    btn.setAttribute("aria-selected", String(activeKey === aKey));

    const thumbWrap = document.createElement("div");
    thumbWrap.className = "asset-thumb";
    const cv = document.createElement("canvas");
    cv.width = 40;
    cv.height = 40;
    thumbWrap.appendChild(cv);

    const meta = document.createElement("div");
    meta.className = "asset-item-meta";
    meta.innerHTML = `
      <div class="asset-item-top">
        <span class="asset-item-code">${a.code} · ${a.version}</span>
        <span class="asset-item-size">${a.cellSize} · ${a.frameCount}f</span>
      </div>
      <div class="asset-item-title">${a.title}</div>
      <div class="asset-item-slug">${a.slug}_${a.version}</div>
    `;

    btn.appendChild(thumbWrap);
    btn.appendChild(meta);
    btn.onclick = () => selectAsset(aKey);
    list.appendChild(btn);

    // Draw crisp 1-frame thumbnail from tiny /thumb/<key> endpoint (~1 KB WebP instead of 460 KB full sheet!)
    const thumbSrc = a.thumbUrl || a.masterClean?.url;
    loadImage(thumbSrc).then((img) => {
      if (!img) return;
      const ctx = cv.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, 40, 40);
      const isDedicatedThumb = Boolean(a.thumbUrl);
      const cw = isDedicatedThumb ? img.width : (a.layout?.cellW || img.width);
      const ch = isDedicatedThumb ? img.height : (a.layout?.cellH || img.height);
      const scale = Math.max(1, Math.min(4, Math.floor(38 / Math.max(cw, ch))));
      const dw = cw <= 38 ? cw * scale : 38;
      const dh = ch <= 38 ? ch * scale : 38;
      const dx = Math.floor((40 - dw) / 2);
      const dy = Math.floor((40 - dh) / 2);
      const sy = isDedicatedThumb ? 0 : ((a.layout?.actions?.[0]?.dirRows?.down_left ?? 0) * ch);
      ctx.drawImage(img, 0, sy, cw, ch, dx, dy, dw, dh);
    });
  }
}

function selectAsset(keyOrCode, { preserveUrl = false } = {}) {
  const asset =
    state.catalog.assets.find((a) => (a.key || `${a.code}_${a.version}`) === keyOrCode) ||
    state.catalog.assets.find((a) => a.code === keyOrCode) ||
    state.catalog.assets[0];
  if (!asset) return;
  state.activeAsset = asset;
  state.variantKey = "default";
  state.frameIdx = 0;
  state.frameAccMs = 0;
  state.zoom = autoZoomForAsset(asset);
  $("zoomRange").value = String(state.zoom);
  $("zoomVal").textContent = `${state.zoom}×`;

  const actions = asset.layout?.actions || [];
  if (!actions.some((a) => a.name === state.actionName)) {
    state.actionName = actions[0]?.name || "idle";
  }

  // Default layer visibility
  state.layerVisibility = {};
  for (const l of asset.layers) state.layerVisibility[l.name] = l.visible !== false;

  // Default GIF filter: active action or showcase
  const gifActions = new Set(asset.gifs.map((g) => g.action));
  state.gifActionFilter = gifActions.has(state.actionName)
    ? state.actionName
    : gifActions.has("showcase")
      ? "showcase"
      : "all";

  if (!preserveUrl) {
    history.replaceState(null, "", `#${asset.key || `${asset.code}_${asset.version}`}`);
  }

  // Adapt active tab if switching to a tile asset while on GIFs/Layers
  if (isTileAsset(asset) && (state.activeTab === "gifs" || state.activeTab === "layers")) {
    state.activeTab = "eightdir";
  }

  // Load active sheet + companion tile sheets (til001+til002+til003) for instant Dual-Grid & Sandbox rendering
  loadImage(getCurrentSheetUrl(asset));
  if (isTileAsset(asset)) {
    preloadCompanionTileSheets();
  }

  renderSidebar();
  renderAssetHeader();
  renderControls();
  renderActiveTab();
}

function renderAssetHeader() {
  const a = state.activeAsset;
  $("activeCode").textContent = a.code;
  $("activeVersion").textContent = a.version;
  $("activeScale").textContent = `ô ${a.cellSize} · gốc ${a.nativeSize}`;
  $("activeFrames").textContent = isWaterTileAsset(a) ? "64 ô × 4f" : (isTileAsset(a) ? `${a.frameCount} ô` : `${a.frameCount} frames`);
  $("activeColors").textContent = `${a.paletteColors} màu`;
  $("activeTitle").textContent = a.title;
  $("activeFolder").textContent = `asset-workspace/assets/${a.folder}/`;

  if ($("tabEightDirBtn")) {
    $("tabEightDirBtn").textContent = isIso21TileAsset(a)
      ? "6 nhóm Isometric 2:1 (64 ô)"
      : (isWaterTileAsset(a)
        ? "5 nhóm ô động (64×4)"
        : (isForestTileAsset(a)
          ? "8 nhóm Dual-Grid (96 ô)"
          : (isTileAsset(a)
            ? "9 nhóm Dual-Grid (120 ô)"
            : (isIso4DirAsset(a) ? "4 hướng chéo 2:1" : "8 hướng trực tiếp"))));
  }

  const testerBtn = $("openTesterBtn");
  if (a.testerUrl) {
    testerBtn.href = a.testerUrl;
    testerBtn.hidden = false;
  } else {
    testerBtn.hidden = true;
  }

  $("gifCountBadge").textContent = String(a.gifs.length);
  $("layerCountBadge").textContent = String(a.layers.length);

  const qa = a.qa || {};
  $("qaStrip").innerHTML = `
    <span class="qa-badge">PixelForge: ${qa.pixelforge_audit || "pass"}</span>
    <span class="qa-badge">Alpha lỗi: ${qa.semi_transparent_pixels ?? 0}</span>
    <span class="qa-badge">Orphan: ${qa.orphan_pixels ?? 0}</span>
    <span class="qa-badge">Sheet: ${formatBytes(a.masterClean?.bytes)}</span>
  `;
}

function renderControls() {
  const a = state.activeAsset;
  const actWrap = $("actionPills");
  const compass = $("dirCompass");
  const varWrap = $("variantPills");

  if (isIso21TileAsset(a)) {
    if ($("actionCtrlLabel")) $("actionCtrlLabel").innerHTML = 'Chế độ xem Isometric 2:1 <span class="hint-key">64×32 · ADR 0005</span>';
    if ($("dirCtrlLabel")) $("dirCtrlLabel").innerHTML = "Cọ vẽ lưới thoi 2:1 (vẽ trực tiếp)";
    if ($("variantCtrlLabel")) $("variantCtrlLabel").textContent = "Biến thể 4 mùa Isometric 2:1";

    actWrap.innerHTML = "";
    [
      { id: "map", label: "1. Bản đồ 2:1 + Nhân vật & Rồng" },
      { id: "atlas", label: "2. Atlas 96 ô (64×48)" },
    ].forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn${state.isoViewMode === m.id ? " active" : ""}`;
      btn.textContent = m.label;
      btn.onclick = () => {
        state.isoViewMode = m.id;
        renderControls();
      };
      actWrap.appendChild(btn);
    });

    compass.innerHTML = "";
    const isoBrushes = [
      { k: "G", lbl: "Cỏ mịn" }, { k: "S", lbl: "Thảo nguyên" }, { k: "A", lbl: "Bãi cát" },
      { k: "F", lbl: "Rừng rêu" }, { k: "R", lbl: "Đá cao nguyên" }, { k: "B", lbl: "Đầm lầy" },
      { k: "Q", lbl: "Quảng trường" }, { k: "W", lbl: "Nước cạn 8f" }, { k: "O", lbl: "Nước sâu 8f" },
      { k: "E", lbl: "+ Lúa chín" }, { k: "H", lbl: "+ Lúa xanh" }, { k: "P", lbl: "+ Đất cày" },
      { k: "D", lbl: "+ Đường đất" }, { k: "C", lbl: "+ Đường đá" }, { k: "K", lbl: "+ Cầu gỗ" },
      { k: "T", lbl: "+ Cây sồi" }, { k: "V", lbl: "+ Giếng đá" }, { k: "I", lbl: "+ Lửa trại" },
      { k: "X", lbl: "✕ Xóa phủ" }, { k: "RESET", lbl: "↺ Đặt lại" },
    ];
    for (const b of isoBrushes) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = b.k === "RESET" ? "dir-center" : `dir-btn${state.isoBrush === b.k ? " active" : ""}`;
      btn.textContent = b.lbl;
      btn.onclick = () => {
        if (b.k === "RESET") { resetIsoV2Grid(); showToast("Đã đặt lại sân khấu Isometric 2:1"); }
        else { state.isoBrush = b.k; state.isoViewMode = "map"; }
        renderControls();
      };
      compass.appendChild(btn);
    }

    varWrap.innerHTML = "";
    for (const v of a.variants) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn variant${state.variantKey === v.key ? " active" : ""}`;
      btn.textContent = v.key === "default" ? "Mùa Hạ (Mặc định)" : v.label;
      btn.onclick = () => {
        state.variantKey = v.key;
        loadImage(getCurrentSheetUrl(a));
        renderControls();
        if (state.activeTab === "eightdir") renderEightDirTab();
      };
      varWrap.appendChild(btn);
    }
    return;
  }

  if (isTileAsset(a)) {
    const isWater = isWaterTileAsset(a);
    const isForest = isForestTileAsset(a);
    const isSandbox = state.tileViewMode === "sandbox";

    if ($("actionCtrlLabel")) {
      $("actionCtrlLabel").innerHTML = isWater
        ? 'Chế độ xem nước động Dual-Grid <span class="hint-key">4 khung sóng</span>'
        : (isForest
          ? 'Chế độ xem rừng &amp; đầm lầy Dual-Grid <span class="hint-key">đa lớp</span>'
          : 'Chế độ xem địa hình Dual-Grid <span class="hint-key">đa lớp α</span>');
    }
    if ($("dirCtrlLabel")) {
      $("dirCtrlLabel").innerHTML = state.tileViewMode === "seam"
        ? "Chọn mảng nối 6×6"
        : (isSandbox ? "Cọ Sandbox 11 địa hình + 4 lớp phủ α" : "Cọ vẽ đa lớp (Nền Dual-Grid + Phủ α)");
    }
    if ($("variantCtrlLabel")) {
      $("variantCtrlLabel").textContent = isWater ? "Biến thể 4 mùa (băng Đông)" : "Biến thể 4 mùa đồng bộ";
    }

    const mapLabel = isWater ? "1. Cửa sông & Biển" : (isForest ? "1. Rừng & Đầm lầy" : "1. Đồng bằng 12×8");
    const atlasLabel = isWater ? "2. Atlas động 64 ô" : (isForest ? "2. Atlas 96 ô α" : "2. Atlas 120 ô α");
    actWrap.innerHTML = "";
    [
      { id: "map", label: mapLabel },
      { id: "sandbox", label: "4. Sandbox Tổng hợp" },
      { id: "atlas", label: atlasLabel },
      { id: "seam", label: "3. Nối lưới 6×6" },
    ].forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn${state.tileViewMode === m.id ? " active" : ""}`;
      btn.textContent = m.label;
      btn.onclick = () => {
        state.tileViewMode = m.id;
        preloadCompanionTileSheets();
        renderControls();
      };
      actWrap.appendChild(btn);
    });

    compass.innerHTML = "";
    if (state.tileViewMode === "seam") {
      const grpMap = isWater ? WATER_SEAM_GROUPS : (isForest ? FOREST_SEAM_GROUPS : TILE_SEAM_GROUPS);
      const curKey = isWater ? state.waterSeamGroup : (isForest ? state.forestSeamGroup : state.tileSeamGroup);
      Object.entries(grpMap).forEach(([k, info]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `dir-btn${curKey === k ? " active" : ""}`;
        btn.textContent = info.label;
        btn.onclick = () => {
          if (isWater) state.waterSeamGroup = k;
          else if (isForest) state.forestSeamGroup = k;
          else state.tileSeamGroup = k;
          renderControls();
        };
        compass.appendChild(btn);
      });
    } else if (isSandbox) {
      const brushes = [
        { k: "O", lbl: "Biển sâu" },
        { k: "L", lbl: "Nước cạn" },
        { k: "R", lbl: "Sông chảy" },
        { k: "Q", lbl: "Ghềnh" },
        { k: "B", lbl: "Đầm lầy" },
        { k: "U", lbl: "Bùn ướt" },
        { k: "A", lbl: "Phù sa/Cát" },
        { k: "S", lbl: "Thảo nguyên" },
        { k: "G", lbl: "Cỏ đồng" },
        { k: "F", lbl: "Rừng ôn đới" },
        { k: "J", lbl: "Nhiệt đới" },
        { k: "P", lbl: "+ Đất cày" },
        { k: "D", lbl: "+ Đường đất" },
        { k: "C", lbl: "+ Đường đá" },
        { k: "K", lbl: "+ Cầu ván" },
        { k: "X", lbl: "✕ Xóa phủ" },
        { k: "RESET", lbl: "↺ Đặt lại" },
      ];
      for (const b of brushes) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = b.k === "RESET"
          ? "dir-center"
          : `dir-btn${state.sandboxBrush === b.k ? " active" : ""}`;
        btn.textContent = b.lbl;
        btn.onclick = () => {
          if (b.k === "RESET") {
            resetSandboxGrid();
            showToast("Đã đặt lại Sandbox 16×10");
          } else {
            state.sandboxBrush = b.k;
          }
          renderControls();
        };
        compass.appendChild(btn);
      }
    } else {
      const brushes = isWater
        ? [
            { k: "L", lbl: "Nước cạn" },
            { k: "O", lbl: "Biển sâu" },
            { k: "R", lbl: "Sông chảy" },
            { k: "Q", lbl: "Ghềnh thác" },
            { k: "G", lbl: "Cỏ bờ" },
            { k: "A", lbl: "Bãi cát" },
            { k: "S", lbl: "Thảo nguyên" },
            { k: "C", lbl: "+ Đường đá" },
            { k: "K", lbl: "+ Cầu gỗ" },
            { k: "X", lbl: "✕ Xóa phủ" },
            { k: "RESET", lbl: "↺ Đặt lại" },
          ]
        : (isForest
          ? [
              { k: "F", lbl: "Rừng ôn đới" },
              { k: "J", lbl: "Nhiệt đới" },
              { k: "U", lbl: "Bùn ướt" },
              { k: "B", lbl: "Đầm lầy" },
              { k: "G", lbl: "Cỏ đồng" },
              { k: "D", lbl: "+ Đường đất" },
              { k: "C", lbl: "+ Đường đá" },
              { k: "K", lbl: "+ Cầu ván" },
              { k: "X", lbl: "✕ Xóa phủ" },
              { k: "RESET", lbl: "↺ Đặt lại" },
            ]
          : [
              { k: "G", lbl: "Cỏ nền" },
              { k: "S", lbl: "Thảo nguyên" },
              { k: "A", lbl: "Phù sa/Cát" },
              { k: "P", lbl: "+ Đất cày" },
              { k: "D", lbl: "+ Đường đất" },
              { k: "C", lbl: "+ Đường đá" },
              { k: "X", lbl: "✕ Xóa phủ" },
              { k: "RESET", lbl: "↺ Đặt lại" },
            ]);
      const activeBrush = isWater ? state.waterBrush : (isForest ? state.forestBrush : state.tileBrush);
      for (const b of brushes) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = b.k === "RESET"
          ? "dir-center"
          : `dir-btn${activeBrush === b.k ? " active" : ""}`;
        btn.textContent = b.lbl;
        btn.onclick = () => {
          if (b.k === "RESET") {
            if (isWater) { resetWaterGrid(); showToast("Đã đặt lại bản đồ cửa sông 14×8"); }
            else if (isForest) { resetForestGrid(); showToast("Đã đặt lại bản đồ rừng & đầm lầy 14×8"); }
            else { resetTileGrid(); showToast("Đã đặt lại bản đồ mẫu 12×8"); }
          } else {
            if (isWater) state.waterBrush = b.k;
            else if (isForest) state.forestBrush = b.k;
            else state.tileBrush = b.k;
            state.tileViewMode = "map";
          }
          renderControls();
        };
        compass.appendChild(btn);
      }
    }

    varWrap.innerHTML = "";
    for (const v of a.variants) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `pill-btn variant${state.variantKey === v.key ? " active" : ""}`;
      btn.textContent = v.key === "default"
        ? "Mùa Hạ (Mặc định)"
        : (v.key === "winter" && isWater ? "Mùa Đông (Băng)" : (v.key === "autumn" && isForest ? "Mùa Thu (Lá rụng)" : v.label));
      btn.title = `${v.file} (${formatBytes(v.bytes)})`;
      btn.onclick = () => {
        state.variantKey = v.key;
        loadImage(getCurrentSheetUrl(a));
        preloadCompanionTileSheets();
        renderControls();
        if (state.activeTab === "eightdir") renderEightDirTab();
      };
      varWrap.appendChild(btn);
    }
    return;
  }

  const iso4 = isIso4DirAsset(a);
  if (iso4 && !ISO4_ORDER.includes(state.direction)) state.direction = "sw";
  if (!iso4 && !DIR_ORDER.includes(state.direction)) state.direction = "down_left";

  if ($("actionCtrlLabel")) $("actionCtrlLabel").innerHTML = 'Hành động <span class="hint-key">phím 1–5</span>';
  if ($("dirCtrlLabel")) $("dirCtrlLabel").innerHTML = iso4
    ? '4 Hướng chéo Isometric 2:1 <span class="hint-key">2 gốc → 4 hướng</span>'
    : 'Hướng nhìn 8 chiều <span class="hint-key">WASD / mũi tên</span>';
  if ($("variantCtrlLabel")) $("variantCtrlLabel").textContent = iso4 ? "4 Mẫu Cư dân Nam/Nữ (mở Tester để tùy biến tự do)" : "Biến thể màu cùng khung";

  const actions = a.layout?.actions || [];
  actWrap.innerHTML = "";
  actions.forEach((act, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${act.name === state.actionName ? " active" : ""}`;
    btn.textContent = `${idx + 1}. ${act.name} (${act.frameCount}f)`;
    btn.onclick = () => {
      state.actionName = act.name;
      state.frameIdx = 0;
      state.frameAccMs = 0;
      renderControls();
      if (state.activeTab === "eightdir") renderEightDirTab();
    };
    actWrap.appendChild(btn);
  });

  compass.innerHTML = "";
  const cellsToRender = iso4 ? ["nw", "ne", "AUTO", "sw", "se"] : COMPASS_CELLS;
  for (const cell of cellsToRender) {
    if (cell === "AUTO") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `dir-center${state.autoRotate ? " active" : ""}`;
      btn.textContent = state.autoRotate ? "XOAY ●" : "Xoay";
      btn.title = iso4 ? "Tự xoay 4 hướng chéo" : "Tự xoay 8 hướng";
      btn.onclick = () => {
        state.autoRotate = !state.autoRotate;
        renderControls();
      };
      compass.appendChild(btn);
      continue;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `dir-btn${state.direction === cell ? " active" : ""}`;
    btn.textContent = iso4 ? ISO4_LABELS[cell] : DIR_LABELS[cell];
    btn.onclick = () => {
      state.autoRotate = false;
      state.direction = cell;
      renderControls();
    };
    compass.appendChild(btn);
  }

  varWrap.innerHTML = "";
  for (const v of a.variants) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn variant${state.variantKey === v.key ? " active" : ""}`;
    btn.textContent = v.label;
    btn.title = `${v.file} (${formatBytes(v.bytes)})`;
    btn.onclick = () => {
      state.variantKey = v.key;
      loadImage(getCurrentSheetUrl(a));
      renderControls();
    };
    varWrap.appendChild(btn);
  }
}

function renderActiveTab() {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    const active = b.dataset.tab === state.activeTab;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".tab-panel").forEach((p) => {
    p.classList.toggle("active", p.id === `panel-${state.activeTab}`);
  });

  if (state.activeTab === "eightdir") renderEightDirTab();
  else if (state.activeTab === "gifs") renderGifsTab();
  else if (state.activeTab === "previews") renderPreviewsTab();
  else if (state.activeTab === "layers") renderLayersTab();
  else if (state.activeTab === "parade") renderParadeTab();
  else if (state.activeTab === "docs") renderDocsTab();
}

// Tab 1: Live 8-direction synced canvas tiles OR 7 Tile Groups for tile assets
let eightDirCanvases = [];
function renderEightDirTab() {
  const panel = $("panel-eightdir");
  const a = state.activeAsset;
  if (isIso21TileAsset(a)) {
    panel.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-muted);font-size:12px">
        Toàn bộ <strong>64 ô Isometric 2:1 (64×48 · mặt thoi 64×32 + vách 2.5D 12px)</strong> của <code>${a.prefix}</code> chia thành 6 nhóm dựng trực tiếp từ atlas mùa hiện tại.
      </p>
      <div class="eight-grid" id="eightGrid"></div>
    `;
    const grid = $("eightGrid");
    eightDirCanvases = [];
    for (const grp of ISO_V2_GROUPS_INFO) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "eight-card";
      const cv = document.createElement("canvas");
      cv.width = 256;
      cv.height = grp.count > 8 ? 48 : 24;
      cv.style.width = "100%";
      cv.style.height = "auto";
      cv.style.imageRendering = "pixelated";
      const lbl = document.createElement("span");
      lbl.className = "eight-label";
      lbl.textContent = grp.label;
      card.appendChild(cv);
      card.appendChild(lbl);
      card.onclick = () => { state.isoViewMode = "atlas"; renderControls(); };
      grid.appendChild(card);
      eightDirCanvases.push({ isIsoTileGroup: true, grp, canvas: cv, ctx: cv.getContext("2d") });
    }
    return;
  }

  if (isWaterTileAsset(a)) {
    panel.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-muted);font-size:12px">
        Toàn bộ <strong>64 ô 16×16 × 4 khung sóng (256 tile-frame)</strong> của <code>${a.prefix}</code> đang chạy động trực tiếp từ 1 atlas mùa hiện tại. Bấm một nhóm để mở kiểm tra nhanh trên sân khấu chính.
      </p>
      <div class="eight-grid" id="eightGrid"></div>
    `;
    const grid = $("eightGrid");
    eightDirCanvases = [];
    for (const grp of WATER_GROUPS_INFO) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "eight-card";
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = grp.count > 8 ? 64 : 32;
      cv.style.width = "100%";
      cv.style.height = "auto";
      cv.style.imageRendering = "pixelated";
      const lbl = document.createElement("span");
      lbl.className = "eight-label";
      lbl.textContent = grp.label;
      card.appendChild(cv);
      card.appendChild(lbl);
      card.onclick = () => {
        if (grp.name === "water_surfaces") { state.tileViewMode = "seam"; state.waterSeamGroup = "shallow"; }
        else if (grp.name === "river_currents") { state.tileViewMode = "seam"; state.waterSeamGroup = "river"; }
        else { state.tileViewMode = "atlas"; }
        renderControls();
      };
      grid.appendChild(card);
      eightDirCanvases.push({ isWaterGroup: true, grp, canvas: cv, ctx: cv.getContext("2d") });
    }
    return;
  }

  if (isForestTileAsset(a)) {
    panel.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-muted);font-size:12px">
        Toàn bộ <strong>96 ô 16×16 chuẩn Dual-Grid α</strong> của <code>${a.prefix}</code> chia thành 8 nhóm dựng trực tiếp từ 1 atlas đang chọn mùa. Bấm một nhóm để mở kiểm tra nhanh trên sân khấu chính.
      </p>
      <div class="eight-grid" id="eightGrid"></div>
    `;
    const grid = $("eightGrid");
    eightDirCanvases = [];
    for (const grp of FOREST_GROUPS_INFO) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "eight-card";
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = grp.count > 8 ? 64 : 32;
      cv.style.width = "100%";
      cv.style.height = "auto";
      cv.style.imageRendering = "pixelated";
      const lbl = document.createElement("span");
      lbl.className = "eight-label";
      lbl.textContent = grp.label;
      card.appendChild(cv);
      card.appendChild(lbl);
      card.onclick = () => {
        if (grp.name === "temperate_forest_floor") { state.tileViewMode = "seam"; state.forestSeamGroup = "temperate"; }
        else if (grp.name === "tropical_jungle_floor") { state.tileViewMode = "seam"; state.forestSeamGroup = "jungle"; }
        else if (grp.name === "swamp_mud_and_bog") { state.tileViewMode = "seam"; state.forestSeamGroup = "bog"; }
        else { state.tileViewMode = "atlas"; }
        renderControls();
      };
      grid.appendChild(card);
      eightDirCanvases.push({ isTileGroup: true, grp, canvas: cv, ctx: cv.getContext("2d") });
    }
    return;
  }

  if (isTileAsset(a)) {
    panel.innerHTML = `
      <p style="margin:0 0 10px;color:var(--ink-muted);font-size:12px">
        Toàn bộ <strong>120 ô 16×16 chuẩn Dual-Grid α + Đường phủ trong suốt</strong> của <code>${a.prefix}</code> chia thành 9 nhóm dựng trực tiếp từ 1 atlas đang chọn mùa. Bấm một nhóm để mở kiểm tra nhanh trên sân khấu chính.
      </p>
      <div class="eight-grid" id="eightGrid"></div>
    `;
    const grid = $("eightGrid");
    eightDirCanvases = [];
    for (const grp of TILE_GROUPS_INFO) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "eight-card";
      const cv = document.createElement("canvas");
      cv.width = 128;
      cv.height = grp.count > 8 ? 64 : 32;
      cv.style.width = "100%";
      cv.style.height = "auto";
      cv.style.imageRendering = "pixelated";
      const lbl = document.createElement("span");
      lbl.className = "eight-label";
      lbl.textContent = grp.label;
      card.appendChild(cv);
      card.appendChild(lbl);
      card.onclick = () => {
        if (grp.name === "grass_base") { state.tileViewMode = "seam"; state.tileSeamGroup = "grass"; }
        else if (grp.name === "savanna_base") { state.tileViewMode = "seam"; state.tileSeamGroup = "savanna"; }
        else if (grp.name === "soil_and_roads") { state.tileViewMode = "seam"; state.tileSeamGroup = "cobble"; }
        else { state.tileViewMode = "atlas"; }
        renderControls();
      };
      grid.appendChild(card);
      eightDirCanvases.push({ isTileGroup: true, grp, canvas: cv, ctx: cv.getContext("2d") });
    }
    return;
  }

  const act = getActiveAction(a);
  const iso4 = isIso4DirAsset(a);
  const dirs = iso4 ? ISO4_ORDER : DIR_ORDER;
  panel.innerHTML = `
    <p style="margin:0 0 10px;color:var(--ink-muted);font-size:12px">
      Đang phát trực tiếp cả <strong>${dirs.length} hướng</strong> hành động <code>${act?.name || "idle"}</code> từ duy nhất 1 spritesheet đã giải mã trong RAM. Bấm một ô để khóa hướng đó trên sân khấu chính.
    </p>
    <div class="eight-grid" id="eightGrid"></div>
  `;
  const grid = $("eightGrid");
  eightDirCanvases = [];

  for (const d of dirs) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `eight-card${state.direction === d ? " active" : ""}`;
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    cv.className = `bg-${state.backdrop}`;
    const lbl = document.createElement("span");
    lbl.className = "eight-label";
    lbl.textContent = iso4 ? ISO4_LABELS[d] : `${DIR_LABELS[d]} (${d})`;
    card.appendChild(cv);
    card.appendChild(lbl);
    card.onclick = () => {
      state.autoRotate = false;
      state.direction = d;
      renderControls();
      renderEightDirTab();
    };
    grid.appendChild(card);
    eightDirCanvases.push({ dir: d, canvas: cv, ctx: cv.getContext("2d") });
  }
}

// Tab 2: Live Canvas-rendered GIF Gallery (0 extra network bytes! Direct raw GIF download on click)
let gifCanvases = [];
function renderGifsTab() {
  const panel = $("panel-gifs");
  const a = state.activeAsset;
  if (gifObserver) gifObserver.disconnect();
  gifCanvases = [];

  const actions = ["all", ...new Set(a.gifs.map((g) => g.action))];
  const filtered =
    state.gifActionFilter === "all"
      ? a.gifs
      : a.gifs.filter((g) => g.action === state.gifActionFilter);

  const totalBytes = filtered.reduce((acc, g) => acc + (g.bytes || 0), 0);

  panel.innerHTML = `
    <div class="gif-toolbar">
      <div class="pill-wrap" id="gifFilters"></div>
      <span class="meta-chip">${filtered.length} động tác · 0 KB tải thêm (dựng từ sheet · GIF gốc ${formatBytes(totalBytes)})</span>
    </div>
    <div class="gif-grid" id="gifGrid"></div>
  `;

  const fWrap = $("gifFilters");
  for (const act of actions) {
    const count = act === "all" ? a.gifs.length : a.gifs.filter((g) => g.action === act).length;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${state.gifActionFilter === act ? " active" : ""}`;
    btn.textContent = act === "all" ? `Tất cả (${count})` : `${act} (${count})`;
    btn.onclick = () => {
      state.gifActionFilter = act;
      renderGifsTab();
    };
    fWrap.appendChild(btn);
  }

  const grid = $("gifGrid");
  const hasLayout = Boolean(a.layout && a.layout.actions?.length);

  for (const g of filtered) {
    const card = document.createElement("div");
    card.className = "gif-card";
    const thumb = document.createElement("div");
    thumb.className = `gif-thumb-wrap bg-${state.backdrop}`;

    const actObj = hasLayout
      ? (g.action === "showcase"
          ? (a.layout.actions.find((x) => x.name === "fly") || a.layout.actions.find((x) => x.name === "walk") || a.layout.actions[0])
          : a.layout.actions.find((x) => x.name === g.action))
      : null;

    if (actObj) {
      const cv = document.createElement("canvas");
      cv.width = 112;
      cv.height = 112;
      thumb.appendChild(cv);
      gifCanvases.push({
        canvas: cv,
        ctx: cv.getContext("2d"),
        actObj,
        direction: g.direction,
        isShowcase: g.action === "showcase",
      });
    } else {
      const img = document.createElement("img");
      img.alt = g.name;
      img.loading = "lazy";
      img.decoding = "async";
      img.src = g.url;
      thumb.appendChild(img);
    }
    thumb.title = "Bấm để mở GIF gốc phóng lớn";
    thumb.onclick = () => openLightbox(g.name, g.url);

    const meta = document.createElement("div");
    meta.className = "gif-meta";
    meta.innerHTML = `
      <span class="gif-name" title="${g.name}">${g.action} · ${g.direction}</span>
      <a class="gif-size" href="${g.url}" download="${g.name}" title="Tải tệp GIF gốc" onclick="event.stopPropagation()">⬇ ${formatBytes(g.bytes)}</a>
    `;
    card.appendChild(thumb);
    card.appendChild(meta);
    grid.appendChild(card);
  }
}

function drawGifGallery(ts) {
  if (state.activeTab !== "gifs" || !gifCanvases.length) return;
  const a = state.activeAsset;
  const img = imgReadyCache.get(getCurrentSheetUrl(a));
  if (!a || !a.layout || !img) return;

  const cw = a.layout.cellW;
  const ch = a.layout.cellH;
  const scale = Math.max(1, Math.floor(100 / Math.max(cw, ch)));
  const dw = cw * scale;
  const dh = ch * scale;
  const dx = Math.floor((112 - dw) / 2);
  const dy = Math.floor((112 - dh) / 2);

  for (const item of gifCanvases) {
    const act = item.actObj;
    const dur = Math.max(40, (act.durations?.[0] || 90) / state.speed);
    const totalStep = Math.floor(ts / dur);
    const fIdx = totalStep % act.frameCount;
    const dir = item.isShowcase
      ? DIR_ORDER[Math.floor(totalStep / act.frameCount) % DIR_ORDER.length]
      : item.direction;
    const row = act.dirRows?.[dir] ?? act.rowBase ?? 0;
    item.ctx.imageSmoothingEnabled = false;
    item.ctx.clearRect(0, 0, 112, 112);
    item.ctx.drawImage(img, fIdx * cw, row * ch, cw, ch, dx, dy, dw, dh);
  }
}

// Tab 3: Preview Boards & File Classification Table
function renderPreviewsTab() {
  const panel = $("panel-previews");
  const a = state.activeAsset;
  const tierLabel = {
    runtime: "Runtime chính",
    optional: "Runtime phụ",
    reference: "Tham chiếu 1×",
    authoring: "Authoring",
    engine: "Godot Engine",
  };

  panel.innerHTML = `
    <div class="preview-grid" id="previewGrid"></div>
    <h3 style="margin:0 0 8px;font-size:14px">Danh mục tệp phân loại sẵn</h3>
    <div class="file-table-wrap">
      <table class="file-table">
        <thead>
          <tr><th>Tên tệp</th><th>Vai trò</th><th>Phân loại</th><th>Dung lượng</th><th>Thao tác</th></tr>
        </thead>
        <tbody id="downloadTableBody"></tbody>
      </table>
    </div>
  `;

  const pGrid = $("previewGrid");
  const boards = [
    ...a.previews,
    ...(a.masterClean
      ? [{ name: `${a.prefix}_sheet.png`, label: "Spritesheet tổng hợp (1× gốc)", url: a.masterClean.url, bytes: a.masterClean.bytes }]
      : []),
  ];

  for (const b of boards) {
    const card = document.createElement("div");
    card.className = "preview-card";
    card.innerHTML = `
      <div class="preview-img-box"><img src="${b.url}" alt="${b.name}" loading="lazy" decoding="async" /></div>
      <div class="preview-foot">
        <span title="${b.name}">${b.label}</span>
        <span class="gif-size">${formatBytes(b.bytes)}</span>
      </div>
    `;
    card.querySelector(".preview-img-box").onclick = () => openLightbox(b.name, b.url);
    pGrid.appendChild(card);
  }

  const tbody = $("downloadTableBody");
  for (const d of a.downloads) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><code>${d.file}</code></td>
      <td>${d.label}</td>
      <td><span class="tier-tag tier-${d.tier}">${tierLabel[d.tier] || d.tier}</span></td>
      <td class="gif-size">${formatBytes(d.bytes)}</td>
      <td><a class="btn btn-sm btn-ghost" href="${d.url}" download="${d.file}">Tải xuống</a></td>
    `;
    tbody.appendChild(tr);
  }
}

// Tab 4: Interactive Paper-Doll Layer Compositor
let layerCanvas = null;
let layerCtx = null;
function renderLayersTab() {
  const panel = $("panel-layers");
  const a = state.activeAsset;
  if (!a.layers.length) {
    panel.innerHTML = `<p style="color:var(--ink-muted)">Bộ asset này không có lớp tách rời.</p>`;
    return;
  }

  panel.innerHTML = `
    <div class="layers-layout">
      <div>
        <div style="display:flex;gap:6px;margin-bottom:8px">
          <button id="layersAllOn" class="btn btn-sm btn-ghost" type="button">Bật tất cả</button>
          <button id="layersAllOff" class="btn btn-sm btn-ghost" type="button">Tắt tất cả</button>
        </div>
        <div class="layer-list" id="layerList"></div>
      </div>
      <div class="layer-stage bg-${state.backdrop}">
        <canvas id="layerCanvas" width="420" height="300"></canvas>
      </div>
    </div>
  `;

  layerCanvas = $("layerCanvas");
  layerCtx = layerCanvas.getContext("2d");

  const list = $("layerList");
  for (const l of a.layers) {
    loadImage(l.url);
    const row = document.createElement("label");
    row.className = "layer-row";
    const checked = state.layerVisibility[l.name] !== false;
    row.innerHTML = `
      <span style="display:flex;align-items:center;gap:8px">
        <input type="checkbox" ${checked ? "checked" : ""} />
        <code>${l.name}</code>
      </span>
      <span class="gif-size">${formatBytes(l.bytes)}</span>
    `;
    row.querySelector("input").onchange = (ev) => {
      state.layerVisibility[l.name] = ev.target.checked;
    };
    list.appendChild(row);
  }

  $("layersAllOn").onclick = () => {
    for (const l of a.layers) state.layerVisibility[l.name] = true;
    renderLayersTab();
  };
  $("layersAllOff").onclick = () => {
    for (const l of a.layers) state.layerVisibility[l.name] = false;
    renderLayersTab();
  };
}

// Tab 5: World Scale Parade (1px = 30cm side-by-side live animation)
let paradeCanvas = null;
let paradeCtx = null;
function renderParadeTab() {
  const panel = $("panel-parade");
  for (const a of state.catalog.assets) {
    loadImage(a.masterShadow?.url || a.masterClean?.url);
  }
  panel.innerHTML = `
    <div class="parade-bar">
      <div class="pill-wrap" id="paradeActions"></div>
      <div class="toolbar-group">
        <select id="paradeDirSelect" style="background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:5px;padding:4px 8px;font-size:12px">
          ${DIR_ORDER.map((d) => `<option value="${d}"${d === state.paradeDir ? " selected" : ""}>${DIR_LABELS[d]}</option>`).join("")}
        </select>
        <label class="slider-ctrl">
          <span>Tỷ lệ <strong id="paradeZoomVal">${state.paradeZoom}×</strong></span>
          <input id="paradeZoomRange" type="range" min="1" max="6" step="1" value="${state.paradeZoom}" />
        </label>
      </div>
    </div>
    <div class="parade-canvas-wrap bg-${state.backdrop}">
      <canvas id="paradeCanvas" width="900" height="320"></canvas>
    </div>
    <p style="margin:8px 0 0;color:var(--ink-muted);font-size:12px">
      Tất cả các bộ đứng trên cùng mặt đất và cùng tỷ lệ pixel thực <code>1 pixel = 30 cm</code> để kiểm tra độ đồng nhất kích thước giữa Người (4×6), Long Tộc, Rồng Non, Rồng Phương Đông và Rồng Trưởng Thành.
    </p>
  `;

  const acts = ["idle", "walk", "fly"];
  const actWrap = $("paradeActions");
  for (const act of acts) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pill-btn${state.paradeAction === act ? " active" : ""}`;
    btn.textContent = act;
    btn.onclick = () => {
      state.paradeAction = act;
      renderParadeTab();
    };
    actWrap.appendChild(btn);
  }

  $("paradeDirSelect").onchange = (e) => {
    state.paradeDir = e.target.value;
  };
  $("paradeZoomRange").oninput = (e) => {
    state.paradeZoom = Number(e.target.value);
    $("paradeZoomVal").textContent = `${state.paradeZoom}×`;
  };

  paradeCanvas = $("paradeCanvas");
  paradeCtx = paradeCanvas.getContext("2d");
}

// Lightweight safe Markdown renderer for USAGE.md & art_brief.md
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function inlineMd(s) {
  return escapeHtml(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inCode = false;
  let inList = false;
  let inTable = false;

  const closeOpen = () => {
    if (inList) { out.push("</ul>"); inList = false; }
    if (inTable) { out.push("</tbody></table>"); inTable = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("```")) {
      closeOpen();
      if (!inCode) { out.push("<pre><code>"); inCode = true; }
      else { out.push("</code></pre>"); inCode = false; }
      continue;
    }
    if (inCode) {
      out.push(escapeHtml(line) + "\n");
      continue;
    }
    if (!line.trim()) {
      closeOpen();
      continue;
    }
    if (line.startsWith("# ")) { closeOpen(); out.push(`<h1>${inlineMd(line.slice(2))}</h1>`); continue; }
    if (line.startsWith("## ")) { closeOpen(); out.push(`<h2>${inlineMd(line.slice(3))}</h2>`); continue; }
    if (line.startsWith("### ")) { closeOpen(); out.push(`<h3>${inlineMd(line.slice(4))}</h3>`); continue; }
    if (line.startsWith("|")) {
      if (lines[i + 1] && /^\|[\s:-]+\|/.test(lines[i + 1])) {
        closeOpen();
        const cells = line.split("|").slice(1, -1).map((c) => `<th>${inlineMd(c.trim())}</th>`).join("");
        out.push(`<table><thead><tr>${cells}</tr></thead><tbody>`);
        inTable = true;
        i++;
        continue;
      }
      if (inTable) {
        const cells = line.split("|").slice(1, -1).map((c) => `<td>${inlineMd(c.trim())}</td>`).join("");
        out.push(`<tr>${cells}</tr>`);
        continue;
      }
    }
    if (/^[-*] /.test(line)) {
      if (inTable) { out.push("</tbody></table>"); inTable = false; }
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${inlineMd(line.slice(2))}</li>`);
      continue;
    }
    closeOpen();
    out.push(`<p>${inlineMd(line)}</p>`);
  }
  closeOpen();
  if (inCode) out.push("</code></pre>");
  return out.join("\n");
}

async function renderDocsTab() {
  const panel = $("panel-docs");
  const a = state.activeAsset;
  const rel = state.docKind === "usage" ? a.usageDocRel : a.artBriefRel;

  panel.innerHTML = `
    <div class="doc-toolbar">
      <button id="docUsageBtn" class="pill-btn${state.docKind === "usage" ? " active" : ""}" type="button">USAGE.md (Hướng dẫn nạp game)</button>
      <button id="docBriefBtn" class="pill-btn${state.docKind === "brief" ? " active" : ""}" type="button">art_brief.md (Hồ sơ mỹ thuật)</button>
    </div>
    <div class="md-body" id="mdBody">Đang nạp tài liệu...</div>
  `;

  $("docUsageBtn").onclick = () => { state.docKind = "usage"; renderDocsTab(); };
  $("docBriefBtn").onclick = () => { state.docKind = "brief"; renderDocsTab(); };

  if (!rel) {
    $("mdBody").textContent = "Chưa có tệp tài liệu cho mục này.";
    return;
  }

  let text = docCache.get(rel);
  if (!text) {
    const res = await fetch(`./api/doc?path=${encodeURIComponent(rel)}`);
    text = res.ok ? await res.text() : "Không tải được tài liệu.";
    docCache.set(rel, text);
  }
  if ($("mdBody")) {
    $("mdBody").innerHTML = renderMarkdown(text);
  }
}

function openLightbox(title, url) {
  $("lightboxTitle").textContent = title;
  $("lightboxImg").src = url;
  $("lightboxImg").alt = title;
  const rawUrl = url.includes("?") ? `${url}&raw=1` : `${url}?raw=1`;
  $("lightboxDownload").href = rawUrl;
  $("lightboxDownload").download = title;
  $("lightbox").hidden = false;
}

function closeLightbox() {
  $("lightbox").hidden = true;
  $("lightboxImg").removeAttribute("src");
}

// Main 60fps requestAnimationFrame render loop
let lastTs = 0;
let fpsFrames = 0;
let fpsLastTs = 0;

function resizeCanvasToDisplay(cv) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(200, Math.floor(cv.clientWidth * dpr));
  const h = Math.max(200, Math.floor(cv.clientHeight * dpr));
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  return dpr;
}

let tileHeroRect = { x: 0, y: 0, scale: 2, mw: 12, mh: 8, tile: 16 };

function renderDualWorldMap(ctx, baseGrid, overGrid, dx, dy, scale, t1Img, t2Img, t3Img, waterFrame) {
  const TILE = 16;
  const COLS = 8;
  const mh = baseGrid.length;
  const mw = baseGrid[0].length;
  const mapPxW = mw * TILE;
  const mapPxH = mh * TILE;
  const fOffX = waterFrame * COLS * TILE;

  // Clip cleanly to the map rectangle so -8px Dual-Grid edge tiles never bleed outside!
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, mapPxW * scale, mapPxH * scale);
  ctx.clip();

  const drawTile = (img, tid, tx, ty, xOff = 0) => {
    if (!img) return;
    ctx.drawImage(
      img,
      xOff + (tid % COLS) * TILE,
      Math.floor(tid / COLS) * TILE,
      TILE,
      TILE,
      dx + tx * TILE * scale,
      dy + ty * TILE * scale,
      TILE * scale,
      TILE * scale
    );
  };

  const drawDualTile = (img, tid, gx, gy, xOff = 0) => {
    if (!img) return;
    ctx.drawImage(
      img,
      xOff + (tid % COLS) * TILE,
      Math.floor(tid / COLS) * TILE,
      TILE,
      TILE,
      dx + (gx * TILE - 8) * scale,
      dy + (gy * TILE - 8) * scale,
      TILE * scale,
      TILE * scale
    );
  };

  const cell = (x, y) => gridAt(baseGrid, x, y);
  const ov = (x, y) => overAt(overGrid, x, y);

  let hasWater = false;
  let hasBog = false;
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const c = baseGrid[y][x];
      if (WATER_CODES.has(c)) hasWater = true;
      if (c === "B") hasBog = true;
    }
  }

  // 1. Opaque lowest base layer
  let baseLowestPrio = 4; // Alluvial Sand (til001)
  if (hasWater && t2Img) {
    baseLowestPrio = 0; // Deep Sea
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const h = tileHash(x, y);
        drawTile(t2Img, h % 9 === 0 ? 15 : 4 + (h % 2), x, y, fOffX);
      }
    }
  } else if (hasBog && t3Img) {
    baseLowestPrio = 2; // Swamp Bog
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const h = tileHash(x, y);
        drawTile(t3Img, (x + y) % 3 === 0 ? 20 + (h % 2) : 18 + (h % 2), x, y, 0);
      }
    }
  } else if (t1Img) {
    baseLowestPrio = 4; // Alluvial Sand
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        drawTile(t1Img, 16 + (tileHash(x, y) % 2), x, y, 0);
      }
    }
  }

  const drawStackedDual = (img, matchFn, minPrio, dualStart, solidFn, xOff = 0) => {
    if (!img) return;
    for (let gy = 0; gy <= mh; gy++) {
      for (let gx = 0; gx <= mw; gx++) {
        const c0 = cell(gx - 1, gy - 1);
        const c1 = cell(gx, gy - 1);
        const c2 = cell(gx, gy);
        const c3 = cell(gx - 1, gy);
        if (!matchFn(c0) && !matchFn(c1) && !matchFn(c2) && !matchFn(c3)) continue;
        let m = 0;
        if ((BIOME_PRIO[c0] ?? 0) >= minPrio) m |= 1;
        if ((BIOME_PRIO[c1] ?? 0) >= minPrio) m |= 2;
        if ((BIOME_PRIO[c2] ?? 0) >= minPrio) m |= 4;
        if ((BIOME_PRIO[c3] ?? 0) >= minPrio) m |= 8;
        if (!m) continue;
        const tid = m === 15 ? solidFn(gx, gy) : (dualStart + m);
        drawDualTile(img, tid, gx, gy, xOff);
      }
    }
  };

  // 2. Shallow Water Dual-Grid (prio >= 1) + Auto-Directional River Currents (R), Rapids (Q), Floating Lily/Stones
  if (hasWater && t2Img) {
    drawStackedDual(
      t2Img,
      (c) => c === "L" || c === "R" || c === "Q",
      1,
      16,
      (x, y) => tileHash(x, y) % 2,
      fOffX
    );

    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const ch = baseGrid[y][x];
        if (ch === "R") {
          const isRiv = (nx, ny) => {
            const c = cell(nx, ny);
            return c === "R" || c === "Q";
          };
          const rn = isRiv(x, y - 1);
          const rs = isRiv(x, y + 1);
          const re = isRiv(x + 1, y);
          const rw = isRiv(x - 1, y);
          if ((rn || rs) && !(re || rw)) {
            const openNorth = (cell(x, y - 1) === "L" || cell(x, y - 1) === "O") && !(cell(x, y + 1) === "L" || cell(x, y + 1) === "O");
            drawTile(t2Img, openNorth ? 8 : 10, x, y, fOffX);
          } else if ((re || rw) && !(rn || rs)) {
            const openWest = (cell(x - 1, y) === "L" || cell(x - 1, y) === "O") && !(cell(x + 1, y) === "L" || cell(x + 1, y) === "O");
            drawTile(t2Img, openWest ? 11 : 9, x, y, fOffX);
          } else {
            drawTile(t2Img, 14, x, y, fOffX); // Fluid river bend / confluence!
          }
        } else if (ch === "Q") {
          const hFlow = (cell(x - 1, y) === "R" || cell(x + 1, y) === "R") && !(cell(x, y - 1) === "R" || cell(x, y + 1) === "R");
          drawTile(t2Img, hFlow ? 13 : 12, x, y, fOffX);
        } else if (ch === "L") {
          // Delicate floating lily pads / submerged river stones on calm interior shallow water
          const allShallow =
            cell(x, y - 1) === "L" && cell(x, y + 1) === "L" && cell(x - 1, y) === "L" && cell(x + 1, y) === "L";
          const h = tileHash(x, y);
          if (allShallow && h % 13 === 2) drawTile(t2Img, 6, x, y, fOffX);
          else if (allShallow && h % 13 === 7) drawTile(t2Img, 7, x, y, fOffX);
        }
      }
    }
  }

  // 3. Swamp Bog Dual-Grid (prio >= 2, over water)
  if (baseLowestPrio < 2 && hasBog && t3Img) {
    drawStackedDual(
      t3Img,
      (c) => c === "B",
      2,
      72,
      (x, y) => ((x + y) % 3 === 0 ? 20 + (tileHash(x, y) % 2) : 18 + (tileHash(x, y) % 2)),
      0
    );
  }

  // 4. UNIVERSAL ANIMATED SHORE FOAM / WINTER ICE RIM (hugs EVERY solid land biome prio >= 3 touching water!)
  if (hasWater && t2Img) {
    for (let gy = 0; gy <= mh; gy++) {
      for (let gx = 0; gx <= mw; gx++) {
        const c0 = cell(gx - 1, gy - 1);
        const c1 = cell(gx, gy - 1);
        const c2 = cell(gx, gy);
        const c3 = cell(gx - 1, gy);
        const touchesWater = WATER_CODES.has(c0) || WATER_CODES.has(c1) || WATER_CODES.has(c2) || WATER_CODES.has(c3);
        if (!touchesWater) continue;
        let lm = 0;
        if ((BIOME_PRIO[c0] ?? 0) >= 3) lm |= 1;
        if ((BIOME_PRIO[c1] ?? 0) >= 3) lm |= 2;
        if ((BIOME_PRIO[c2] ?? 0) >= 3) lm |= 4;
        if ((BIOME_PRIO[c3] ?? 0) >= 3) lm |= 8;
        if (lm > 0 && lm < 15) {
          drawDualTile(t2Img, 32 + lm, gx, gy, fOffX);
        }
      }
    }
  }

  // 5. Stacked Solid Land Dual-Grid Biomes (Mud 3 -> Alluvial Sand 4 -> Savanna 5 -> Grass 6 -> Forest 7 -> Jungle 8)
  if (baseLowestPrio < 3 && t3Img) {
    drawStackedDual(t3Img, (c) => c === "U", 3, 56, (x, y) => 16 + (tileHash(x, y) % 2));
  }
  if (baseLowestPrio < 4 && t1Img) {
    drawStackedDual(t1Img, (c) => c === "A", 4, 56, (x, y) => 16 + (tileHash(x, y) % 2));
  }
  if (t1Img) {
    drawStackedDual(t1Img, (c) => c === "S", 5, 40, (x, y) => {
      const h = tileHash(x, y);
      return 8 + (h % 5 === 0 ? 4 + (h % 4) : h % 4);
    });
    drawStackedDual(t1Img, (c) => c === "G", 6, 24, (x, y) => {
      const h = tileHash(x, y);
      return h % 7 === 0 || h % 7 === 3 ? 4 + (h % 4) : h % 4;
    });
  }
  if (t3Img) {
    drawStackedDual(t3Img, (c) => c === "F", 7, 24, (x, y) => {
      const h = tileHash(x, y);
      return h % 5 === 0 || h % 5 === 2 ? 4 + (h % 4) : h % 4;
    });
    drawStackedDual(t3Img, (c) => c === "J", 8, 40, (x, y) => {
      const h = tileHash(x, y);
      return 8 + (h % 4 === 0 ? 4 + (h % 4) : h % 4);
    });
  }

  // 6. Transparent Overlays: Plowed Farmland (Dual-Grid), Dirt Path, Cobblestone Road (+ 2x2 Plaza Fill!), Boardwalk
  if (t1Img && overGrid) {
    // 6a. Plowed Farmland Dual-Grid alpha overlay (works on Grass, Savanna, Sand, Forest!)
    for (let gy = 0; gy <= mh; gy++) {
      for (let gx = 0; gx <= mw; gx++) {
        let pm = 0;
        if (ov(gx - 1, gy - 1) === "P") pm |= 1;
        if (ov(gx, gy - 1) === "P") pm |= 2;
        if (ov(gx, gy) === "P") pm |= 4;
        if (ov(gx - 1, gy) === "P") pm |= 8;
        if (!pm) continue;
        drawDualTile(t1Img, pm === 15 ? 18 : 72 + pm, gx, gy, 0);
      }
    }

    // 6b. Transparent Dirt Path (D) & Cobble Road (C) overlays + seamless 2x2 plaza fill!
    const isRoadOrWalk = (x, y) => {
      const c = ov(x, y);
      return c === "D" || c === "C" || c === "K";
    };
    const isRoadSame = (x, y, kind) => ov(x, y) === kind;

    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const cur = ov(x, y);
        if (cur === "D" || cur === "C") {
          let rm = 0;
          if (isRoadOrWalk(x, y - 1)) rm |= 1;
          if (isRoadOrWalk(x + 1, y)) rm |= 2;
          if (isRoadOrWalk(x, y + 1)) rm |= 4;
          if (isRoadOrWalk(x - 1, y)) rm |= 8;
          drawTile(t1Img, (cur === "D" ? 88 : 104) + rm, x, y, 0);

          // Fill 2x2 courtyard/plaza inner corners cleanly (eliminates center donut hole!)
          const fillId = (cur === "D" ? 20 : 22) + (tileHash(x, y) % 2);
          const fsx = (fillId % COLS) * TILE;
          const fsy = Math.floor(fillId / COLS) * TILE;
          const stampQuad = (qx, qy) => {
            ctx.drawImage(
              t1Img,
              fsx + qx, fsy + qy, 8, 8,
              dx + (x * TILE + qx) * scale, dy + (y * TILE + qy) * scale, 8 * scale, 8 * scale
            );
          };
          if (isRoadSame(x + 1, y, cur) && isRoadSame(x, y + 1, cur) && isRoadSame(x + 1, y + 1, cur)) stampQuad(8, 8);
          if (isRoadSame(x - 1, y, cur) && isRoadSame(x, y + 1, cur) && isRoadSame(x - 1, y + 1, cur)) stampQuad(0, 8);
          if (isRoadSame(x + 1, y, cur) && isRoadSame(x, y - 1, cur) && isRoadSame(x + 1, y - 1, cur)) stampQuad(8, 0);
          if (isRoadSame(x - 1, y, cur) && isRoadSame(x, y - 1, cur) && isRoadSame(x - 1, y - 1, cur)) stampQuad(0, 0);
        }
      }
    }
  }

  // 6c. Transparent Wooden Boardwalk & Mossy Stepping Stones (K) from til003!
  if (t3Img && overGrid) {
    const isWalk = (x, y) => {
      const c = ov(x, y);
      return c === "K" || c === "D" || c === "C";
    };
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        if (ov(x, y) !== "K") continue;
        const kn = isWalk(x, y - 1);
        const ke = isWalk(x + 1, y);
        const ks = isWalk(x, y + 1);
        const kw = isWalk(x - 1, y);
        const cnt = Number(kn) + Number(ke) + Number(ks) + Number(kw);
        let tid = 95;
        if (cnt >= 3) tid = 90;
        else if (kn && ke) tid = 91;
        else if (ks && ke) tid = 92;
        else if (ks && kw) tid = 93;
        else if (kn && kw) tid = 94;
        else if (kn || ks) tid = 89;
        else if (ke || kw) tid = 88;
        drawTile(t3Img, tid, x, y, 0);
      }
    }
  }

  ctx.restore();
}

function drawUnifiedTileStage(dt, a) {
  const isWater = isWaterTileAsset(a);
  const isForest = isForestTileAsset(a);
  const isSandbox = state.tileViewMode === "sandbox";

  if (state.playing && (isWater || isSandbox)) {
    const dur = 260 / state.speed;
    state.waterAccMs += dt;
    while (state.waterAccMs >= dur) {
      state.waterAccMs -= dur;
      state.waterFrame = (state.waterFrame + 1) % 4;
    }
  }

  const cv = $("heroCanvas");
  const dpr = resizeCanvasToDisplay(cv);
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const img = imgReadyCache.get(getCurrentSheetUrl(a));
  if (!img) return;

  const TILE = 16;
  const COLS = 8;

  if (state.tileViewMode === "atlas") {
    const srcW = isWater ? COLS * TILE : img.width;
    const srcH = img.height;
    const fOffX = isWater ? state.waterFrame * COLS * TILE : 0;
    const fitScale = Math.max(1, Math.floor(Math.min((cv.width - 12) / srcW, (cv.height - 12) / srcH)));
    const scale = Math.min(Math.max(1, Math.min(6, state.zoom)) * dpr, Math.max(dpr, fitScale));
    const dw = srcW * scale;
    const dh = srcH * scale;
    const dx = Math.floor((cv.width - dw) / 2);
    const dy = Math.floor((cv.height - dh) / 2);
    ctx.drawImage(img, fOffX, 0, srcW, srcH, dx, dy, dw, dh);
    if (state.showGrid) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = Math.max(1, dpr);
      const rows = Math.round(srcH / TILE);
      for (let c = 0; c <= COLS; c++) {
        ctx.beginPath(); ctx.moveTo(dx + c * TILE * scale + 0.5, dy); ctx.lineTo(dx + c * TILE * scale + 0.5, dy + dh); ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath(); ctx.moveTo(dx, dy + r * TILE * scale + 0.5); ctx.lineTo(dx + dw, dy + r * TILE * scale + 0.5); ctx.stroke();
      }
    }
    $("frameHud").textContent = isWater
      ? `Atlas nước Dual-Grid 8×8 (64 ô) · sóng ${state.waterFrame + 1}/4 · mùa: ${state.variantKey} @ ${state.zoom}×`
      : `Atlas Dual-Grid ${COLS}×${Math.round(srcH / TILE)} (${COLS * Math.round(srcH / TILE)} ô α) · mùa: ${state.variantKey} @ ${state.zoom}×`;
    return;
  }

  if (state.tileViewMode === "seam") {
    const grp = isWater
      ? (WATER_SEAM_GROUPS[state.waterSeamGroup] || WATER_SEAM_GROUPS.shallow)
      : (isForest
        ? (FOREST_SEAM_GROUPS[state.forestSeamGroup] || FOREST_SEAM_GROUPS.temperate)
        : (TILE_SEAM_GROUPS[state.tileSeamGroup] || TILE_SEAM_GROUPS.grass));
    const n = 6;
    const fOffX = isWater ? state.waterFrame * COLS * TILE : 0;
    const fitScale = Math.max(1, Math.floor(Math.min((cv.width - 12) / (n * TILE), (cv.height - 12) / (n * TILE))));
    const scale = Math.min(Math.max(1, Math.min(6, state.zoom)) * dpr, Math.max(dpr, fitScale));
    const dw = n * TILE * scale;
    const dh = n * TILE * scale;
    const dx = Math.floor((cv.width - dw) / 2);
    const dy = Math.floor((cv.height - dh) / 2);
    for (let ty = 0; ty < n; ty++) {
      for (let tx = 0; tx < n; tx++) {
        const tid = grp.ids[tileHash(tx, ty) % grp.ids.length];
        ctx.drawImage(img, fOffX + (tid % COLS) * TILE, Math.floor(tid / COLS) * TILE, TILE, TILE, dx + tx * TILE * scale, dy + ty * TILE * scale, TILE * scale, TILE * scale);
      }
    }
    if (state.showGrid) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = Math.max(1, dpr);
      for (let i = 0; i <= n; i++) {
        ctx.beginPath(); ctx.moveTo(dx + i * TILE * scale + 0.5, dy); ctx.lineTo(dx + i * TILE * scale + 0.5, dy + dh); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(dx, dy + i * TILE * scale + 0.5); ctx.lineTo(dx + dw, dy + i * TILE * scale + 0.5); ctx.stroke();
      }
    }
    $("frameHud").textContent = `Zero-Seam 6×6 · ${grp.label} · mùa: ${state.variantKey} @ ${state.zoom}×`;
    return;
  }

  // Interactive Multi-Layer Dual-Grid Map (individual til001/002/003 OR unified 16x10 Sandbox!)
  const u1 = getSeasonSheetUrlByCode("til001");
  const u2 = getSeasonSheetUrlByCode("til002");
  const u3 = getSeasonSheetUrlByCode("til003");
  const t1Img = u1 ? imgReadyCache.get(u1) : null;
  const t2Img = u2 ? imgReadyCache.get(u2) : null;
  const t3Img = u3 ? imgReadyCache.get(u3) : null;
  if (u1 && !t1Img) loadImage(u1);
  if (u2 && !t2Img) loadImage(u2);
  if (u3 && !t3Img) loadImage(u3);

  const baseGrid = isSandbox ? state.sandboxGrid : (isWater ? state.waterGrid : (isForest ? state.forestGrid : state.tileGrid));
  const overGrid = isSandbox ? state.sandboxOverGrid : (isWater ? state.waterOverGrid : (isForest ? state.forestOverGrid : state.tileOverGrid));
  const npcs = isSandbox ? SANDBOX_NPCS : (isWater ? WATER_NPCS : (isForest ? FOREST_NPCS : TILE_NPCS));

  const mh = baseGrid.length;
  const mw = baseGrid[0].length;
  const fitScale = Math.max(1, Math.floor(Math.min((cv.width - 12) / (mw * TILE), (cv.height - 12) / (mh * TILE))));
  const scale = Math.min(Math.max(1, Math.min(6, state.zoom)) * dpr, Math.max(dpr, fitScale));
  const dw = mw * TILE * scale;
  const dh = mh * TILE * scale;
  const dx = Math.floor((cv.width - dw) / 2);
  const dy = Math.floor((cv.height - dh) / 2);
  tileHeroRect = { x: dx, y: dy, scale, mw, mh, tile: TILE };

  renderDualWorldMap(ctx, baseGrid, overGrid, dx, dy, scale, t1Img, t2Img, t3Img, state.waterFrame);

  if (state.showGrid) {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
    ctx.lineWidth = Math.max(1, dpr);
    for (let tx = 0; tx <= mw; tx++) {
      ctx.beginPath(); ctx.moveTo(dx + tx * TILE * scale + 0.5, dy); ctx.lineTo(dx + tx * TILE * scale + 0.5, dy + dh); ctx.stroke();
    }
    for (let ty = 0; ty <= mh; ty++) {
      ctx.beginPath(); ctx.moveTo(dx, dy + ty * TILE * scale + 0.5); ctx.lineTo(dx + dw, dy + ty * TILE * scale + 0.5); ctx.stroke();
    }
  }

  if (state.showHumanRef) {
    const human = state.catalog.assets.find((x) => (x.key || `${x.code}_${x.version}`) === "chr001_v1") || state.catalog.assets.find((x) => x.code === "chr001");
    const hImg = human ? imgReadyCache.get(human.masterShadow?.url || human.masterClean?.url) : null;
    if (human && !hImg) loadImage(human.masterShadow?.url || human.masterClean?.url);
    if (human && hImg) {
      const stepSec = state.playing ? (dt / 1000) * state.speed : 0;
      const walkFrame = state.playing ? (4 + (Math.floor(performance.now() / (190 / state.speed)) % 6)) : 0;
      for (const npc of npcs) {
        npc.x += npc.vx * stepSec;
        npc.y += npc.vy * stepSec;
        if (npc.x < 12 || npc.x > mw * TILE - 18) { npc.vx *= -1; npc.dirRow = npc.vx > 0 ? 6 : 2; }
        if (npc.y < 12 || npc.y > mh * TILE - 18) { npc.vy *= -1; npc.dirRow = npc.vy > 0 ? 0 : 4; }
        ctx.drawImage(hImg, walkFrame * 8, npc.dirRow * 8, 8, 8, Math.floor(dx + Math.round(npc.x) * scale), Math.floor(dy + Math.round(npc.y) * scale), 8 * scale, 8 * scale);
      }
    }
  }

  const activeBrush = isSandbox ? state.sandboxBrush : (isWater ? state.waterBrush : (isForest ? state.forestBrush : state.tileBrush));
  const label = isSandbox ? "Sandbox Thế giới 16×10" : (isWater ? "Cửa sông Dual-Grid 14×8" : (isForest ? "Rừng & Đầm lầy Dual-Grid 14×8" : "Đồng bằng Dual-Grid 12×8"));
  $("frameHud").textContent = `${label} (kéo vẽ: ${activeBrush}) · mùa: ${state.variantKey} @ ${state.zoom}×`;
}

let isoHeroMeta = { ox: 0, oy: 0, scale: 1, n: 8 };

function drawIsoV2HeroStage(dt, a) {
  if (state.playing) {
    const dur = 140 / state.speed;
    state.waterAccMs += dt;
    while (state.waterAccMs >= dur) {
      state.waterAccMs -= dur;
      state.waterFrame = (state.waterFrame + 1) % 8;
    }
  }

  const cv = $("heroCanvas");
  const dpr = resizeCanvasToDisplay(cv);
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const img = imgReadyCache.get(getCurrentSheetUrl(a));
  if (!img) return;

  const CW = 64, CH = 48, COLS = 8;
  if (state.isoViewMode === "atlas") {
    const fit = Math.max(0.45, Math.min((cv.width - 16) / img.width, (cv.height - 16) / img.height));
    const scale = Math.min(Math.max(1, state.zoom) * dpr * 0.75, Math.max(dpr * 0.45, fit));
    const dw = Math.floor(img.width * scale);
    const dh = Math.floor(img.height * scale);
    const dx = Math.floor((cv.width - dw) / 2);
    const dy = Math.floor((cv.height - dh) / 2);
    ctx.drawImage(img, 0, 0, img.width, img.height, dx, dy, dw, dh);
    $("frameHud").textContent = `Atlas Isometric 2:1 · 96 ô (64×48) · mùa: ${state.variantKey}`;
    return;
  }

  const N = 8;
  const sceneW = N * 64 + 32;
  const sceneH = N * 32 + 72;
  const fit = Math.min((cv.width - 12) / sceneW, (cv.height - 12) / sceneH);
  const scale = Math.max(0.75 * dpr, Math.min(Math.max(1, state.zoom) * dpr, fit));
  const ox = Math.floor(cv.width / 2 - 32 * scale);
  const oy = Math.floor((cv.height - sceneH * scale) / 2 + 28 * scale);
  isoHeroMeta = { ox, oy, scale, n: N };

  const drawT = (tid, sx, sy) => {
    ctx.drawImage(
      img,
      (tid % COLS) * CW, Math.floor(tid / COLS) * CH, CW, CH,
      Math.floor(sx), Math.floor(sy), Math.ceil(CW * scale), Math.ceil(CH * scale)
    );
  };
  const bAt = (x, y) => (x >= 0 && x < N && y >= 0 && y < N) ? state.isoBaseGrid[y][x] : "W";
  const rAt = (x, y) => (x >= 0 && x < N && y >= 0 && y < N) ? state.isoOverGrid[y][x] : "";

  for (let gy = 0; gy < N; gy++) {
    for (let gx = 0; gx < N; gx++) {
      const sx = ox + (gx - gy) * 32 * scale;
      const sy = oy + (gx + gy) * 16 * scale;
      const b = state.isoBaseGrid[gy][gx];
      const ov = state.isoOverGrid[gy][gx];
      const h = tileHash(gx, gy);
      let tid = 0;
      if (ov === "P") tid = 15;
      else if (ov === "H") tid = 68;
      else if (ov === "E") tid = 69;
      else if (b === "G") tid = (h % 13 === 0) ? 4 + (h % 3) : (h % 4);
      else if (b === "S") tid = (h % 5 === 0) ? 9 : 8;
      else if (b === "A") tid = (h % 6 === 0) ? 11 : 10;
      else if (b === "F") tid = (h % 4 === 0) ? 13 : 12;
      else if (b === "M") tid = 14;
      else if (b === "R") tid = 64 + (h % 2);
      else if (b === "B") tid = 66 + (h % 2);
      else if (b === "Q") tid = 70;
      else if (b === "L") tid = 71;
      else if (b === "W") tid = 16 + state.waterFrame;
      else tid = 24 + state.waterFrame;
      drawT(tid, sx, sy);

      // Viền bờ cát & bọt nước dịu tự động tại mọi cạnh tiếp giáp giữa nước và đất
      if (b === "W" || b === "O") {
        if (!"WO".includes(bAt(gx, gy - 1))) drawT(72, sx, sy);
        if (!"WO".includes(bAt(gx + 1, gy))) drawT(73, sx, sy);
        if (!"WO".includes(bAt(gx, gy + 1))) drawT(74, sx, sy);
        if (!"WO".includes(bAt(gx - 1, gy))) drawT(75, sx, sy);
      }

      if (ov === "D" || ov === "C") {
        let m = 0;
        if ("DCK".includes(rAt(gx, gy - 1)) && rAt(gx, gy - 1)) m |= 1;
        if ("DCK".includes(rAt(gx + 1, gy)) && rAt(gx + 1, gy)) m |= 2;
        if ("DCK".includes(rAt(gx, gy + 1)) && rAt(gx, gy + 1)) m |= 4;
        if ("DCK".includes(rAt(gx - 1, gy)) && rAt(gx - 1, gy)) m |= 8;
        drawT((ov === "D" ? 32 : 48) + m, sx, sy);
      } else if (ov === "K") {
        const horiz = "DCK".includes(rAt(gx - 1, gy)) && rAt(gx - 1, gy);
        drawT(horiz ? 84 : 83, sx, sy);
      }
      const pk = `${gx},${gy}`;
      if (state.isoPropMap[pk] !== undefined) {
        const pid = state.isoPropMap[pk];
        const yOff = (pid === 86 || pid === 87 || pid === 94) ? -24 : ((pid >= 76 && pid <= 79 || pid === 83 || pid === 84) ? 0 : -10);
        drawT(pid, sx, sy + yOff * scale);
      }
    }
  }

  // Nhân vật (Người thường, Long Tộc) & Sinh vật (Thanh Long, Rồng Lửa) trên nền map Isometric 2:1
  if (state.showHumanRef && state.catalog?.assets?.length) {
    const stepSec = state.playing ? (dt / 1000) * state.speed : 0;
    isoV2ClockSec += stepSec;
    const now = performance.now();

    // Cập nhật vị trí tuần tra & quỹ đạo bay 8 hướng trước khi sắp xếp độ sâu
    for (const ac of ISO_V2_ACTORS) {
      if (ac.orbit) {
        const ang = isoV2ClockSec * ac.orbit.speed + ac.orbit.phase;
        ac.gx = ac.orbit.cx + Math.cos(ang) * ac.orbit.rx;
        ac.gy = ac.orbit.cy + Math.sin(ang) * ac.orbit.ry;
        const dvx = -Math.sin(ang) * ac.orbit.rx * ac.orbit.speed;
        const dvy = Math.cos(ang) * ac.orbit.ry * ac.orbit.speed;
        const sdx = (dvx - dvy) * 32;
        const sdy = (dvx + dvy) * 16;
        const dirIdx = ((Math.round(Math.atan2(sdy, sdx) / (Math.PI / 4)) % 8) + 8) % 8;
        ac.dir = ISO_V2_DIR8[dirIdx];
      } else {
        if (ac.vx) {
          ac.gx += ac.vx * stepSec;
          if (ac.gx < ac.minX) { ac.gx = ac.minX; ac.vx = Math.abs(ac.vx); ac.dir = "down_right"; }
          if (ac.gx > ac.maxX) { ac.gx = ac.maxX; ac.vx = -Math.abs(ac.vx); ac.dir = "up_left"; }
        }
        if (ac.vy) {
          ac.gy += ac.vy * stepSec;
          if (ac.gy < ac.minY) { ac.gy = ac.minY; ac.vy = Math.abs(ac.vy); ac.dir = "down_left"; }
          if (ac.gy > ac.maxY) { ac.gy = ac.maxY; ac.vy = -Math.abs(ac.vy); ac.dir = "up_right"; }
        }
      }
    }

    // Sắp xếp: thực thể mặt đất trước theo (gx + gy), sau đó thực thể bay trên không theo (gx + gy)
    const sorted = [...ISO_V2_ACTORS].sort((u, v) => {
      const airDiff = (u.airborne ? 1 : 0) - (v.airborne ? 1 : 0);
      if (airDiff !== 0) return airDiff;
      return (u.gx + u.gy) - (v.gx + v.gy);
    });

    for (const ac of sorted) {
      const asset = state.catalog.assets.find((x) => (x.key || `${x.code}_${x.version}`) === ac.assetKey);
      if (!asset || !asset.layout) continue;
      const u = ac.variant === "default"
        ? (asset.masterClean?.url || asset.masterShadow?.url)
        : (asset.variants?.find((v) => v.key === ac.variant)?.url || asset.masterClean?.url);
      const cImg = u ? imgReadyCache.get(u) : null;
      if (u && !cImg) { loadImage(u); continue; }
      if (!cImg) continue;

      const actObj = asset.layout.actions.find((x) => x.name === ac.act) || asset.layout.actions[0];
      if (!actObj) continue;
      const phaseShift = Math.floor((ac.phaseOff || 0) * actObj.frameCount);
      const durMs = (actObj.durations?.[0] || 110) / state.speed;
      const fIdx = state.playing
        ? ((Math.floor(now / durMs) + phaseShift) % actObj.frameCount)
        : (phaseShift % actObj.frameCount);
      const row = actObj.dirRows?.[ac.dir] ?? actObj.dirRows?.down_left ?? actObj.rowBase ?? 0;

      const cw = asset.layout.cellW || 16;
      const ch = asset.layout.cellH || 16;
      const spScale = (ac.spriteScale || 1) * scale;
      const anchorX = Math.round(cw / 2);
      const anchorY = asset.anchorY || Math.round(ch * 0.85);

      const footX = ox + ((ac.gx - ac.gy) * 32 + 32) * scale;
      const footY = oy + ((ac.gx + ac.gy) * 16 + 16) * scale;
      const liftPx = ac.lift ? (ac.lift + Math.sin(isoV2ClockSec * 2.6 + (ac.phaseOff || 0) * 6.28) * (ac.bobAmp || 3)) * scale : 0;

      // Vẽ bóng đổ SE trực tiếp trên mặt đất/nước bên dưới thực thể
      const shAlpha = ac.airborne ? 0.22 : 0.30;
      ctx.fillStyle = `rgba(18, 16, 10, ${shAlpha})`;
      ctx.beginPath();
      ctx.ellipse(
        footX + 1.5 * scale,
        footY,
        (ac.shadowRx || 8) * scale,
        (ac.shadowRy || 3.5) * scale,
        0, 0, Math.PI * 2
      );
      ctx.fill();

      const dx = Math.floor(footX - anchorX * spScale);
      const dy = Math.floor(footY - anchorY * spScale - liftPx);
      ctx.drawImage(cImg, fIdx * cw, row * ch, cw, ch, dx, dy, Math.ceil(cw * spScale), Math.ceil(ch * spScale));
    }
  }

  $("frameHud").textContent = `Bản đồ chính Isometric 2:1 (kéo vẽ: ${state.isoBrush}) · 4 Người · 3 Long Tộc · 2 Rồng · sóng dịu ${state.waterFrame + 1}/8 · mùa: ${state.variantKey}`;
}

function drawHeroStage(dt) {
  const a = state.activeAsset;
  if (!a || !a.layout) return;
  if (isIso21TileAsset(a)) {
    drawIsoV2HeroStage(dt, a);
    return;
  }
  if (isTileAsset(a)) {
    drawUnifiedTileStage(dt, a);
    return;
  }
  const act = getActiveAction(a);
  if (!act) return;

  if (state.playing) {
    const dur = (act.durations[state.frameIdx % act.frameCount] || 120) / state.speed;
    state.frameAccMs += dt;
    while (state.frameAccMs >= dur) {
      state.frameAccMs -= dur;
      state.frameIdx = (state.frameIdx + 1) % act.frameCount;
    }
  }

  if (state.autoRotate) {
    state.rotateAccMs += dt;
    if (state.rotateAccMs >= 900) {
      state.rotateAccMs = 0;
      const list = isIso4DirAsset(a) ? ISO4_ORDER : DIR_ORDER;
      const idx = list.indexOf(state.direction);
      state.direction = list[(idx + 1) % list.length];
      renderControls();
    }
  }

  const cv = $("heroCanvas");
  const dpr = resizeCanvasToDisplay(cv);
  const ctx = cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, cv.width, cv.height);

  const img = imgReadyCache.get(getCurrentSheetUrl(a));
  if (!img) return;

  const cw = a.layout.cellW;
  const ch = a.layout.cellH;
  const scale = state.zoom * dpr;
  const dw = cw * scale;
  const dh = ch * scale;
  const row = act.dirRows[state.direction] ?? act.rowBase ?? 0;
  const fIdx = state.frameIdx % act.frameCount;
  const sx = fIdx * cw;
  const sy = row * ch;

  const baselineY = Math.floor(cv.height * 0.78);
  const dx = Math.floor((cv.width - dw) / 2);
  const dy = Math.floor(baselineY - a.anchorY * scale);

  // Subtle ground shadow guide line
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(0, baselineY, cv.width, Math.max(1, Math.round(dpr)));

  // Optional 4x6 Human v1 reference standing at exact 1px = 30cm scale (also compares v1 beside v2!)
  const curKey = a.key || `${a.code}_${a.version}`;
  if (state.showHumanRef && curKey !== "chr001_v1") {
    const human =
      state.catalog.assets.find((x) => (x.key || `${x.code}_${x.version}`) === "chr001_v1") ||
      state.catalog.assets.find((x) => x.code === "chr001");
    const hImg = human ? imgReadyCache.get(human.masterShadow?.url || human.masterClean?.url) : null;
    if (human && !hImg) loadImage(human.masterShadow?.url || human.masterClean?.url);
    if (human && hImg && human.layout) {
      const hAct = human.layout.actions[0];
      const hRow = hAct?.dirRows?.[state.direction] ?? 0;
      const hcw = human.layout.cellW;
      const hch = human.layout.cellH;
      const hdw = hcw * scale;
      const hdh = hch * scale;
      const hx = Math.max(12 * dpr, Math.floor(dx - hdw - 8 * scale));
      const hy = Math.floor(baselineY - human.anchorY * scale);
      ctx.drawImage(hImg, 0, hRow * hch, hcw, hch, hx, hy, hdw, hdh);
    }
  }

  ctx.drawImage(img, sx, sy, cw, ch, dx, dy, dw, dh);

  if (state.showGrid) {
    ctx.strokeStyle = "rgba(230, 169, 78, 0.55)";
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);
  }

  $("frameHud").textContent = `${act.name} · ${state.direction} · khung ${fIdx + 1}/${act.frameCount} (${cw}×${ch} @ ${state.zoom}×)`;
}

function drawEightDirGrid() {
  if (state.activeTab !== "eightdir" || !eightDirCanvases.length) return;
  const a = state.activeAsset;
  const img = imgReadyCache.get(getCurrentSheetUrl(a));
  if (!a || !a.layout || !img) return;

  if (isIso21TileAsset(a)) {
    const CW = 64, CH = 48, COLS = 8;
    for (const item of eightDirCanvases) {
      if (!item.isIsoTileGroup) continue;
      const { start, count } = item.grp;
      const startRow = Math.floor(start / COLS);
      const numRows = Math.ceil(count / COLS);
      item.ctx.imageSmoothingEnabled = false;
      item.ctx.clearRect(0, 0, item.canvas.width, item.canvas.height);
      item.ctx.drawImage(img, 0, startRow * CH, COLS * CW, numRows * CH, 0, 0, item.canvas.width, item.canvas.height);
    }
    return;
  }

  if (isWaterTileAsset(a)) {
    const TILE = 16;
    const COLS = 8;
    const fOffX = state.waterFrame * COLS * TILE;
    for (const item of eightDirCanvases) {
      if (!item.isWaterGroup) continue;
      const { start, count } = item.grp;
      const startRow = Math.floor(start / COLS);
      const numRows = Math.ceil(count / COLS);
      item.ctx.imageSmoothingEnabled = false;
      item.ctx.clearRect(0, 0, item.canvas.width, item.canvas.height);
      item.ctx.drawImage(
        img,
        fOffX, startRow * TILE, COLS * TILE, numRows * TILE,
        0, 0, item.canvas.width, item.canvas.height
      );
    }
    return;
  }

  if (isTileAsset(a)) {
    const TILE = a.layout.cellW || 16;
    const COLS = a.layout.cols || 8;
    for (const item of eightDirCanvases) {
      if (!item.isTileGroup) continue;
      const { start, count } = item.grp;
      const startRow = Math.floor(start / COLS);
      const numRows = Math.ceil(count / COLS);
      item.ctx.imageSmoothingEnabled = false;
      item.ctx.clearRect(0, 0, item.canvas.width, item.canvas.height);
      item.ctx.drawImage(
        img,
        0, startRow * TILE, COLS * TILE, numRows * TILE,
        0, 0, item.canvas.width, item.canvas.height
      );
    }
    return;
  }

  const act = getActiveAction(a);
  if (!act) return;

  const cw = a.layout.cellW;
  const ch = a.layout.cellH;
  const fIdx = state.frameIdx % act.frameCount;
  const sx = fIdx * cw;
  const scale = Math.max(1, Math.floor(116 / Math.max(cw, ch)));
  const dw = cw * scale;
  const dh = ch * scale;
  const dx = Math.floor((128 - dw) / 2);
  const dy = Math.floor((128 - dh) / 2);

  for (const item of eightDirCanvases) {
    const row = act.dirRows[item.dir] ?? act.rowBase ?? 0;
    item.ctx.imageSmoothingEnabled = false;
    item.ctx.clearRect(0, 0, 128, 128);
    item.ctx.drawImage(img, sx, row * ch, cw, ch, dx, dy, dw, dh);
  }
}

function drawLayerCompositor() {
  if (state.activeTab !== "layers" || !layerCanvas || !layerCtx) return;
  const a = state.activeAsset;
  const act = getActiveAction(a);
  if (!a || !act || !a.layout) return;

  const dpr = resizeCanvasToDisplay(layerCanvas);
  layerCtx.imageSmoothingEnabled = false;
  layerCtx.clearRect(0, 0, layerCanvas.width, layerCanvas.height);

  const cw = a.layout.cellW;
  const ch = a.layout.cellH;
  const row = act.dirRows[state.direction] ?? act.rowBase ?? 0;
  const fIdx = state.frameIdx % act.frameCount;
  const sx = fIdx * cw;
  const sy = row * ch;
  const scale = Math.max(1, Math.min(state.zoom, Math.floor((layerCanvas.height * 0.8) / (ch * dpr)))) * dpr;
  const dw = cw * scale;
  const dh = ch * scale;
  const dx = Math.floor((layerCanvas.width - dw) / 2);
  const dy = Math.floor((layerCanvas.height - dh) / 2);

  for (const l of a.layers) {
    if (state.layerVisibility[l.name] === false) continue;
    const img = imgReadyCache.get(l.url);
    if (!img) continue;
    layerCtx.drawImage(img, sx, sy, cw, ch, dx, dy, dw, dh);
  }
}

function drawWorldParade(ts) {
  if (state.activeTab !== "parade" || !paradeCanvas || !paradeCtx) return;
  const dpr = resizeCanvasToDisplay(paradeCanvas);
  const ctx = paradeCtx;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, paradeCanvas.width, paradeCanvas.height);

  const scale = state.paradeZoom * dpr;
  const baselineY = Math.floor(paradeCanvas.height * 0.82);

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.fillRect(0, baselineY, paradeCanvas.width, Math.max(1, Math.round(dpr)));

  const assets = state.catalog.assets.filter((x) => x.category !== "tile");
  const gapPx = 12 * scale;
  const widths = assets.map((a) => (a.layout?.cellW || 16) * scale);
  const totalW = widths.reduce((s, w) => s + w, 0) + gapPx * Math.max(0, assets.length - 1);
  let cursorX = Math.floor((paradeCanvas.width - totalW) / 2);

  ctx.font = `${Math.round(11 * dpr)}px var(--font-mono)`;
  ctx.textAlign = "center";

  assets.forEach((a, idx) => {
    const cw = a.layout?.cellW || 16;
    const ch = a.layout?.cellH || 16;
    const dw = widths[idx];
    const dh = ch * scale;
    const img = imgReadyCache.get(a.masterShadow?.url || a.masterClean?.url);
    if (img && a.layout) {
      const act =
        a.layout.actions.find((x) => x.name === state.paradeAction) ||
        a.layout.actions[0];
      if (act) {
        const fIdx = Math.floor(ts / (act.durations[0] || 110)) % act.frameCount;
        const row = act.dirRows[state.paradeDir] ?? act.rowBase ?? 0;
        const dy = Math.floor(baselineY - a.anchorY * scale);
        ctx.drawImage(img, fIdx * cw, row * ch, cw, ch, cursorX, dy, dw, dh);
      }
    }
    ctx.fillStyle = "rgba(238, 240, 236, 0.88)";
    ctx.fillText(`${a.code} ${a.version}`, cursorX + dw / 2, baselineY + 18 * dpr);
    cursorX += dw + gapPx;
  });
}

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
    $("fpsHud").textContent = `${fps} fps`;
    if ($("worldFpsHud")) $("worldFpsHud").textContent = `${fps} fps`;
    fpsFrames = 0;
    fpsLastTs = ts;
  }

  if (worldState.active) {
    drawProceduralWorld(dt);
    return;
  }

  drawHeroStage(dt);
  drawEightDirGrid();
  drawGifGallery(ts);
  drawLayerCompositor();
  drawWorldParade(ts);
}

function bindGlobalEvents() {
  $("searchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderSidebar();
  });

  const paintHeroTile = (ev) => {
    if (!isTileAsset()) return;
    const cv = $("heroCanvas");
    const rect = cv.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) * cv.width) / rect.width;
    const py = ((ev.clientY - rect.top) * cv.height) / rect.height;
    if (isIso21TileAsset()) {
      if (state.isoViewMode !== "map") return;
      const rx = (px - (isoHeroMeta.ox + 32 * isoHeroMeta.scale)) / isoHeroMeta.scale;
      const ry = (py - isoHeroMeta.oy) / isoHeroMeta.scale;
      const gx = Math.floor((rx / 32 + ry / 16) / 2);
      const gy = Math.floor((ry / 16 - rx / 32) / 2);
      if (gx < 0 || gx >= isoHeroMeta.n || gy < 0 || gy >= isoHeroMeta.n) return;
      const pk = `${gx},${gy}`;
      if (state.isoBrush === "X") { state.isoOverGrid[gy][gx] = ""; delete state.isoPropMap[pk]; }
      else if (state.isoBrush === "T") state.isoPropMap[pk] = 87;
      else if (state.isoBrush === "V") state.isoPropMap[pk] = 90;
      else if (state.isoBrush === "I") state.isoPropMap[pk] = 91;
      else if ("PHEDCK".includes(state.isoBrush)) {
        state.isoOverGrid[gy][gx] = state.isoBrush;
        if ("DCK".includes(state.isoBrush)) delete state.isoPropMap[pk];
      } else {
        state.isoBaseGrid[gy][gx] = state.isoBrush;
        if ("WO".includes(state.isoBrush)) { state.isoOverGrid[gy][gx] = ""; delete state.isoPropMap[pk]; }
      }
      return;
    }
    if (state.tileViewMode !== "map" && state.tileViewMode !== "sandbox") return;
    const tx = Math.floor((px - tileHeroRect.x) / (tileHeroRect.tile * tileHeroRect.scale));
    const ty = Math.floor((py - tileHeroRect.y) / (tileHeroRect.tile * tileHeroRect.scale));
    if (tx >= 0 && tx < tileHeroRect.mw && ty >= 0 && ty < tileHeroRect.mh) {
      if (state.tileViewMode === "sandbox") {
        applyDualBrush(state.sandboxGrid, state.sandboxOverGrid, tx, ty, state.sandboxBrush);
      } else if (isWaterTileAsset()) {
        applyDualBrush(state.waterGrid, state.waterOverGrid, tx, ty, state.waterBrush);
      } else if (isForestTileAsset()) {
        applyDualBrush(state.forestGrid, state.forestOverGrid, tx, ty, state.forestBrush);
      } else {
        applyDualBrush(state.tileGrid, state.tileOverGrid, tx, ty, state.tileBrush);
      }
    }
  };
  $("heroCanvas").addEventListener("pointerdown", (ev) => {
    if (!isTileAsset()) return;
    if (!isIso21TileAsset() && state.tileViewMode !== "map" && state.tileViewMode !== "sandbox") return;
    state.tilePainting = true;
    $("heroCanvas").setPointerCapture(ev.pointerId);
    paintHeroTile(ev);
  });
  $("heroCanvas").addEventListener("pointermove", (ev) => {
    if (state.tilePainting) paintHeroTile(ev);
  });
  $("heroCanvas").addEventListener("pointerup", () => { state.tilePainting = false; });
  $("heroCanvas").addEventListener("pointercancel", () => { state.tilePainting = false; });

  document.querySelectorAll("[data-bg]").forEach((btn) => {
    btn.onclick = () => {
      state.backdrop = btn.dataset.bg;
      document.querySelectorAll("[data-bg]").forEach((b) => b.classList.toggle("active", b === btn));
      $("canvasViewport").className = `canvas-viewport bg-${state.backdrop}`;
      if (state.activeTab === "eightdir") renderEightDirTab();
      if (state.activeTab === "gifs") renderGifsTab();
      if (state.activeTab === "layers") renderLayersTab();
      if (state.activeTab === "parade") renderParadeTab();
    };
  });

  $("toggleShadow").onchange = (e) => {
    state.useShadow = e.target.checked;
    loadImage(getCurrentSheetUrl());
  };

  $("toggleHumanRef").onchange = (e) => {
    state.showHumanRef = e.target.checked;
  };

  $("toggleGrid").onchange = (e) => {
    state.showGrid = e.target.checked;
  };

  $("playPauseBtn").onclick = () => {
    state.playing = !state.playing;
    $("playPauseBtn").textContent = state.playing ? "Tạm dừng" : "Phát tiếp";
  };

  $("prevFrameBtn").onclick = () => {
    if (isWaterTileAsset()) {
      state.playing = false;
      $("playPauseBtn").textContent = "Phát tiếp";
      state.waterFrame = (state.waterFrame + 3) % 4;
      return;
    }
    const act = getActiveAction();
    if (!act) return;
    state.playing = false;
    $("playPauseBtn").textContent = "Phát tiếp";
    state.frameIdx = (state.frameIdx - 1 + act.frameCount) % act.frameCount;
  };

  $("nextFrameBtn").onclick = () => {
    if (isWaterTileAsset()) {
      state.playing = false;
      $("playPauseBtn").textContent = "Phát tiếp";
      state.waterFrame = (state.waterFrame + 1) % 4;
      return;
    }
    const act = getActiveAction();
    if (!act) return;
    state.playing = false;
    $("playPauseBtn").textContent = "Phát tiếp";
    state.frameIdx = (state.frameIdx + 1) % act.frameCount;
  };

  $("zoomRange").oninput = (e) => {
    state.zoom = Number(e.target.value);
    $("zoomVal").textContent = `${state.zoom}×`;
  };

  $("speedSelect").onchange = (e) => {
    state.speed = Number(e.target.value);
  };

  $("copyPrefixBtn").onclick = async () => {
    const a = state.activeAsset;
    if (!a) return;
    const pathText = `asset-workspace/assets/${a.masterClean?.rel || a.folder}`;
    try {
      await navigator.clipboard.writeText(pathText);
      showToast(`Đã chép: ${a.prefix}_sheet.png`);
    } catch {
      showToast(pathText);
    }
  };

  $("tabNav").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    state.activeTab = btn.dataset.tab;
    renderActiveTab();
  });

  $("lightboxClose").onclick = closeLightbox;
  $("lightbox").onclick = (e) => {
    if (e.target === $("lightbox") || e.target.classList.contains("lightbox-body")) {
      closeLightbox();
    }
  };

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("lightbox").hidden) {
      closeLightbox();
      return;
    }
    if (document.activeElement?.tagName === "INPUT" || document.activeElement?.tagName === "SELECT") {
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      $("searchInput").focus();
      return;
    }
    if (e.key === " ") {
      e.preventDefault();
      $("playPauseBtn").click();
      return;
    }
    if (e.key === "[") { $("prevFrameBtn").click(); return; }
    if (e.key === "]") { $("nextFrameBtn").click(); return; }

    const num = Number(e.key);
    if (num >= 1 && num <= 9 && state.activeAsset?.layout?.actions?.[num - 1]) {
      state.actionName = state.activeAsset.layout.actions[num - 1].name;
      state.frameIdx = 0;
      renderControls();
      return;
    }

    const dirKeys = {
      ArrowDown: "down", s: "down",
      ArrowUp: "up", w: "up",
      ArrowLeft: "left", a: "left",
      ArrowRight: "right", d: "right",
    };
    if (dirKeys[e.key]) {
      e.preventDefault();
      state.autoRotate = false;
      state.direction = dirKeys[e.key];
      renderControls();
    }
  });
}

async function boot() {
  bindGlobalEvents();
  const res = await fetch("./api/catalog");
  if (!res.ok) {
    $("activeTitle").textContent = "Không tải được danh mục asset (/api/catalog)";
    return;
  }
  state.catalog = await res.json();

  // Warm human v1 reference sheet for instant 1:1 scale comparison
  const human =
    state.catalog.assets.find((a) => (a.key || `${a.code}_${a.version}`) === "chr001_v1") ||
    state.catalog.assets.find((a) => a.code === "chr001");
  if (human?.masterShadow?.url) loadImage(human.masterShadow.url);

  const hashKey = location.hash.replace(/^#/, "");
  if (!hashKey || hashKey === "world") {
    const fallback = state.catalog.assets.find((a) => (a.key || `${a.code}_${a.version}`) === "til001_v2") || state.catalog.assets[0];
    if (fallback) selectAsset(fallback.key || `${fallback.code}_${fallback.version}`, { preserveUrl: true });
    openProceduralWorld({ preserveUrl: true });
  } else {
    const initial =
      state.catalog.assets.find((a) => (a.key || `${a.code}_${a.version}`) === hashKey) ||
      state.catalog.assets.find((a) => a.code === hashKey) ||
      state.catalog.assets.find((a) => (a.key || `${a.code}_${a.version}`) === "til001_v2") ||
      state.catalog.assets[0];

    if (initial) {
      selectAsset(initial.key || `${initial.code}_${initial.version}`, { preserveUrl: true });
    }
  }

  bindWorldControls();

  // Register Service Worker for instant <20ms repeat visits (0 network bytes for cached versioned assets)
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  requestAnimationFrame(tick);
}

// ===========================================================================
// Procedural Living World Demo (#world) — 60fps Offscreen Baked Dual-Grid + Live Entities
// ===========================================================================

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

const WORLD_ZOOMS = [0.5, 0.75, 1, 1.5, 2];

const worldState = {
  active: false,
  seed: 202617,
  population: 0,
  sizeId: "md",
  archetype: "continent",
  season: "default",
  playing: true,
  speed: 1,
  zoomIdx: 2, // 1x native 64x32 isometric pixel-perfect default
  camX: 0,
  camY: 0,
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragMoved: false,
  camStartX: 0,
  camStartY: 0,
  showHumans: true,
  showDragons: true,
  showMinimap: true,
  showGrid: false,
  followId: null,
  waterFrame: 0,
  waterAccMs: 0,
  world: null,
  isoProps: null,
  hoverText: "",
};

function getWorldIsoAtlasUrl(seasonKey) {
  const item = state.catalog?.assets?.find((x) => (x.key || `${x.code}_${x.version}`) === "til001_v2");
  if (!item) return null;
  if (seasonKey !== "default") {
    const v = item.variants.find((x) => x.key === seasonKey);
    if (v?.url) return v.url;
  }
  return item.masterClean?.url || null;
}

function worldGridToIso(gx, gy, w) {
  return {
    ix: w.mh * 32 + 32 + (gx - gy) * 32,
    iy: 48 + (gx + gy) * 16,
  };
}

function worldIsoToGrid(ix, iy, w) {
  const dx = (ix - (w.mh * 32 + 32)) / 32;
  const dy = (iy - 48) / 16;
  return {
    gx: (dx + dy) / 2,
    gy: (dy - dx) / 2,
  };
}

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

function buildWorldIsoProps(w) {
  const props = new Map();
  const isWater = (c) => c === "O" || c === "L" || c === "R" || c === "Q";
  const hasAdjacentTree = (x, y) => {
    for (const [dx, dy] of [[-1, 0], [0, -1]]) {
      const p = props.get(`${x + dx},${y + dy}`);
      if (p === 86 || p === 87 || p === 94) return true;
    }
    return false;
  };
  for (let y = 0; y < w.mh; y++) {
    for (let x = 0; x < w.mw; x++) {
      const b = w.baseGrid[y][x];
      const ov = w.overGrid[y][x];
      if (ov) continue;
      const h = tileHash(x * 7 + w.seed, y * 13 + w.seed);
      const pk = `${x},${y}`;
      if (b === "F" || b === "J") {
        // Lush, breathing staggered groves of stately Oaks & Alpine Pines (never cluttered soup!)
        if (!hasAdjacentTree(x, y) && h % 2 === 0) {
          props.set(pk, (h % 6 === 0) ? 86 : 87);
        } else if (h % 17 === 1) {
          props.set(pk, 82);
        }
      } else if (b === "G") {
        // Tidy village props ONLY beside stone cobble hubs (C), leaving open meadows serene & breathable!
        let nearCobble = false;
        for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < w.mw && ny >= 0 && ny < w.mh && w.overGrid[ny][nx] === "C") {
            nearCobble = true; break;
          }
        }
        if (nearCobble && h % 13 === 0) {
          const vPool = [90, 91, 95, 94];
          props.set(pk, vPool[(h >> 3) % vPool.length]);
        } else if (h % 47 === 0 && !hasAdjacentTree(x, y)) {
          props.set(pk, (h % 94 === 0) ? 94 : 80);
        }
      } else if (b === "S") {
        // Keep sunlit savanna wide and calm (only very sparse subtle mossy boulder / ore)
        if (h % 53 === 0) props.set(pk, (h % 106 === 0) ? 93 : 81);
      } else if (b === "L" || b === "R") {
        if (h % 29 === 0) props.set(pk, 76);
        else if (h % 31 === 1) {
          let touchesLand = false;
          for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && nx < w.mw && ny >= 0 && ny < w.mh && !isWater(w.baseGrid[ny][nx])) touchesLand = true;
          }
          if (touchesLand) props.set(pk, 77);
        }
      } else if (b === "B" && h % 9 === 0) {
        props.set(pk, 77);
      }
    }
  }
  return props;
}

function getEntitySheetUrl(asset, variantKey, preferShadow = false) {
  if (!asset) return null;
  if (variantKey && variantKey !== "default") {
    const v = asset.variants.find((x) => x.key === variantKey);
    if (v?.url) return v.url;
  }
  if (preferShadow && asset.masterShadow?.url) return asset.masterShadow.url;
  return asset.masterClean?.url || null;
}

function preloadWorldAssets() {
  const isoUrl = getWorldIsoAtlasUrl(worldState.season);
  if (isoUrl) loadImage(isoUrl);
  for (const key of ["chr001_v1", "chr002_v1", "crt003_v1", "crt004_v1"]) {
    const a = state.catalog?.assets?.find((x) => (x.key || `${x.code}_${x.version}`) === key);
    if (!a) continue;
    if (a.masterClean?.url) loadImage(a.masterClean.url);
    if (a.masterShadow?.url) loadImage(a.masterShadow.url);
    for (const v of a.variants || []) {
      if (v.url) loadImage(v.url);
    }
  }
}

const WORLD_TIME_PRESETS = [
  { id: "dawn",  label: "Bình minh", t: 0.27, auto: false },
  { id: "day",   label: "Ban ngày",  t: 0.36, auto: false },
  { id: "dusk",  label: "Hoàng hôn", t: 0.72, auto: false },
  { id: "night", label: "Đêm trăng", t: 0.92, auto: false },
  { id: "auto",  label: "4p/ngày",   t: null, auto: true  },
];

const WORLD_PIXEL_PRESETS = [
  { px: 0, label: "Tự động" },
  { px: 1, label: "1× Chi tiết" },
  { px: 2, label: "2× Toàn cảnh" },
  { px: 3, label: "3× Sa bàn" },
  { px: 4, label: "4× Đậm chất" },
];

const WORLD_ENTITY_MODES = [
  { id: "3d", label: "3D-Pixelized (Mới)" },
  { id: "2d", label: "2D Sprite gốc" },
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

function rebuildProceduralWorld(newSeed = worldState.seed) {
  const sz = WORLD_SIZES.find((s) => s.id === worldState.sizeId) || WORLD_SIZES[1];
  worldState.seed = (Math.abs(Math.floor(Number(newSeed) || 202617)) % 999999) || 1337;
  worldState.world = generateProceduralWorld(worldState.seed, sz.mw, sz.mh, worldState.archetype);
  smoothWorldGridForIso(worldState.world);
  worldState.isoProps = buildWorldIsoProps(worldState.world);
  worldState.followId = null;
  const eng = ensureWorld3DEngine();
  if (eng) {
    eng.setSeason(worldState.season);
    eng.buildWorld(worldState.world);
    populateDemo(worldState.world, worldState.population);
  }
  centerWorldCamera();
  preloadWorldAssets();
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

function openProceduralWorld({ preserveUrl = false } = {}) {
  worldState.active = true;
  document.body.classList.add("world-mode");
  document.querySelector(".workspace")?.classList.add("world-active");
  $("worldView").hidden = false;
  if ($("worldModeBtn")) {
    $("worldModeBtn").textContent = "← Quay lại Kho Asset";
    $("worldModeBtn").classList.remove("btn-primary");
  }
  if (!preserveUrl) history.replaceState(null, "", "#world");
  ensureWorld3DEngine();
  if (!worldState.world) rebuildProceduralWorld(worldState.seed);
  else {
    world3d?.resize();
    preloadWorldAssets();
    renderWorldSidebar();
  }
}

function closeProceduralWorld() {
  worldState.active = false;
  document.body.classList.remove("world-mode");
  document.querySelector(".workspace")?.classList.remove("world-active");
  $("worldView").hidden = true;
  if ($("worldModeBtn")) {
    $("worldModeBtn").textContent = "Thế giới 3D-Pixel";
    $("worldModeBtn").classList.add("btn-primary");
  }
  const a = state.activeAsset;
  if (a) history.replaceState(null, "", `#${a.key || `${a.code}_${a.version}`}`);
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
      preloadWorldAssets();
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
    for (const pp of WORLD_PIXEL_PRESETS) {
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
    catalogAssets: state.catalog?.assets,
    imgReadyCache,
    loadImage,
    getEntitySheetUrl,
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
  $("worldModeBtn")?.addEventListener("click", () => {
    if (worldState.active) closeProceduralWorld();
    else openProceduralWorld();
  });
  $("worldBackBtn")?.addEventListener("click", closeProceduralWorld);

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

boot();
