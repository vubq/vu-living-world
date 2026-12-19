import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const DEFAULT_ASSETS_DIR = path.resolve(__dirname, "..", "assets", "source");
export const PUBLIC_DIR = path.resolve(__dirname, "public");

const DIRECTIONS = [
  "down",
  "down_left",
  "left",
  "up_left",
  "up",
  "up_right",
  "right",
  "down_right",
];

// Match longer compound suffixes (down_left, up_right...) before shorter ones (left, right, up, down, sw, se, nw, ne)
const DIRECTIONS_MATCH_ORDER = [...DIRECTIONS, "sw", "se", "nw", "ne"].sort((a, b) => b.length - a.length);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".tres": "text/plain; charset=utf-8",
  ".aseprite": "application/octet-stream",
};

const COMPRESSIBLE_EXTS = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".json",
  ".md",
  ".txt",
  ".svg",
  ".tres",
]);

const ALLOWED_ASSET_EXTS = new Set([
  ".png",
  ".gif",
  ".jpg",
  ".jpeg",
  ".webp",
  ".json",
  ".html",
  ".js",
  ".md",
  ".txt",
  ".tres",
  ".aseprite",
  ".svg",
]);

const DISPLAY_NAMES = {
  til001_v2: { vi: "Bản đồ chính Isometric 2:1 (96 ô · 4 mùa)", groupVi: "Địa hình", anchorY: 32 },
  chr001: { vi: "Người thường (Nam)", groupVi: "Nhân vật", anchorY: 7 },
  chr002: { vi: "Long Tộc (Dragonkin)", groupVi: "Nhân vật", anchorY: 13 },
  crt003: { vi: "Rồng Phương Đông (Thanh Long)", groupVi: "Sinh vật", anchorY: 54 },
  crt004: { vi: "Rồng Lửa Phương Tây", groupVi: "Sinh vật", anchorY: 66 },
  til001: { vi: "Địa hình Đồng bằng & Thảo nguyên", groupVi: "Địa hình", anchorY: 16 },
  til002: { vi: "Nước Sông, Hồ & Biển động", groupVi: "Địa hình", anchorY: 16 },
  til003: { vi: "Nền Rừng & Đầm lầy", groupVi: "Địa hình", anchorY: 16 },
};

const VARIANT_LABELS = {
  blue_shirt: "Áo xanh dương",
  cyan_dark: "Áo lam đậm",
  silver_hair: "Tóc bạc",
  farmer: "Nông dân (Mũ rơm)",
  guard: "Vệ binh (Giáp sắt)",
  mage: "Pháp sư (Áo choàng)",
  emerald_forest: "Rừng Ngọc Lục Bảo",
  glacier_frost: "Băng Hà Tuyết Bạch",
  obsidian_gold: "Hắc Diện Kim Quang",
  obsidian_volcanic: "Đen Núi Lửa (Obsidian)",
  imperial_gold: "Vàng Hoàng Kim",
  crimson_cloud: "Xích Long Hỏa Vân",
  spring: "Mùa Xuân",
  autumn: "Mùa Thu",
  winter: "Mùa Đông",
  diorama_4seasons: "Diorama 4 mùa",
  diorama_iso_slice: "Vertical Slice 2:1 (Cư dân + Địa hình)",
  paperdoll_matrix: "Bốn hướng và lớp cơ thể (20 ô)",
  seam_check_6x6: "Kiểm tra nối lưới 6×6",
  showcase_board: "Bảng tổng quan",
};

