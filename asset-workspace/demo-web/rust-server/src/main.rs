use axum::{
    body::Body,
    extract::State,
    http::{header, HeaderMap, HeaderValue, Method, Request, StatusCode, Uri},
    response::{IntoResponse, Response},
    routing::any,
    Router,
};
use bytes::Bytes;
use dashmap::DashMap;
use flate2::{write::GzEncoder, Compression};
use serde_json::{json, Map, Value};
use sha1::{Digest, Sha1};
use std::{
    collections::BTreeMap,
    fs,
    io::Write,
    net::SocketAddr,
    path::{Component, Path, PathBuf},
    sync::{Arc, Mutex, RwLock},
    time::{Instant, SystemTime, UNIX_EPOCH},
};

const DIRECTIONS: &[&str] = &[
    "down",
    "down_left",
    "left",
    "up_left",
    "up",
    "up_right",
    "right",
    "down_right",
];

const DIRECTIONS_MATCH_ORDER: &[&str] = &[
    "down_right",
    "down_left",
    "up_right",
    "up_left",
    "right",
    "down",
    "left",
    "up",
    "sw",
    "se",
    "nw",
    "ne",
];

#[derive(Clone)]
struct CachedPayload {
    mtime_ms: u64,
    size: u64,
    raw: Bytes,
    br: Option<Bytes>,
    gzip: Option<Bytes>,
    etag: String,
    content_type: &'static str,
}

impl CachedPayload {
    fn weight(&self) -> usize {
        self.raw.len()
            + self.br.as_ref().map_or(0, |b| b.len())
            + self.gzip.as_ref().map_or(0, |b| b.len())
    }
}

#[derive(Clone)]
struct CatalogCache {
    mtime_key: String,
    payload: CachedPayload,
    assets_count: usize,
    thumb_sources: BTreeMap<String, ThumbSpec>,
}

#[derive(Clone)]
struct ThumbSpec {
    sheet_abs: PathBuf,
    version_tag: String,
    cell_w: u32,
    cell_h: u32,
    row: u32,
}

struct AppState {
    assets_dir: PathBuf,
    public_dir: PathBuf,
    disk_cache_dir: PathBuf,
    normalized_base: String,
    started_at: Instant,
    file_cache: DashMap<String, CachedPayload>,
    webp_cache: DashMap<String, CachedPayload>,
    thumb_cache: DashMap<String, CachedPayload>,
    catalog_cache: RwLock<Option<CatalogCache>>,
    encode_lock: Mutex<()>,
}

fn mime_for_ext(ext: &str) -> &'static str {
    match ext {
        "html" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "application/javascript; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "md" => "text/markdown; charset=utf-8",
        "txt" | "tres" => "text/plain; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "gif" => "image/gif",
        "jpg" | "jpeg" => "image/jpeg",
        "webp" => "image/webp",
        "ico" => "image/x-icon",
        _ => "application/octet-stream",
    }
}

fn is_compressible(ext: &str) -> bool {
    matches!(ext, "html" | "css" | "js" | "mjs" | "json" | "md" | "txt" | "svg" | "tres")
}

fn is_allowed_asset_ext(ext: &str) -> bool {
    matches!(
        ext,
        "png" | "gif" | "jpg" | "jpeg" | "webp" | "json" | "html" | "js" | "md" | "txt" | "tres" | "aseprite" | "svg"
    )
}

fn display_meta(asset_key: &str, code: &str) -> Option<(&'static str, &'static str, u32)> {
    match asset_key {
        "til001_v2" => Some(("Bản đồ chính Isometric 2:1 (96 ô · 4 mùa)", "Địa hình", 32)),
        _ => match code {
            "chr001" => Some(("Người thường (Nam)", "Nhân vật", 7)),
            "chr002" => Some(("Long Tộc (Dragonkin)", "Nhân vật", 13)),
            "crt003" => Some(("Rồng Phương Đông (Thanh Long)", "Sinh vật", 54)),
            "crt004" => Some(("Rồng Lửa Phương Tây", "Sinh vật", 66)),
            "til001" => Some(("Địa hình Đồng bằng & Thảo nguyên", "Địa hình", 16)),
            "til002" => Some(("Nước Sông, Hồ & Biển động", "Địa hình", 16)),
            "til003" => Some(("Nền Rừng & Đầm lầy", "Địa hình", 16)),
            _ => None,
        },
    }
}

fn prettify_slug(slug: &str) -> String {
    match slug {
        "blue_shirt" => return "Áo xanh dương".into(),
        "cyan_dark" => return "Áo lam đậm".into(),
        "silver_hair" => return "Tóc bạc".into(),
        "farmer" => return "Nông dân (Mũ rơm)".into(),
        "guard" => return "Vệ binh (Giáp sắt)".into(),
        "mage" => return "Pháp sư (Áo choàng)".into(),
        "emerald_forest" => return "Rừng Ngọc Lục Bảo".into(),
        "glacier_frost" => return "Băng Hà Tuyết Bạch".into(),
        "obsidian_gold" => return "Hắc Diện Kim Quang".into(),
        "obsidian_volcanic" => return "Đen Núi Lửa (Obsidian)".into(),
        "imperial_gold" => return "Vàng Hoàng Kim".into(),
        "crimson_cloud" => return "Xích Long Hỏa Vân".into(),
        "spring" => return "Mùa Xuân".into(),
        "autumn" => return "Mùa Thu".into(),
        "winter" => return "Mùa Đông".into(),
        "diorama_4seasons" => return "Diorama 4 mùa".into(),
        "diorama_iso_slice" => return "Vertical Slice 2:1 (Cư dân + Địa hình)".into(),
        "paperdoll_matrix" => return "Bốn hướng và lớp cơ thể (20 ô)".into(),
        "seam_check_6x6" => return "Kiểm tra nối lưới 6×6".into(),
        "showcase_board" => return "Bảng tổng quan".into(),
        _ => {}
    }
    slug.split('_')
        .filter(|w| !w.is_empty())
        .map(|w| {
            let mut ch = w.chars();
            match ch.next() {
                None => String::new(),
                Some(first) => first.to_uppercase().collect::<String>() + ch.as_str(),
            }
        })
        .collect::<Vec<_>>()
        .join(" ")
}

fn to_base36(mut n: u64) -> String {
    const DIGITS: &[u8] = b"0123456789abcdefghijklmnopqrstuvwxyz";
    if n == 0 {
        return "0".into();
    }
    let mut out = Vec::new();
    while n > 0 {
        out.push(DIGITS[(n % 36) as usize]);
        n /= 36;
    }
    out.reverse();
    String::from_utf8(out).unwrap_or_else(|_| "0".into())
}

fn file_mtime_ms(meta: &fs::Metadata) -> u64 {
    meta.modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0)
}

fn version_tag(meta: &fs::Metadata) -> String {
    format!("{}-{}", to_base36(file_mtime_ms(meta)), to_base36(meta.len()))
}

fn make_etag(data: &[u8], suffix: &str) -> String {
    let mut hasher = Sha1::new();
    hasher.update(data);
    hasher.update(suffix.as_bytes());
    let digest = hasher.finalize();
    let hex: String = digest.iter().take(10).map(|b| format!("{b:02x}")).collect();
    format!("\"{hex}\"")
}

fn compress_brotli(raw: &[u8]) -> Option<Bytes> {
    let mut out = Vec::with_capacity(raw.len() / 2);
    let mut writer = brotli::CompressorWriter::new(&mut out, 4096, 6, 22);
    writer.write_all(raw).ok()?;
    drop(writer);
    Some(Bytes::from(out))
}

fn compress_gzip(raw: &[u8]) -> Option<Bytes> {
    let mut encoder = GzEncoder::new(Vec::with_capacity(raw.len() / 2), Compression::new(6));
    encoder.write_all(raw).ok()?;
    encoder.finish().ok().map(Bytes::from)
}

fn safe_resolve(root: &Path, rel: &str) -> Option<PathBuf> {
    let cleaned = rel.replace('\\', "/");
    let trimmed = cleaned.trim_start_matches('/');
    if trimmed.is_empty() || trimmed.contains('\0') {
        return None;
    }
    let mut out = PathBuf::from(root);
    for seg in trimmed.split('/') {
        if seg.is_empty() || seg == "." || seg == ".." || seg.starts_with('.') {
            return None;
        }
        out.push(seg);
    }
    // Double-check normalized path stays under root
    let mut depth: i32 = 0;
    for c in out.strip_prefix(root).ok()?.components() {
        match c {
            Component::Normal(_) => depth += 1,
            _ => return None,
        }
    }
    if depth <= 0 {
        return None;
    }
    Some(out)
}