function prettifySlug(slug) {
  if (VARIANT_LABELS[slug]) return VARIANT_LABELS[slug];
  return slug
    .split("_")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function makeEtag(buf) {
  return `"${crypto.createHash("sha1").update(buf).digest("base64url").slice(0, 16)}"`;
}

function versionTag(stat) {
  return `${Math.floor(stat.mtimeMs).toString(36)}-${stat.size.toString(36)}`;
}

function safeResolve(rootDir, relPath) {
  const cleaned = String(relPath || "").replace(/\\/g, "/").replace(/^\/+/, "");
  if (!cleaned || cleaned.includes("\0")) return null;
  const parts = cleaned.split("/");
  if (parts.some((p) => p === "" || p === "." || p === ".." || p.startsWith("."))) {
    return null;
  }
  const abs = path.resolve(rootDir, cleaned);
  if (abs !== rootDir && !abs.startsWith(rootDir + path.sep)) return null;
  return abs;
}

class MemoryBufferCache {
  constructor(maxBytes = 64 * 1024 * 1024) {
    this.maxBytes = maxBytes;
    this.totalBytes = 0;
    this.map = new Map();
  }

  get(key, mtimeMs, size) {
    const hit = this.map.get(key);
    if (!hit) return null;
    if (hit.mtimeMs !== mtimeMs || hit.size !== size) {
      this.delete(key);
      return null;
    }
    // Refresh LRU order
    this.map.delete(key);
    this.map.set(key, hit);
    return hit;
  }

  set(key, entry) {
    if (this.map.has(key)) this.delete(key);
    const weight =
      entry.raw.length +
      (entry.br ? entry.br.length : 0) +
      (entry.gzip ? entry.gzip.length : 0);
    if (weight > this.maxBytes / 2) return entry;
    while (this.totalBytes + weight > this.maxBytes && this.map.size > 0) {
      const oldestKey = this.map.keys().next().value;
      this.delete(oldestKey);
    }
    entry.weight = weight;
    this.map.set(key, entry);
    this.totalBytes += weight;
    return entry;
  }

  delete(key) {
    const old = this.map.get(key);
    if (!old) return;
    this.totalBytes -= old.weight || 0;
    this.map.delete(key);
  }
}

function parseSheetLayout(sheetJsonPath) {
  const raw = JSON.parse(fs.readFileSync(sheetJsonPath, "utf8"));
  const frames = Array.isArray(raw.frames) ? raw.frames : [];
  const meta = raw.meta || {};
  const size = meta.size || { w: 0, h: 0 };
  const cellW = frames[0]?.frame?.w || 0;
  const cellH = frames[0]?.frame?.h || 0;
  const cols = cellW ? Math.round(size.w / cellW) : 0;
  const rows = cellH ? Math.round(size.h / cellH) : 0;

  const actionsMap = new Map();
  const tags = Array.isArray(meta.frameTags) ? meta.frameTags : [];

  for (const tag of tags) {
    const tagName = String(tag.name || "");
    let matchedDir = null;
    let actionName = tagName;
    for (const d of DIRECTIONS_MATCH_ORDER) {
      if (tagName.endsWith("_" + d)) {
        matchedDir = d;
        actionName = tagName.slice(0, -(d.length + 1));
        break;
      }
    }
    const from = Number(tag.from) || 0;
    const to = Number(tag.to) || from;
    const count = Math.max(1, to - from + 1);
    const firstFrame = frames[from];
    const row = firstFrame && cellH ? Math.round(firstFrame.frame.y / cellH) : 0;
    const durations = [];
    for (let i = from; i <= to; i++) {
      durations.push(Number(frames[i]?.duration) || 120);
    }
    if (!actionsMap.has(actionName)) {
      actionsMap.set(actionName, {
        name: actionName,
        frameCount: count,
        durations,
        dirRows: {},
        rowBase: row,
      });
    }
    const act = actionsMap.get(actionName);
    if (matchedDir) {
      act.dirRows[matchedDir] = row;
      if (matchedDir === "down") act.rowBase = row;
    } else {
      act.dirRows.down = row;
      act.rowBase = row;
    }
  }

  const actions = Array.from(actionsMap.values());
  return {
    sheetW: size.w,
    sheetH: size.h,
    cellW,
    cellH,
    cols,
    rows,
    frameCount: frames.length,
    actions,
  };
}

function buildCatalog(assetsDir) {
  const manifestPath = path.join(assetsDir, "asset-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const assets = [];

  for (const item of manifest.assets || []) {
    const folderRel = item.folder;
    const folderAbs = safeResolve(assetsDir, folderRel);
    if (!folderAbs || !fs.existsSync(folderAbs)) continue;

    const files = item.files || {};
    const prefix = item.prefix || `${item.code}_${item.slug}`;
    const assetKey = `${item.code}_${item.version || "v1"}`;
    const display = DISPLAY_NAMES[assetKey] || DISPLAY_NAMES[item.code] || {};

    const fileUrl = (rel) => {
      if (!rel) return null;
      const abs = safeResolve(assetsDir, rel);
      if (!abs || !fs.existsSync(abs)) return null;
      const st = fs.statSync(abs);
      return {
        rel,
        url: `./files/${rel}?v=${versionTag(st)}`,
        bytes: st.size,
      };
    };

    const masterClean = fileUrl(files.master_sheet_clean);
    const masterShadow = fileUrl(files.master_sheet_shadow);
    const masterJsonAbs = safeResolve(assetsDir, files.master_json);
    const layout = masterJsonAbs && fs.existsSync(masterJsonAbs)
      ? parseSheetLayout(masterJsonAbs)
      : null;

    // Variants
    const variants = [
      {
        key: "default",
        label: "Mặc định",
        url: masterClean?.url || null,
        bytes: masterClean?.bytes || 0,
        file: path.basename(files.master_sheet_clean || ""),
      },
    ];
    const varDirAbs = path.join(folderAbs, "variants");
    if (fs.existsSync(varDirAbs) && fs.statSync(varDirAbs).isDirectory()) {
      for (const name of fs.readdirSync(varDirAbs).sort()) {
        if (!name.endsWith("_sheet.png")) continue;
        const rel = `${folderRel}/variants/${name}`;
        const info = fileUrl(rel);
        const varSlug = name
          .replace(`${prefix}_var_`, "")
          .replace(/_sheet\.png$/, "");
        variants.push({
          key: varSlug,
          label: prettifySlug(varSlug),
          url: info.url,
          bytes: info.bytes,
          file: name,
        });
      }
    }

    // Layers
    const layers = [];
    const layersManifestAbs = safeResolve(assetsDir, files.layers_manifest);
    if (layersManifestAbs && fs.existsSync(layersManifestAbs)) {
      const lm = JSON.parse(fs.readFileSync(layersManifestAbs, "utf8"));
      for (const layer of lm.layers || []) {
        const sheet = layer.sheet || (layer.file ? String(layer.file).replace(/^layers\//, "") : null);
        if (!sheet) continue;
        const rel = `${folderRel}/layers/${sheet}`;
        const info = fileUrl(rel);
        if (info) {
          layers.push({
            name: layer.name,
            file: sheet,
            url: info.url,
            bytes: info.bytes,
            visible: layer.visible !== false,
          });
        }
      }
    }

    // Previews
    const previews = [];
    const prevDirAbs = path.join(folderAbs, "previews");
    if (fs.existsSync(prevDirAbs) && fs.statSync(prevDirAbs).isDirectory()) {
      const priority = [
        "showcase_board_8dir.png",
        "showcase_board.png",
        "movement_review_board.png",
        "parts_preview_4x.png",
        "contact_sheet_8dir.png",
      ];
      const names = fs
        .readdirSync(prevDirAbs)
        .filter((n) => n.endsWith(".png"))
        .sort((a, b) => {
          const ia = priority.indexOf(a);
          const ib = priority.indexOf(b);
          if (ia !== -1 && ib !== -1) return ia - ib;
          if (ia !== -1) return -1;
          if (ib !== -1) return 1;
          return a.localeCompare(b);
        });
      for (const n of names) {
        const info = fileUrl(`${folderRel}/previews/${n}`);
        if (info) {
          previews.push({
            name: n,
            label: prettifySlug(n.replace(/\.png$/, "")),
            url: info.url,
            bytes: info.bytes,
          });
        }
      }
    }

    // GIFs grouped by action
    const gifs = [];
    const gifDirAbs = path.join(folderAbs, "gifs");
    if (fs.existsSync(gifDirAbs) && fs.statSync(gifDirAbs).isDirectory()) {
      for (const n of fs.readdirSync(gifDirAbs).sort()) {
        if (!n.endsWith(".gif")) continue;
        const info = fileUrl(`${folderRel}/gifs/${n}`);
        if (!info) continue;
        const stem = n.replace(`${prefix}_`, "").replace(/\.gif$/, "");
        let action = "showcase";
        let direction = "8dir";
        if (!stem.includes("showcase")) {
          for (const d of DIRECTIONS_MATCH_ORDER) {
            if (stem.endsWith("_" + d)) {
              direction = d;
              action = stem.slice(0, -(d.length + 1));
              break;
            }
          }
        }
        gifs.push({
          name: n,
          action,
          direction,
          url: info.url,
          bytes: info.bytes,
        });
      }
    }

    // Extra runtime/authoring file inventory
    const downloads = [];
    const roleMeta = [
      ["master_sheet_clean", "Spritesheet tổng hợp (Runtime chính)", "runtime"],
      ["master_json", "Metadata khung hình (JSON)", "runtime"],
      ["master_sheet_shadow", "Spritesheet có bóng đổ SE", "optional"],
      ["walk_8dir_clean", "Bản cắt Walk 8 hướng", "optional"],
      ["fly_8dir_clean", "Bản cắt Fly 8 hướng", "optional"],
      ["turnaround_8dir_1x", "Turnaround 8 hướng 1×", "reference"],
      ["turnaround_8dir_4x6", "Turnaround 8 hướng 4×6", "reference"],
      ["turnaround_8dir_5x7", "Turnaround 8 hướng 5×7", "reference"],
      ["aseprite", "Tệp nguồn Aseprite", "authoring"],
      ["godot4_spriteframes", "Godot 4 SpriteFrames (.tres)", "engine"],
      ["godot4_tileset", "Godot 4 TileSet (.tres)", "engine"],
    ];
    for (const [k, label, tier] of roleMeta) {
      if (!files[k]) continue;
      const info = fileUrl(files[k]);
      if (info) {
        downloads.push({
          key: k,
          label,
          tier,
          file: path.basename(files[k]),
          url: info.url,
          bytes: info.bytes,
        });
      }
    }

    // Pick default showcase preview thumbnail
    const thumbPreview = previews[0]?.url || masterClean?.url || null;

    assets.push({
      key: assetKey,
      code: item.code,
      slug: item.slug,
      version: item.version,
      folder: folderRel,
      prefix,
      id: item.id,
      category: item.category,
      groupVi:
        display.groupVi ||
        (item.category === "character"
          ? "Nhân vật"
          : item.category === "creature"
            ? "Sinh vật"
            : prettifySlug(item.category || "Khác")),
      title: display.vi || prettifySlug(item.slug),
      description: item.description,
      nativeSize: item.native_size,
      cellSize: item.cell_size,
      directionsCount: item.directions || 8,
      frameCount: item.frame_count || layout?.frameCount || 0,
      paletteColors: item.palette_colors || 0,
      anchorY: display.anchorY || (layout ? Math.round(layout.cellH * 0.85) : 0),
      qa: item.qa || {},
      masterClean,
      masterShadow,
      thumbPreview,
      layout,
      variants,
      layers,
      previews,
      gifs,
      downloads,
      testerUrl: files.playable_tester ? `./files/${files.playable_tester}` : null,
      usageDocRel: files.usage_doc || null,
      artBriefRel: files.art_brief || null,
    });
  }

  return {
    project: manifest.project || "VuLivingWorld",
    styleAnchor: manifest.style_anchor || "micro-pixel-borderless-30cm",
    namingSpec: manifest.naming_spec || "docs/06_ASSET_NAMING_AND_DOCS_SPEC.md",
    directions: DIRECTIONS,
    generatedAt: new Date().toISOString(),
    assets,
  };
}

export function createDemoServer({
  assetsDir = DEFAULT_ASSETS_DIR,
  publicDir = PUBLIC_DIR,
  basePath = "",
} = {}) {
  const normalizedBase = basePath
    ? "/" + basePath.replace(/^\/+|\/+$/g, "")
    : "";
  const cache = new MemoryBufferCache(64 * 1024 * 1024);
  const startedAt = Date.now();
  let catalogCache = { mtimeKey: "", entry: null };

  function getCatalogEntry() {
    const manifestPath = path.join(assetsDir, "asset-manifest.json");
    const st = fs.statSync(manifestPath);
    const mtimeKey = `${st.mtimeMs}:${st.size}`;
    if (catalogCache.mtimeKey === mtimeKey && catalogCache.entry) {
      return catalogCache.entry;
    }
    const data = buildCatalog(assetsDir);
    const raw = Buffer.from(JSON.stringify(data), "utf8");
    const entry = {
      raw,
      br: zlib.brotliCompressSync(raw, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
      }),
      gzip: zlib.gzipSync(raw, { level: 6 }),
      etag: makeEtag(raw),
      contentType: "application/json; charset=utf-8",
      assetsCount: data.assets.length,
    };
    catalogCache = { mtimeKey, entry };
    return entry;
  }

  function loadCachedFile(absPath) {
    const st = fs.statSync(absPath);
    if (!st.isFile()) return null;
    const hit = cache.get(absPath, st.mtimeMs, st.size);
    if (hit) return hit;

    const ext = path.extname(absPath).toLowerCase();
    const raw = fs.readFileSync(absPath);
    const compressible = COMPRESSIBLE_EXTS.has(ext) && raw.length >= 256;
    const entry = {
      mtimeMs: st.mtimeMs,
      size: st.size,
      raw,
      br: compressible
        ? zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
          })
        : null,
      gzip: compressible ? zlib.gzipSync(raw, { level: 6 }) : null,
      etag: makeEtag(raw),
      contentType: MIME_TYPES[ext] || "application/octet-stream",
    };
    return cache.set(absPath, entry);
  }

  function sendEntry(req, res, entry, cacheControl) {
    const headers = {
      "Content-Type": entry.contentType,
      ETag: entry.etag,
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
      Vary: "Accept-Encoding",
    };

    if (req.headers["if-none-match"] === entry.etag) {
      res.writeHead(304, headers);
      res.end();
      return;
    }

    const ae = String(req.headers["accept-encoding"] || "");
    let payload = entry.raw;
    if (entry.br && ae.includes("br")) {
      payload = entry.br;
      headers["Content-Encoding"] = "br";
    } else if (entry.gzip && ae.includes("gzip")) {
      payload = entry.gzip;
      headers["Content-Encoding"] = "gzip";
    }

    headers["Content-Length"] = String(payload.length);
    res.writeHead(200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    res.end(payload);
  }

  // Pre-warm catalog + public static assets + master sheets in RAM for instant first paint
  function prewarm() {
    try {
      const catEntry = getCatalogEntry();
      const cat = JSON.parse(catEntry.raw.toString("utf8"));
      for (const name of ["index.html", "styles.css", "app.js"]) {
        const p = path.join(publicDir, name);
        if (fs.existsSync(p)) loadCachedFile(p);
      }
      for (const a of cat.assets) {
        if (a.masterClean?.rel) {
          const p = safeResolve(assetsDir, a.masterClean.rel);
          if (p && fs.existsSync(p)) loadCachedFile(p);
        }
        if (a.previews?.[0]?.url) {
          const rel = a.previews[0].url.replace(/^\.\/files\//, "").split("?")[0];
          const p = safeResolve(assetsDir, rel);
          if (p && fs.existsSync(p)) loadCachedFile(p);
        }
      }
    } catch {
      // Ignore prewarm errors; requests will still serve on demand
    }
  }
  prewarm();

  const server = http.createServer((req, res) => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Method Not Allowed");
        return;
      }

      const parsed = new URL(req.url || "/", "http://127.0.0.1");
      let pathname = decodeURIComponent(parsed.pathname);

      // Strip configured basePath or built-in /assets subpath cleanly
      const activeBases = normalizedBase ? [normalizedBase, "/assets"] : ["/assets"];
      for (const bp of activeBases) {
        if (pathname === bp) {
          res.writeHead(301, { Location: `${bp}/` });
          res.end();
          return;
        }
        if (pathname.startsWith(bp + "/")) {
          pathname = pathname.slice(bp.length);
          break;
        }
      }

      // Health endpoint
      if (pathname === "/api/health") {
        const catEntry = getCatalogEntry();
        const body = Buffer.from(
          JSON.stringify({
            ok: true,
            assetsCount: catEntry.assetsCount,
            cacheEntries: cache.map.size,
            cacheMB: Number((cache.totalBytes / 1024 / 1024).toFixed(2)),
            uptimeSec: Math.round((Date.now() - startedAt) / 1000),
          }),
          "utf8",
        );
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "Content-Length": String(body.length),
        });
        res.end(req.method === "HEAD" ? undefined : body);
        return;
      }

      // Catalog API
      if (pathname === "/api/catalog") {
        const entry = getCatalogEntry();
        sendEntry(req, res, entry, "no-cache");
        return;
      }

      // Safe Markdown document API (USAGE.md / art_brief.md)
      if (pathname === "/api/doc") {
        const rel = parsed.searchParams.get("path") || "";
        if (!rel.endsWith(".md")) {
          res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Only .md files are allowed");
          return;
        }
        const abs = safeResolve(assetsDir, rel);
        if (!abs || !fs.existsSync(abs)) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Document not found");
          return;
        }
        const entry = loadCachedFile(abs);
        sendEntry(req, res, entry, "no-cache");
        return;
      }

      // Asset static files (/files/...)
      if (pathname.startsWith("/files/")) {
        const rel = pathname.slice("/files/".length);
        const abs = safeResolve(assetsDir, rel);
        if (!abs) {
          res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Forbidden");
          return;
        }
        const ext = path.extname(abs).toLowerCase();
        if (!ALLOWED_ASSET_EXTS.has(ext) || !fs.existsSync(abs)) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not Found");
          return;
        }
        const entry = loadCachedFile(abs);
        if (!entry) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not Found");
          return;
        }
        const hasVersion = parsed.searchParams.has("v");
        const cc = hasVersion
          ? "public, max-age=31536000, immutable"
          : ext === ".html"
            ? "no-cache"
            : "public, max-age=3600, stale-while-revalidate=86400";
        sendEntry(req, res, entry, cc);
        return;
      }

      // Public app files (/, /styles.css, /app.js)
      const pubRel = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
      const pubAbs = safeResolve(publicDir, pubRel);
      if (!pubAbs || !fs.existsSync(pubAbs)) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }
      const entry = loadCachedFile(pubAbs);
      if (!entry) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }
      const cc =
        pubRel === "index.html"
          ? "no-cache"
          : parsed.searchParams.has("v")
            ? "public, max-age=31536000, immutable"
            : "public, max-age=300";
      sendEntry(req, res, entry, cc);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(`Internal Server Error: ${err?.message || "unknown"}`);
    }
  });

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const host = process.env.HOST || "127.0.0.1";
  const port = Number(process.env.PORT || 8794);
  const basePath = process.env.BASE_PATH || "";
  const assetsDir = process.env.ASSETS_DIR
    ? path.resolve(process.env.ASSETS_DIR)
    : DEFAULT_ASSETS_DIR;

  const server = createDemoServer({ assetsDir, basePath });
  server.listen(port, host, () => {
    console.log(
      `[vlw-asset-demo] listening on http://${host}:${port}${basePath || "/"} (assets: ${assetsDir})`,
    );
  });
}