fn percent_decode(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            if let Ok(hex) = std::str::from_utf8(&bytes[i + 1..i + 3]) {
                if let Ok(v) = u8::from_str_radix(hex, 16) {
                    out.push(v);
                    i += 3;
                    continue;
                }
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn parse_query_map(query: Option<&str>) -> BTreeMap<String, String> {
    let mut map = BTreeMap::new();
    let Some(q) = query else { return map };
    for pair in q.split('&') {
        if pair.is_empty() {
            continue;
        }
        if let Some((k, v)) = pair.split_once('=') {
            map.insert(percent_decode(k), percent_decode(v));
        } else {
            map.insert(percent_decode(pair), String::new());
        }
    }
    map
}

fn parse_sheet_layout(sheet_json_path: &Path) -> Option<Value> {
    let text = fs::read_to_string(sheet_json_path).ok()?;
    let raw: Value = serde_json::from_str(&text).ok()?;
    let frames = raw.get("frames").and_then(|v| v.as_array()).cloned().unwrap_or_default();
    let meta = raw.get("meta").cloned().unwrap_or_else(|| json!({}));
    let sheet_w = meta.pointer("/size/w").and_then(|v| v.as_u64()).unwrap_or(0);
    let sheet_h = meta.pointer("/size/h").and_then(|v| v.as_u64()).unwrap_or(0);
    let cell_w = frames.first().and_then(|f| f.pointer("/frame/w")).and_then(|v| v.as_u64()).unwrap_or(0);
    let cell_h = frames.first().and_then(|f| f.pointer("/frame/h")).and_then(|v| v.as_u64()).unwrap_or(0);
    let cols = if cell_w > 0 { (sheet_w as f64 / cell_w as f64).round() as u64 } else { 0 };
    let rows = if cell_h > 0 { (sheet_h as f64 / cell_h as f64).round() as u64 } else { 0 };

    let mut actions_order: Vec<String> = Vec::new();
    let mut actions_map: BTreeMap<String, (u64, Vec<u64>, Map<String, Value>, u64)> = BTreeMap::new();

    if let Some(tags) = meta.get("frameTags").and_then(|v| v.as_array()) {
        for tag in tags {
            let tag_name = tag.get("name").and_then(|v| v.as_str()).unwrap_or("");
            let mut matched_dir: Option<&str> = None;
            let mut action_name = tag_name.to_string();
            for d in DIRECTIONS_MATCH_ORDER {
                let suffix = format!("_{d}");
                if let Some(stripped) = tag_name.strip_suffix(&suffix) {
                    matched_dir = Some(d);
                    action_name = stripped.to_string();
                    break;
                }
            }
            let from = tag.get("from").and_then(|v| v.as_u64()).unwrap_or(0) as usize;
            let to = tag.get("to").and_then(|v| v.as_u64()).unwrap_or(from as u64) as usize;
            let count = (to.saturating_sub(from) + 1).max(1) as u64;
            let row = frames
                .get(from)
                .and_then(|f| f.pointer("/frame/y"))
                .and_then(|v| v.as_u64())
                .map(|y| if cell_h > 0 { (y as f64 / cell_h as f64).round() as u64 } else { 0 })
                .unwrap_or(0);

            let mut durations = Vec::new();
            for i in from..=to {
                let dur = frames.get(i).and_then(|f| f.get("duration")).and_then(|v| v.as_u64()).unwrap_or(120);
                durations.push(dur);
            }

            if !actions_map.contains_key(&action_name) {
                actions_order.push(action_name.clone());
                actions_map.insert(action_name.clone(), (count, durations, Map::new(), row));
            }
            if let Some(entry) = actions_map.get_mut(&action_name) {
                if let Some(d) = matched_dir {
                    entry.2.insert(d.to_string(), json!(row));
                    if d == "down" {
                        entry.3 = row;
                    }
                } else {
                    entry.2.insert("down".to_string(), json!(row));
                    entry.3 = row;
                }
            }
        }
    }

    let actions: Vec<Value> = actions_order
        .into_iter()
        .filter_map(|name| {
            actions_map.remove(&name).map(|(count, durations, dir_rows, row_base)| {
                json!({
                    "name": name,
                    "frameCount": count,
                    "durations": durations,
                    "dirRows": Value::Object(dir_rows),
                    "rowBase": row_base,
                })
            })
        })
        .collect();

    Some(json!({
        "sheetW": sheet_w,
        "sheetH": sheet_h,
        "cellW": cell_w,
        "cellH": cell_h,
        "cols": cols,
        "rows": rows,
        "frameCount": frames.len(),
        "actions": actions,
    }))
}

fn build_catalog(assets_dir: &Path) -> Result<(Value, usize, BTreeMap<String, ThumbSpec>), String> {
    let manifest_path = assets_dir.join("asset-manifest.json");
    let text = fs::read_to_string(&manifest_path).map_err(|e| e.to_string())?;
    let manifest: Value = serde_json::from_str(&text).map_err(|e| e.to_string())?;

    let mut assets = Vec::new();
    let mut thumb_sources = BTreeMap::new();

    let items = manifest.get("assets").and_then(|v| v.as_array()).cloned().unwrap_or_default();
    for item in items {
        let Some(folder_rel) = item.get("folder").and_then(|v| v.as_str()) else { continue };
        let Some(folder_abs) = safe_resolve(assets_dir, folder_rel) else { continue };
        if !folder_abs.exists() {
            continue;
        }

        let files = item.get("files").and_then(|v| v.as_object()).cloned().unwrap_or_default();
        let code = item.get("code").and_then(|v| v.as_str()).unwrap_or("");
        let slug = item.get("slug").and_then(|v| v.as_str()).unwrap_or("");
        let version = item.get("version").and_then(|v| v.as_str()).unwrap_or("v1");
        let prefix = item
            .get("prefix")
            .and_then(|v| v.as_str())
            .map(String::from)
            .unwrap_or_else(|| format!("{code}_{slug}"));
        let asset_key = format!("{code}_{version}");
        let display = display_meta(&asset_key, code);

        let file_url = |rel: Option<&str>| -> Option<Value> {
            let rel = rel?;
            let abs = safe_resolve(assets_dir, rel)?;
            let st = fs::metadata(&abs).ok()?;
            if !st.is_file() {
                return None;
            }
            Some(json!({
                "rel": rel,
                "url": format!("./files/{rel}?v={}", version_tag(&st)),
                "bytes": st.len(),
            }))
        };

        let master_clean_rel = files.get("master_sheet_clean").and_then(|v| v.as_str());
        let master_shadow_rel = files.get("master_sheet_shadow").and_then(|v| v.as_str());
        let master_clean = file_url(master_clean_rel);
        let master_shadow = file_url(master_shadow_rel);

        let layout = files
            .get("master_json")
            .and_then(|v| v.as_str())
            .and_then(|rel| safe_resolve(assets_dir, rel))
            .and_then(|abs| parse_sheet_layout(&abs));

        let category_str = item.get("category").and_then(|v| v.as_str()).unwrap_or("");
        // Build tiny 1x thumb spec for fast sidebar loading (< 2 KB instead of 460 KB!)
        let mut thumb_url = Value::Null;
        if let (Some(mc_rel), Some(lay)) = (master_clean_rel, layout.as_ref()) {
            if let Some(sheet_abs) = safe_resolve(assets_dir, mc_rel) {
                if let Ok(st) = fs::metadata(&sheet_abs) {
                    let vtag = version_tag(&st);
                    let mut cell_w = lay.get("cellW").and_then(|v| v.as_u64()).unwrap_or(0) as u32;
                    let mut cell_h = lay.get("cellH").and_then(|v| v.as_u64()).unwrap_or(0) as u32;
                    let mut row = lay
                        .pointer("/actions/0/dirRows/down_left")
                        .or_else(|| lay.pointer("/actions/0/dirRows/down"))
                        .and_then(|v| v.as_u64())
                        .unwrap_or(0) as u32;
                    if category_str == "tile" {
                        cell_w = 32;
                        cell_h = 32;
                        row = 0;
                    }
                    if cell_w > 0 && cell_h > 0 {
                        thumb_url = json!(format!("./thumb/{asset_key}?v={vtag}"));
                        thumb_sources.insert(
                            asset_key.clone(),
                            ThumbSpec {
                                sheet_abs,
                                version_tag: vtag,
                                cell_w,
                                cell_h,
                                row,
                            },
                        );
                    }
                }
            }
        }

        // Variants
        let mut variants = vec![json!({
            "key": "default",
            "label": "Mặc định",
            "url": master_clean.as_ref().and_then(|v| v.get("url")).cloned().unwrap_or(Value::Null),
            "bytes": master_clean.as_ref().and_then(|v| v.get("bytes")).and_then(|v| v.as_u64()).unwrap_or(0),
            "file": master_clean_rel.and_then(|r| Path::new(r).file_name()).and_then(|s| s.to_str()).unwrap_or(""),
        })];

        let var_dir = folder_abs.join("variants");
        if var_dir.is_dir() {
            let mut names: Vec<String> = fs::read_dir(&var_dir)
                .ok()
                .into_iter()
                .flatten()
                .filter_map(|e| e.ok())
                .filter_map(|e| e.file_name().into_string().ok())
                .filter(|n| n.ends_with("_sheet.png"))
                .collect();
            names.sort();
            for name in names {
                let rel = format!("{folder_rel}/variants/{name}");
                if let Some(info) = file_url(Some(&rel)) {
                    let var_slug = name
                        .strip_prefix(&format!("{prefix}_var_"))
                        .unwrap_or(&name)
                        .strip_suffix("_sheet.png")
                        .unwrap_or(&name);
                    variants.push(json!({
                        "key": var_slug,
                        "label": prettify_slug(var_slug),
                        "url": info["url"],
                        "bytes": info["bytes"],
                        "file": name,
                    }));
                }
            }
        }

        // Layers
        let mut layers = Vec::new();
        if let Some(lm_abs) = files
            .get("layers_manifest")
            .and_then(|v| v.as_str())
            .and_then(|rel| safe_resolve(assets_dir, rel))
        {
            if let Ok(lm_txt) = fs::read_to_string(&lm_abs) {
                if let Ok(lm_val) = serde_json::from_str::<Value>(&lm_txt) {
                    if let Some(arr) = lm_val.get("layers").and_then(|v| v.as_array()) {
                        for layer in arr {
                            let Some(sheet) = layer
                                .get("sheet")
                                .and_then(|v| v.as_str())
                                .or_else(|| {
                                    layer
                                        .get("file")
                                        .and_then(|v| v.as_str())
                                        .map(|f| f.trim_start_matches("layers/"))
                                })
                            else {
                                continue;
                            };
                            let name = layer.get("name").and_then(|v| v.as_str()).unwrap_or(sheet);
                            let visible = layer.get("visible").and_then(|v| v.as_bool()).unwrap_or(true);
                            let rel = format!("{folder_rel}/layers/{sheet}");
                            if let Some(info) = file_url(Some(&rel)) {
                                layers.push(json!({
                                    "name": name,
                                    "file": sheet,
                                    "url": info["url"],
                                    "bytes": info["bytes"],
                                    "visible": visible,
                                }));
                            }
                        }
                    }
                }
            }
        }

        // Previews
        let mut previews = Vec::new();
        let prev_dir = folder_abs.join("previews");
        if prev_dir.is_dir() {
            let priority = [
                "diorama_4seasons.png",
                "showcase_board_8dir.png",
                "showcase_board.png",
                "seam_check_6x6.png",
                "movement_review_board.png",
                "parts_preview_4x.png",
                "contact_sheet_8dir.png",
            ];
            let mut names: Vec<String> = fs::read_dir(&prev_dir)
                .ok()
                .into_iter()
                .flatten()
                .filter_map(|e| e.ok())
                .filter_map(|e| e.file_name().into_string().ok())
                .filter(|n| n.ends_with(".png"))
                .collect();
            names.sort_by(|a, b| {
                let ia = priority.iter().position(|x| x == a);
                let ib = priority.iter().position(|x| x == b);
                match (ia, ib) {
                    (Some(x), Some(y)) => x.cmp(&y),
                    (Some(_), None) => std::cmp::Ordering::Less,
                    (None, Some(_)) => std::cmp::Ordering::Greater,
                    (None, None) => a.cmp(b),
                }
            });
            for n in names {
                let rel = format!("{folder_rel}/previews/{n}");
                if let Some(info) = file_url(Some(&rel)) {
                    let stem = n.strip_suffix(".png").unwrap_or(&n);
                    previews.push(json!({
                        "name": n,
                        "label": prettify_slug(stem),
                        "url": info["url"],
                        "bytes": info["bytes"],
                    }));
                }
            }
        }

        // GIFs
        let mut gifs = Vec::new();
        let gif_dir = folder_abs.join("gifs");
        if gif_dir.is_dir() {
            let mut names: Vec<String> = fs::read_dir(&gif_dir)
                .ok()
                .into_iter()
                .flatten()
                .filter_map(|e| e.ok())
                .filter_map(|e| e.file_name().into_string().ok())
                .filter(|n| n.ends_with(".gif"))
                .collect();
            names.sort();
            for n in names {
                let rel = format!("{folder_rel}/gifs/{n}");
                if let Some(info) = file_url(Some(&rel)) {
                    let stem = n
                        .strip_prefix(&format!("{prefix}_"))
                        .unwrap_or(&n)
                        .strip_suffix(".gif")
                        .unwrap_or(&n);
                    let mut action = "showcase".to_string();
                    let mut direction = "8dir".to_string();
                    if !stem.contains("showcase") {
                        for d in DIRECTIONS_MATCH_ORDER {
                            let suf = format!("_{d}");
                            if let Some(act) = stem.strip_suffix(&suf) {
                                direction = (*d).to_string();
                                action = act.to_string();
                                break;
                            }
                        }
                    }
                    gifs.push(json!({
                        "name": n,
                        "action": action,
                        "direction": direction,
                        "url": info["url"],
                        "bytes": info["bytes"],
                    }));
                }
            }
        }

        // Downloads inventory (with ?raw=1 so downloads always fetch exact original PNG)
        let role_meta = [
            ("master_sheet_clean", "Spritesheet tổng hợp (Runtime chính)", "runtime"),
            ("master_json", "Metadata khung hình (JSON)", "runtime"),
            ("master_sheet_shadow", "Spritesheet có bóng đổ SE", "optional"),
            ("walk_8dir_clean", "Bản cắt Walk 8 hướng", "optional"),
            ("fly_8dir_clean", "Bản cắt Fly 8 hướng", "optional"),
            ("turnaround_8dir_1x", "Turnaround 8 hướng 1×", "reference"),
            ("turnaround_8dir_4x6", "Turnaround 8 hướng 4×6", "reference"),
            ("turnaround_8dir_5x7", "Turnaround 8 hướng 5×7", "reference"),
            ("aseprite", "Tệp nguồn Aseprite", "authoring"),
            ("godot4_spriteframes", "Godot 4 SpriteFrames (.tres)", "engine"),
            ("godot4_tileset", "Godot 4 TileSet (.tres)", "engine"),
        ];
        let mut downloads = Vec::new();
        for (k, label, tier) in role_meta {
            if let Some(rel) = files.get(k).and_then(|v| v.as_str()) {
                if let Some(info) = file_url(Some(rel)) {
                    let url_raw = format!("{}&raw=1", info["url"].as_str().unwrap_or(""));
                    downloads.push(json!({
                        "key": k,
                        "label": label,
                        "tier": tier,
                        "file": Path::new(rel).file_name().and_then(|s| s.to_str()).unwrap_or(rel),
                        "url": url_raw,
                        "bytes": info["bytes"],
                    }));
                }
            }
        }

        let category = category_str;
        let group_vi = display
            .map(|d| d.1.to_string())
            .unwrap_or_else(|| match category {
                "character" => "Nhân vật".into(),
                "creature" => "Sinh vật".into(),
                "tile" => "Địa hình".into(),
                "prop" => "Đạo cụ".into(),
                "building" => "Công trình".into(),
                "item" => "Vật phẩm".into(),
                "vfx" => "Hiệu ứng".into(),
                "ui" => "Giao diện".into(),
                other => prettify_slug(if other.is_empty() { "Khác" } else { other }),
            });
        let title = display
            .map(|d| d.0.to_string())
            .unwrap_or_else(|| prettify_slug(slug));
        let anchor_y = display
            .map(|d| d.2 as u64)
            .unwrap_or_else(|| {
                layout
                    .as_ref()
                    .and_then(|l| l.get("cellH"))
                    .and_then(|v| v.as_u64())
                    .map(|h| (h as f64 * 0.85).round() as u64)
                    .unwrap_or(0)
            });

        let thumb_preview = previews
            .first()
            .and_then(|p| p.get("url"))
            .cloned()
            .or_else(|| master_clean.as_ref().and_then(|m| m.get("url")).cloned())
            .unwrap_or(Value::Null);

        let tester_url = files
            .get("playable_tester")
            .and_then(|v| v.as_str())
            .map(|r| json!(format!("./files/{r}")))
            .unwrap_or(Value::Null);

        assets.push(json!({
            "key": asset_key,
            "code": code,
            "slug": slug,
            "version": version,
            "folder": folder_rel,
            "prefix": prefix,
            "id": item.get("id").cloned().unwrap_or(Value::Null),
            "category": category,
            "groupVi": group_vi,
            "title": title,
            "description": item.get("description").cloned().unwrap_or(Value::Null),
            "nativeSize": item.get("native_size").cloned().unwrap_or(Value::Null),
            "cellSize": item.get("cell_size").cloned().unwrap_or(Value::Null),
            "directionsCount": item.get("directions").and_then(|v| v.as_u64()).unwrap_or(8),
            "frameCount": item.get("frame_count").and_then(|v| v.as_u64())
                .or_else(|| layout.as_ref().and_then(|l| l.get("frameCount")).and_then(|v| v.as_u64()))
                .unwrap_or(0),
            "paletteColors": item.get("palette_colors").and_then(|v| v.as_u64()).unwrap_or(0),
            "anchorY": anchor_y,
            "qa": item.get("qa").cloned().unwrap_or_else(|| json!({})),
            "masterClean": master_clean,
            "masterShadow": master_shadow,
            "thumbUrl": thumb_url,
            "thumbPreview": thumb_preview,
            "layout": layout,
            "variants": variants,
            "layers": layers,
            "previews": previews,
            "gifs": gifs,
            "downloads": downloads,
            "testerUrl": tester_url,
            "usageDocRel": files.get("usage_doc").cloned().unwrap_or(Value::Null),
            "artBriefRel": files.get("art_brief").cloned().unwrap_or(Value::Null),
        }));
    }

    let count = assets.len();
    let catalog = json!({
        "project": manifest.get("project").and_then(|v| v.as_str()).unwrap_or("VuLivingWorld"),
        "styleAnchor": manifest.get("style_anchor").and_then(|v| v.as_str()).unwrap_or("micro-pixel-borderless-30cm"),
        "namingSpec": manifest.get("naming_spec").and_then(|v| v.as_str()).unwrap_or("docs/06_ASSET_NAMING_AND_DOCS_SPEC.md"),
        "engine": "rust-webp-lossless",
        "directions": DIRECTIONS,
        "generatedAt": SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0),
        "assets": assets,
    });
    Ok((catalog, count, thumb_sources))
}

impl AppState {
    fn get_catalog(&self) -> Result<CatalogCache, String> {
        let manifest_path = self.assets_dir.join("asset-manifest.json");
        let st = fs::metadata(&manifest_path).map_err(|e| e.to_string())?;
        let mtime_key = format!("{}:{}", file_mtime_ms(&st), st.len());

        if let Ok(guard) = self.catalog_cache.read() {
            if let Some(hit) = guard.as_ref() {
                if hit.mtime_key == mtime_key {
                    return Ok(hit.clone());
                }
            }
        }

        let (catalog_val, count, thumb_sources) = build_catalog(&self.assets_dir)?;
        let raw_vec = serde_json::to_vec(&catalog_val).map_err(|e| e.to_string())?;
        let etag = make_etag(&raw_vec, "catalog");
        let br = compress_brotli(&raw_vec);
        let gzip = compress_gzip(&raw_vec);
        let entry = CatalogCache {
            mtime_key,
            payload: CachedPayload {
                mtime_ms: file_mtime_ms(&st),
                size: raw_vec.len() as u64,
                raw: Bytes::from(raw_vec),
                br,
                gzip,
                etag,
                content_type: "application/json; charset=utf-8",
            },
            assets_count: count,
            thumb_sources,
        };
        if let Ok(mut guard) = self.catalog_cache.write() {
            *guard = Some(entry.clone());
        }
        Ok(entry)
    }

    fn load_file(&self, abs: &Path) -> Option<CachedPayload> {
        let st = fs::metadata(abs).ok()?;
        if !st.is_file() {
            return None;
        }
        let mtime_ms = file_mtime_ms(&st);
        let size = st.len();
        let key = abs.to_string_lossy().to_string();

        if let Some(hit) = self.file_cache.get(&key) {
            if hit.mtime_ms == mtime_ms && hit.size == size {
                return Some(hit.clone());
            }
        }

        let raw_vec = fs::read(abs).ok()?;
        let ext = abs
            .extension()
            .and_then(|s| s.to_str())
            .unwrap_or("")
            .to_ascii_lowercase();
        let comp = is_compressible(&ext) && raw_vec.len() >= 256;
        let br = if comp { compress_brotli(&raw_vec) } else { None };
        let gzip = if comp { compress_gzip(&raw_vec) } else { None };
        let etag = make_etag(&raw_vec, &ext);
        let payload = CachedPayload {
            mtime_ms,
            size,
            raw: Bytes::from(raw_vec),
            br,
            gzip,
            etag,
            content_type: mime_for_ext(&ext),
        };
        self.file_cache.insert(key, payload.clone());
        Some(payload)
    }

    fn load_lossless_webp(&self, abs: &Path) -> Option<CachedPayload> {
        let st = fs::metadata(abs).ok()?;
        if !st.is_file() {
            return None;
        }
        let mtime_ms = file_mtime_ms(&st);
        let size = st.len();
        let key = abs.to_string_lossy().to_string();

        if let Some(hit) = self.webp_cache.get(&key) {
            if hit.mtime_ms == mtime_ms && hit.size == size {
                return Some(hit.clone());
            }
        }

        // Check persistent disk cache (.cache/webp/<hash>.webp) for instant restart recovery
        let mut h = Sha1::new();
        h.update(key.as_bytes());
        h.update(mtime_ms.to_le_bytes());
        h.update(size.to_le_bytes());
        let hash_hex: String = h.finalize().iter().take(12).map(|b| format!("{b:02x}")).collect();
        let disk_path = self.disk_cache_dir.join(format!("{hash_hex}.webp"));

        let webp_bytes: Vec<u8> = if let Ok(cached) = fs::read(&disk_path) {
            cached
        } else {
            // Serialize cold libwebp encodes so glibc keeps minimal arenas & low RSS
            let _guard = self.encode_lock.lock().ok()?;
            if let Ok(cached) = fs::read(&disk_path) {
                cached
            } else {
                let png_raw = fs::read(abs).ok()?;
                let img = image::load_from_memory_with_format(&png_raw, image::ImageFormat::Png).ok()?;
                let rgba = img.to_rgba8();
                let (w, h_px) = rgba.dimensions();
                let enc = webp::Encoder::from_rgba(rgba.as_raw(), w, h_px);
                let mem = enc.encode_lossless();
                let encoded = mem.to_vec();
                // Only keep WebP if strictly smaller than original PNG!
                if encoded.len() >= png_raw.len() {
                    return None;
                }
                let _ = fs::create_dir_all(&self.disk_cache_dir);
                let _ = fs::write(&disk_path, &encoded);
                encoded
            }
        };

        let etag = make_etag(&webp_bytes, "webp-lossless");
        let payload = CachedPayload {
            mtime_ms,
            size,
            raw: Bytes::from(webp_bytes),
            br: None,
            gzip: None,
            etag,
            content_type: "image/webp",
        };
        self.webp_cache.insert(key, payload.clone());
        Some(payload)
    }

    fn load_thumb(&self, asset_key: &str, want_webp: bool) -> Option<CachedPayload> {
        let cat = self.get_catalog().ok()?;
        let spec = cat.thumb_sources.get(asset_key)?;
        let st = fs::metadata(&spec.sheet_abs).ok()?;
        let mtime_ms = file_mtime_ms(&st);
        let size = st.len();
        let fmt = if want_webp { "webp" } else { "png" };
        let cache_key = format!("{asset_key}:{fmt}:{}", spec.version_tag);

        if let Some(hit) = self.thumb_cache.get(&cache_key) {
            if hit.mtime_ms == mtime_ms && hit.size == size {
                return Some(hit.clone());
            }
        }

        let disk_path = self.disk_cache_dir.join(format!("thumb_{asset_key}_{}.{fmt}", spec.version_tag));
        let bytes_vec: Vec<u8> = if let Ok(cached) = fs::read(&disk_path) {
            cached
        } else {
            let png_raw = fs::read(&spec.sheet_abs).ok()?;
            let img = image::load_from_memory_with_format(&png_raw, image::ImageFormat::Png).ok()?;
            let sy = spec.row.saturating_mul(spec.cell_h);
            let cw = spec.cell_w.min(img.width());
            let ch = spec.cell_h.min(img.height().saturating_sub(sy));
            let cropped = img.crop_imm(0, sy, cw, ch).to_rgba8();
            let encoded = if want_webp {
                webp::Encoder::from_rgba(cropped.as_raw(), cw, ch)
                    .encode_lossless()
                    .to_vec()
            } else {
                let mut buf = Vec::new();
                image::DynamicImage::ImageRgba8(cropped)
                    .write_to(&mut std::io::Cursor::new(&mut buf), image::ImageFormat::Png)
                    .ok()?;
                buf
            };
            let _ = fs::create_dir_all(&self.disk_cache_dir);
            let _ = fs::write(&disk_path, &encoded);
            encoded
        };

        let etag = make_etag(&bytes_vec, &format!("thumb-{fmt}"));
        let payload = CachedPayload {
            mtime_ms,
            size,
            raw: Bytes::from(bytes_vec),
            br: None,
            gzip: None,
            etag,
            content_type: if want_webp { "image/webp" } else { "image/png" },
        };
        self.thumb_cache.insert(cache_key, payload.clone());
        Some(payload)
    }

    fn prewarm(&self) {
        for name in ["index.html", "styles.css", "app.js", "sw.js"] {
            let p = self.public_dir.join(name);
            if p.is_file() {
                let _ = self.load_file(&p);
            }
        }
        if let Ok(cat) = self.get_catalog() {
            for (k, spec) in &cat.thumb_sources {
                let _ = self.load_thumb(k, true);
                let _ = self.load_lossless_webp(&spec.sheet_abs);
            }
        }
    }
}

fn send_payload(
    method: &Method,
    req_headers: &HeaderMap,
    payload: &CachedPayload,
    cache_control: &str,
    vary: &str,
    extra_opt: Option<&'static str>,
) -> Response {
    let mut headers = HeaderMap::new();
    headers.insert(header::CONTENT_TYPE, HeaderValue::from_static(payload.content_type));
    if let Ok(v) = HeaderValue::from_str(&payload.etag) {
        headers.insert(header::ETAG, v);
    }
    if let Ok(v) = HeaderValue::from_str(cache_control) {
        headers.insert(header::CACHE_CONTROL, v);
    }
    headers.insert(header::X_CONTENT_TYPE_OPTIONS, HeaderValue::from_static("nosniff"));
    if let Ok(v) = HeaderValue::from_str(vary) {
        headers.insert(header::VARY, v);
    }
    if let Some(opt) = extra_opt {
        headers.insert("x-image-opt", HeaderValue::from_static(opt));
    }

    if let Some(inm) = req_headers.get(header::IF_NONE_MATCH).and_then(|v| v.to_str().ok()) {
        if inm == payload.etag {
            return (StatusCode::NOT_MODIFIED, headers).into_response();
        }
    }

    let ae = req_headers
        .get(header::ACCEPT_ENCODING)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let body_bytes = if let (Some(br), true) = (&payload.br, ae.contains("br")) {
        headers.insert(header::CONTENT_ENCODING, HeaderValue::from_static("br"));
        br.clone()
    } else if let (Some(gz), true) = (&payload.gzip, ae.contains("gzip")) {
        headers.insert(header::CONTENT_ENCODING, HeaderValue::from_static("gzip"));
        gz.clone()
    } else {
        payload.raw.clone()
    };

    if let Ok(v) = HeaderValue::from_str(&body_bytes.len().to_string()) {
        headers.insert(header::CONTENT_LENGTH, v);
    }

    if *method == Method::HEAD {
        (StatusCode::OK, headers, Body::empty()).into_response()
    } else {
        (StatusCode::OK, headers, Body::from(body_bytes)).into_response()
    }
}

fn plain_resp(status: StatusCode, msg: &'static str) -> Response {
    (
        status,
        [(header::CONTENT_TYPE, "text/plain; charset=utf-8")],
        msg,
    )
        .into_response()
}

async fn handle_request(State(state): State<Arc<AppState>>, req: Request<Body>) -> Response {
    let method = req.method().clone();
    if method != Method::GET && method != Method::HEAD {
        return plain_resp(StatusCode::METHOD_NOT_ALLOWED, "Method Not Allowed");
    }

    let uri: Uri = req.uri().clone();
    let req_headers = req.headers().clone();
    let mut pathname = percent_decode(uri.path());
    let query = parse_query_map(uri.query());

    // Strip configured basePath or built-in /assets subpath cleanly
    let mut bases: Vec<&str> = Vec::new();
    if !state.normalized_base.is_empty() {
        bases.push(&state.normalized_base);
    }
    bases.push("/assets");
    for bp in bases {
        if pathname == bp {
            let loc = format!("{bp}/");
            let mut h = HeaderMap::new();
            if let Ok(v) = HeaderValue::from_str(&loc) {
                h.insert(header::LOCATION, v);
            }
            return (StatusCode::MOVED_PERMANENTLY, h).into_response();
        }
        let prefix = format!("{bp}/");
        if pathname.starts_with(&prefix) {
            pathname = pathname[bp.len()..].to_string();
            break;
        }
    }

    // 1. Health endpoint
    if pathname == "/api/health" {
        let cat_count = state.get_catalog().map(|c| c.assets_count).unwrap_or(0);
        let file_bytes: usize = state.file_cache.iter().map(|e| e.value().weight()).sum();
        let webp_bytes: usize = state.webp_cache.iter().map(|e| e.value().weight()).sum();
        let thumb_bytes: usize = state.thumb_cache.iter().map(|e| e.value().weight()).sum();
        let total_mb = ((file_bytes + webp_bytes + thumb_bytes) as f64 / 1024.0 / 1024.0 * 100.0).round() / 100.0;
        let body = serde_json::to_vec(&json!({
            "ok": true,
            "engine": "rust",
            "assetsCount": cat_count,
            "cacheEntries": state.file_cache.len() + state.webp_cache.len() + state.thumb_cache.len(),
            "webpCacheEntries": state.webp_cache.len(),
            "cacheMB": total_mb,
            "uptimeSec": state.started_at.elapsed().as_secs(),
        }))
        .unwrap_or_default();

        let mut h = HeaderMap::new();
        h.insert(header::CONTENT_TYPE, HeaderValue::from_static("application/json; charset=utf-8"));
        h.insert(header::CACHE_CONTROL, HeaderValue::from_static("no-store"));
        if let Ok(v) = HeaderValue::from_str(&body.len().to_string()) {
            h.insert(header::CONTENT_LENGTH, v);
        }
        return if method == Method::HEAD {
            (StatusCode::OK, h, Body::empty()).into_response()
        } else {
            (StatusCode::OK, h, Body::from(body)).into_response()
        };
    }

    // 2. Catalog API
    if pathname == "/api/catalog" {
        return match state.get_catalog() {
            Ok(cat) => send_payload(&method, &req_headers, &cat.payload, "no-cache", "Accept-Encoding", None),
            Err(_) => plain_resp(StatusCode::INTERNAL_SERVER_ERROR, "Failed to read catalog"),
        };
    }

    // 3. Safe Markdown doc API
    if pathname == "/api/doc" {
        let rel = query.get("path").map(String::as_str).unwrap_or("");
        if !rel.ends_with(".md") {
            return plain_resp(StatusCode::BAD_REQUEST, "Only .md files are allowed");
        }
        let Some(abs) = safe_resolve(&state.assets_dir, rel) else {
            return plain_resp(StatusCode::FORBIDDEN, "Forbidden");
        };
        let Some(payload) = state.load_file(&abs) else {
            return plain_resp(StatusCode::NOT_FOUND, "Document not found");
        };
        return send_payload(&method, &req_headers, &payload, "no-cache", "Accept-Encoding", None);
    }

    // 4. Tiny 1x first-frame thumbnail endpoint (/thumb/<asset_key>)
    if let Some(asset_key) = pathname.strip_prefix("/thumb/") {
        if asset_key.is_empty() || asset_key.contains('/') || asset_key.contains("..") {
            return plain_resp(StatusCode::BAD_REQUEST, "Invalid thumbnail key");
        }
        let accept = req_headers
            .get(header::ACCEPT)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let want_webp = accept.contains("image/webp") && query.get("raw").map(String::as_str) != Some("1");
        let st_clone = state.clone();
        let key_owned = asset_key.to_string();
        let thumb_res = tokio::task::spawn_blocking(move || st_clone.load_thumb(&key_owned, want_webp))
            .await
            .ok()
            .flatten();
        let Some(payload) = thumb_res else {
            return plain_resp(StatusCode::NOT_FOUND, "Thumbnail not found");
        };
        let cc = if query.contains_key("v") {
            "public, max-age=31536000, immutable"
        } else {
            "public, max-age=3600"
        };
        return send_payload(
            &method,
            &req_headers,
            &payload,
            cc,
            "Accept, Accept-Encoding",
            if want_webp { Some("thumb-webp-lossless") } else { Some("thumb-png") },
        );
    }

    // 5. Asset static files (/files/...) with automatic Lossless WebP transcoding!
    if let Some(rel) = pathname.strip_prefix("/files/") {
        let Some(abs) = safe_resolve(&state.assets_dir, rel) else {
            return plain_resp(StatusCode::FORBIDDEN, "Forbidden");
        };
        let ext = abs
            .extension()
            .and_then(|s| s.to_str())
            .unwrap_or("")
            .to_ascii_lowercase();
        if !is_allowed_asset_ext(&ext) || !abs.is_file() {
            return plain_resp(StatusCode::NOT_FOUND, "Not Found");
        }

        let cc = if query.contains_key("v") {
            "public, max-age=31536000, immutable"
        } else if ext == "html" {
            "no-cache"
        } else {
            "public, max-age=3600, stale-while-revalidate=86400"
        };

        let accept = req_headers
            .get(header::ACCEPT)
            .and_then(|v| v.to_str().ok())
            .unwrap_or("");
        let raw_requested = query.get("raw").map(String::as_str) == Some("1");

        if ext == "png" && !raw_requested && accept.contains("image/webp") {
            let st_clone = state.clone();
            let abs_clone = abs.clone();
            if let Ok(Some(webp_payload)) =
                tokio::task::spawn_blocking(move || st_clone.load_lossless_webp(&abs_clone)).await
            {
                return send_payload(
                    &method,
                    &req_headers,
                    &webp_payload,
                    cc,
                    "Accept, Accept-Encoding",
                    Some("webp-lossless"),
                );
            }
        }

        let Some(payload) = state.load_file(&abs) else {
            return plain_resp(StatusCode::NOT_FOUND, "Not Found");
        };
        let vary = if ext == "png" { "Accept, Accept-Encoding" } else { "Accept-Encoding" };
        return send_payload(&method, &req_headers, &payload, cc, vary, None);
    }

    // 6. Public static files (/, /styles.css, /app.js, /sw.js)
    let pub_rel = if pathname == "/" {
        "index.html"
    } else {
        pathname.trim_start_matches('/')
    };
    let Some(pub_abs) = safe_resolve(&state.public_dir, pub_rel) else {
        return plain_resp(StatusCode::NOT_FOUND, "Not Found");
    };
    let Some(payload) = state.load_file(&pub_abs) else {
        return plain_resp(StatusCode::NOT_FOUND, "Not Found");
    };
    let cc = if pub_rel == "index.html" || pub_rel == "sw.js" {
        "no-cache"
    } else if query.contains_key("v") {
        "public, max-age=31536000, immutable"
    } else {
        "public, max-age=300"
    };
    send_payload(&method, &req_headers, &payload, cc, "Accept-Encoding", None)
}

#[tokio::main(worker_threads = 2)]
async fn main() {
    let host = std::env::var("HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(8794);
    let base_raw = std::env::var("BASE_PATH").unwrap_or_default();
    let normalized_base = {
        let trimmed = base_raw.trim_matches('/');
        if trimmed.is_empty() {
            String::new()
        } else {
            format!("/{trimmed}")
        }
    };

    // Resolve paths relative to binary or current working directory
    let cwd = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    let default_assets = if cwd.join("asset-workspace/assets").is_dir() {
        cwd.join("asset-workspace/assets")
    } else {
        cwd.join("../assets")
    };
    let default_public = if cwd.join("asset-workspace/demo-web/public").is_dir() {
        cwd.join("asset-workspace/demo-web/public")
    } else {
        cwd.join("public")
    };
    let assets_dir = std::env::var("ASSETS_DIR")
        .map(PathBuf::from)
        .unwrap_or(default_assets);
    let public_dir = std::env::var("PUBLIC_DIR")
        .map(PathBuf::from)
        .unwrap_or(default_public);
    let disk_cache_dir = std::env::var("CACHE_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| public_dir.parent().unwrap_or(&cwd).join(".cache/webp"));

    let state = Arc::new(AppState {
        assets_dir: assets_dir.clone(),
        public_dir,
        disk_cache_dir,
        normalized_base: normalized_base.clone(),
        started_at: Instant::now(),
        file_cache: DashMap::new(),
        webp_cache: DashMap::new(),
        thumb_cache: DashMap::new(),
        catalog_cache: RwLock::new(None),
        encode_lock: Mutex::new(()),
    });

    // Background pre-warm so server binds port instantly (< 15 ms) while warming lossless WebP cache
    let prewarm_state = state.clone();
    tokio::task::spawn_blocking(move || {
        prewarm_state.prewarm();
    });

    let app = Router::new()
        .fallback(any(handle_request))
        .with_state(state);

    let addr: SocketAddr = format!("{host}:{port}")
        .parse()
        .expect("Invalid HOST:PORT");
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind TCP listener");
    println!(
        "[vlw-asset-demo-rust] listening on http://{host}:{port}{} (assets: {})",
        if normalized_base.is_empty() { "/" } else { &normalized_base },
        assets_dir.display()
    );

    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .expect("Server error");
}
