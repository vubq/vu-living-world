// VuLivingWorld Procedural World Generator & Living Entity Simulation (ES Module)
// Zero hardcoded proper names — every world is procedurally generated from a seed!

export const BIOME_LABELS_VI = {
  O: "Biển sâu",
  L: "Nước cạn ven bờ",
  R: "Sông chảy",
  Q: "Ghềnh thác",
  B: "Đầm lầy",
  U: "Đất bùn ướt",
  A: "Bãi cát / Phù sa",
  S: "Thảo nguyên vàng",
  G: "Đồng bằng cỏ",
  F: "Rừng ôn đới",
  J: "Rừng nhiệt đới",
};

export const OVERLAY_LABELS_VI = {
  P: "Đất canh tác",
  D: "Đường mòn đất",
  C: "Đường lát đá",
  K: "Cầu ván / Lối vượt lầy",
};

export const MINIMAP_COLORS = {
  summer: {
    O: "#18426b", L: "#4eb0bd", R: "#5ec5cc", Q: "#9ee6e0",
    B: "#3b6553", U: "#6b4f38", A: "#c8ad7c", S: "#b3a858",
    G: "#507544", F: "#335630", J: "#245940",
    P: "#4e301d", D: "#b89b6b", C: "#9b9a90", K: "#876747",
  },
  spring: {
    O: "#1a4b73", L: "#58bdc7", R: "#6dd4cf", Q: "#b0f0e6",
    B: "#42705d", U: "#70533c", A: "#cbb284", S: "#b2b85f",
    G: "#5b8949", F: "#3b6534", J: "#2b6748",
    P: "#4c2e1c", D: "#ba9f73", C: "#a0a098", K: "#8c6c4c",
  },
  autumn: {
    O: "#1a3957", L: "#5094a2", R: "#63a9ae", Q: "#a0d4d2",
    B: "#425e50", U: "#644630", A: "#bf9f6f", S: "#c19448",
    G: "#796d38", F: "#83582f", J: "#345939",
    P: "#472918", D: "#b09264", C: "#969288", K: "#805e3f",
  },
  winter: {
    O: "#19385b", L: "#9bcde3", R: "#8bc0db", Q: "#d8f0fa",
    B: "#688c8f", U: "#66584e", A: "#b5a48c", S: "#c8c1ad",
    G: "#cad9ea", F: "#638191", J: "#355f50",
    P: "#443433", D: "#aa9982", C: "#8e9eb0", K: "#857566",
  },
};

export function createRng(seed) {
  let s = (Number(seed) || 1) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix, iy, seed) {
  let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function valueNoise2D(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);
  const v00 = hash2D(ix, iy, seed);
  const v10 = hash2D(ix + 1, iy, seed);
  const v01 = hash2D(ix, iy + 1, seed);
  const v11 = hash2D(ix + 1, iy + 1, seed);
  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fy);
}

function fbm2D(x, y, seed, octaves = 4, baseFreq = 0.085) {
  let sum = 0;
  let amp = 0.5;
  let freq = baseFreq;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, y * freq, seed + i * 1013) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return sum / norm;
}

export function vecToDir8(vx, vy) {
  const ang = Math.atan2(vy, vx); // 0 = East, pi/2 = South, -pi/2 = North
  const deg = ((ang * 180) / Math.PI + 360) % 360;
  if (deg >= 337.5 || deg < 22.5) return "right";
  if (deg < 67.5) return "down_right";
  if (deg < 112.5) return "down";
  if (deg < 157.5) return "down_left";
  if (deg < 202.5) return "left";
  if (deg < 247.5) return "up_left";
  if (deg < 292.5) return "up";
  return "up_right";
}

function isWaterCell(ch) {
  return ch === "O" || ch === "L" || ch === "R" || ch === "Q";
}

function isWalkableForHuman(base, over) {
  if (over === "K" || over === "C" || over === "D") return true;
  return base !== "O" && base !== "L" && base !== "R" && base !== "Q" && base !== "B";
}

function aStarPath(baseGrid, overGrid, mw, mh, start, goal) {
  const key = (x, y) => y * mw + x;
  const open = [{ x: start.x, y: start.y, f: 0 }];
  const gScore = new Float32Array(mw * mh).fill(1e9);
  const cameFrom = new Int32Array(mw * mh).fill(-1);
  const closed = new Uint8Array(mw * mh);

  const sKey = key(start.x, start.y);
  const gKey = key(goal.x, goal.y);
  gScore[sKey] = 0;

  const tileCost = (x, y) => {
    const ov = overGrid[y][x];
    if (ov === "C" || ov === "D" || ov === "K") return 0.45;
    const b = baseGrid[y][x];
    if (b === "G") return 1.0;
    if (b === "S") return 1.1;
    if (b === "A") return 1.25;
    if (b === "F") return 2.1;
    if (b === "U") return 2.7;
    if (b === "J") return 3.3;
    if (b === "R" || b === "Q") return 4.2; // Build wooden bridge across narrow river!
    if (b === "L") return 5.2; // Shallow strait boardwalk
    if (b === "B") return 5.6; // Swamp boardwalk
    return 999; // Deep sea impassable for road
  };

  const dirs = [
    [0, -1], [1, 0], [0, 1], [-1, 0],
  ];

  while (open.length) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    const ck = key(cur.x, cur.y);
    if (ck === gKey) {
      const path = [];
      let trace = ck;
      while (trace !== -1) {
        path.push({ x: trace % mw, y: Math.floor(trace / mw) });
        trace = cameFrom[trace];
      }
      return path.reverse();
    }
    if (closed[ck]) continue;
    closed[ck] = 1;

    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 1 || nx >= mw - 1 || ny < 1 || ny >= mh - 1) continue;
      const nk = key(nx, ny);
      if (closed[nk]) continue;
      const cost = tileCost(nx, ny);
      if (cost >= 900) continue;
      const tentative = gScore[ck] + cost;
      if (tentative < gScore[nk]) {
        cameFrom[nk] = ck;
        gScore[nk] = tentative;
        const h = Math.abs(nx - goal.x) + Math.abs(ny - goal.y);
        open.push({ x: nx, y: ny, f: tentative + h * 0.95 });
      }
    }
  }
  return null;
}

export function generateProceduralWorld(seed, mw = 44, mh = 28, archetype = "continent") {
  const cleanSeed = (Math.abs(Math.floor(Number(seed) || 202612)) % 999999) || 1337;
  const rng = createRng(cleanSeed);

  const elev = Array.from({ length: mh }, () => new Float32Array(mw));
  const moist = Array.from({ length: mh }, () => new Float32Array(mw));
  const temp = Array.from({ length: mh }, () => new Float32Array(mw));
  const baseGrid = Array.from({ length: mh }, () => Array(mw).fill("G"));
  const overGrid = Array.from({ length: mh }, () => Array(mw).fill(""));

  const ox = rng() * 120;
  const oy = rng() * 120;

  // 1. Domain-warped Multi-Octave Elevation, Moisture & Temperature fields
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const nx = (x / (mw - 1)) * 2 - 1;
      const ny = (y / (mh - 1)) * 2 - 1;
      const edgeDist = Math.hypot(nx * 0.95, ny * 1.05);

      // Gentle domain warp for curved natural coastlines, bays & woodland contours
      const wx = (fbm2D(x + ox, y + oy, cleanSeed + 17, 3, 0.065) - 0.5) * 6.5;
      const wy = (fbm2D(x + ox + 43, y + oy + 29, cleanSeed + 31, 3, 0.065) - 0.5) * 6.5;

      let e = fbm2D(x + ox + wx, y + oy + wy, cleanSeed + 101, 4, archetype === "archipelago" ? 0.105 : 0.072);
      if (archetype === "continent") {
        // Sweeping landmass framed by natural coastal waters along the edges
        const falloff = Math.max(0, edgeDist - 0.55) * 0.72;
        e = Math.max(0, Math.min(1, e + 0.16 - falloff));
      } else if (archetype === "archipelago") {
        const falloff = Math.max(0, edgeDist - 0.65) * 0.52;
        e = Math.max(0, Math.min(1, e - 0.02 - falloff));
      } else {
        // Lush inland forest & wetland valley with river channel depression
        const valleyDip = Math.exp(-Math.pow((nx + 0.25 * Math.sin(ny * 3.1)) * 2.1, 2)) * 0.14;
        e = Math.max(0, Math.min(1, e + 0.22 - valleyDip - Math.max(0, edgeDist - 0.85) * 0.35));
      }

      const m = fbm2D(x + ox * 0.7 + wx * 0.5, y + oy * 0.7 + wy * 0.5, cleanSeed + 307, 4, 0.062);
      // Warmth varies smoothly across latitude + noise so tropical/savanna & temperate regions cluster logically!
      const latWarm = (ny + 1) * 0.5;
      const t = Math.max(0, Math.min(1, 0.55 * fbm2D(x + ox, y + oy, cleanSeed + 509, 3, 0.05) + 0.45 * latWarm));

      elev[y][x] = e;
      moist[y][x] = m;
      temp[y][x] = t;

      // Ecological biome classification
      const swampElevMax = archetype === "valley" ? 0.58 : 0.525;
      const swampMoistMin = archetype === "valley" ? 0.56 : 0.59;
      if (e < 0.30) {
        baseGrid[y][x] = "O";
      } else if (e < 0.41) {
        baseGrid[y][x] = "L";
      } else if (e < 0.455 && m < 0.58) {
        baseGrid[y][x] = "A"; // Coastal sandy beach / alluvial bank
      } else if (e < swampElevMax && m > swampMoistMin) {
        baseGrid[y][x] = m > swampMoistMin + 0.065 ? "B" : "U"; // Lowland swamp basin & wet peat mud
      } else if (m > 0.57 && t > 0.51 && e >= 0.48) {
        baseGrid[y][x] = "J"; // Humid warm tropical jungle
      } else if (m > 0.49 && e >= 0.46) {
        baseGrid[y][x] = "F"; // Temperate mossy woodland
      } else if (m < 0.44 && t > 0.44) {
        baseGrid[y][x] = "S"; // Sun-baked golden savanna
      } else {
        baseGrid[y][x] = "G"; // Lush meadow plains
      }
    }
  }

  // 2. Cellular majority cleanup (1 pass removes stray 1-tile noise flecks while keeping organic coastlines)
  const copy = baseGrid.map((r) => [...r]);
  for (let y = 1; y < mh - 1; y++) {
    for (let x = 1; x < mw - 1; x++) {
      const cur = copy[y][x];
      const nbs = [copy[y - 1][x], copy[y + 1][x], copy[y][x - 1], copy[y][x + 1]];
      if (nbs.includes(cur)) continue;
      const counts = {};
      for (const n of nbs) counts[n] = (counts[n] || 0) + 1;
      let best = cur;
      let bestC = 0;
      for (const [k, c] of Object.entries(counts)) {
        if (c > bestC) { bestC = c; best = k; }
      }
      if (bestC >= 3) baseGrid[y][x] = best;
    }
  }

  // 3. Coastal Bathymetry Shelf Rule: Deep Sea (O) NEVER directly touches Land -> always buffered by Shallow Water (L)!
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      if (baseGrid[y][x] !== "O") continue;
      let touchesLand = false;
      for (let dy = -1; dy <= 1 && !touchesLand; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < mw && ny >= 0 && ny < mh && !isWaterCell(baseGrid[ny][nx])) {
            touchesLand = true;
            break;
          }
        }
      }
      if (touchesLand) baseGrid[y][x] = "L";
    }
  }

  // 4. Wetland Ecology Buffer: Swamp Bog (B) bordered naturally by Wet Mud (U) on low land edges
  for (let y = 1; y < mh - 1; y++) {
    for (let x = 1; x < mw - 1; x++) {
      if (baseGrid[y][x] !== "B") continue;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const nb = baseGrid[y + dy][x + dx];
        if (nb === "S" || nb === "A") {
          baseGrid[y + dy][x + dx] = "U";
        }
      }
    }
  }

  // 5. Real Downhill Procedural Rivers (R, Q) + Freshwater Lakes & Estuaries!
  const riverCandidates = [];
  for (let y = 3; y < mh - 3; y++) {
    for (let x = 3; x < mw - 3; x++) {
      if (!isWaterCell(baseGrid[y][x]) && elev[y][x] > 0.60) {
        riverCandidates.push({ x, y, e: elev[y][x] });
      }
    }
  }
  riverCandidates.sort((a, b) => b.e - a.e);

  const rivers = [];
  const targetRivers = mw >= 52 ? 3 : 2;
  const usedStarts = [];

  for (const cand of riverCandidates) {
    if (rivers.length >= targetRivers) break;
    if (usedStarts.some((p) => Math.hypot(p.x - cand.x, p.y - cand.y) < mw * 0.28)) continue;

    // Trace downhill path
    const path = [{ x: cand.x, y: cand.y }];
    const visited = new Set([`${cand.x},${cand.y}`]);
    let cx = cand.x;
    let cy = cand.y;
    let reachedWater = false;

    for (let step = 0; step < mw + mh; step++) {
      let best = null;
      let bestScore = elev[cy][cx] + 0.02;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 1 || nx >= mw - 1 || ny < 1 || ny >= mh - 1) continue;
        if (visited.has(`${nx},${ny}`)) continue;
        const ne = elev[ny][nx] + (rng() - 0.5) * 0.012;
        if (baseGrid[ny][nx] === "L" || baseGrid[ny][nx] === "O") {
          best = { x: nx, y: ny, water: true, drop: elev[cy][cx] - elev[ny][nx] };
          break;
        }
        if (ne < bestScore) {
          bestScore = ne;
          best = { x: nx, y: ny, water: false, drop: elev[cy][cx] - elev[ny][nx] };
        }
      }
      if (!best) break;
      visited.add(`${best.x},${best.y}`);
      if (best.water) {
        reachedWater = true;
        break;
      }
      path.push({ x: best.x, y: best.y, drop: best.drop });
      cx = best.x;
      cy = best.y;
    }

    if (path.length >= 4) {
      usedStarts.push(cand);
      rivers.push(path);
      for (let i = 0; i < path.length; i++) {
        const pt = path[i];
        baseGrid[pt.y][pt.x] = (i > 0 && i < path.length - 1 && (pt.drop || 0) > 0.045) ? "Q" : "R";
        // Deposit fertile alluvial sand near river mouth!
        if (i >= path.length - 2) {
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const ax = pt.x + dx;
            const ay = pt.y + dy;
            if (ax > 0 && ax < mw - 1 && ay > 0 && ay < mh - 1 && (baseGrid[ay][ax] === "G" || baseGrid[ay][ax] === "F") && rng() < 0.45) {
              baseGrid[ay][ax] = "A";
            }
          }
        }
      }
      // If a river terminates inland in a basin, carve a natural 2x2 mountain/valley freshwater lake!
      if (!reachedWater) {
        const end = path[path.length - 1];
        for (let dy = 0; dy <= 1; dy++) {
          for (let dx = 0; dx <= 1; dx++) {
            const lx = Math.min(mw - 2, end.x + dx);
            const ly = Math.min(mh - 2, end.y + dy);
            baseGrid[ly][lx] = "L";
          }
        }
      }
    }
  }

  // 6. Logical Human Settlements (Fertile Clearing near Freshwater -> Plaza + Farmlands + A* Roads & Bridges!)
  const hubCandidates = [];
  for (let y = 3; y < mh - 3; y++) {
    for (let x = 3; x < mw - 3; x++) {
      const b = baseGrid[y][x];
      if (b !== "G" && b !== "S") continue;
      let openLand = 0;
      let nearFreshWater = 0;
      let nearHazard = 0;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= mw || ny < 0 || ny >= mh) continue;
          const nb = baseGrid[ny][nx];
          const d = Math.hypot(dx, dy);
          if (d <= 2.2 && (nb === "G" || nb === "S" || nb === "A")) openLand++;
          if (d >= 1.5 && d <= 3.5 && (nb === "R" || nb === "L")) nearFreshWater++;
          if (d <= 1.5 && (nb === "O" || nb === "B")) nearHazard++;
        }
      }
      if (openLand >= 9 && nearHazard === 0) {
        const score = openLand * 2.0 + Math.min(6, nearFreshWater) * 3.5 + (b === "G" ? 4.0 : 1.0) + rng() * 1.5;
        hubCandidates.push({ x, y, score });
      }
    }
  }
  hubCandidates.sort((a, b) => b.score - a.score);

  const hubs = [];
  const targetHubs = mw >= 50 ? 3 : 2;
  for (const h of hubCandidates) {
    if (hubs.length >= targetHubs) break;
    if (hubs.some((p) => Math.hypot(p.x - h.x, p.y - h.y) < mw * 0.28)) continue;
    hubs.push({ x: h.x, y: h.y });

    // Small Cobblestone Square (2x2)
    for (let dy = 0; dy <= 1; dy++) {
      for (let dx = 0; dx <= 1; dx++) {
        const px = h.x + dx;
        const py = h.y + dy;
        if (px < mw - 1 && py < mh - 1 && !isWaterCell(baseGrid[py][px]) && baseGrid[py][px] !== "B") {
          overGrid[py][px] = "C";
        }
      }
    }

    // Nearby Plowed Farmland patch (2x2 or 3x2) on fertile Grass/Savanna/Sand!
    const farmOffsets = [[-3, 0], [3, 0], [0, -3], [0, 3], [-3, -2], [3, 2]];
    let farmsPlaced = 0;
    for (const [fx0, fy0] of farmOffsets) {
      if (farmsPlaced >= 2) break;
      const fx = h.x + fx0;
      const fy = h.y + fy0;
      let canFarm = true;
      for (let dy = 0; dy < 2 && canFarm; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const tx = fx + dx;
          const ty = fy + dy;
          if (tx < 2 || tx >= mw - 2 || ty < 2 || ty >= mh - 2) { canFarm = false; break; }
          const bb = baseGrid[ty][tx];
          if ((bb !== "G" && bb !== "S" && bb !== "A") || overGrid[ty][tx]) { canFarm = false; break; }
        }
      }
      if (canFarm) {
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) overGrid[fy + dy][fx + dx] = "P";
        }
        farmsPlaced++;
      }
    }
  }

  // Connect Settlement Hubs via A* Roads & Automatic Wooden Bridges over Rivers/Swamps!
  let bridgeCount = 0;
  for (let i = 0; i < hubs.length - 1; i++) {
    const path = aStarPath(baseGrid, overGrid, mw, mh, hubs[i], hubs[i + 1]);
    if (!path) continue;
    for (let k = 0; k < path.length; k++) {
      const pt = path[k];
      const b = baseGrid[pt.y][pt.x];
      if (isWaterCell(b) || b === "B" || b === "U") {
        if (overGrid[pt.y][pt.x] !== "K") bridgeCount++;
        overGrid[pt.y][pt.x] = "K";
      } else if (!overGrid[pt.y][pt.x] || overGrid[pt.y][pt.x] === "P") {
        const nearHub = hubs.some((h) => Math.hypot(h.x - pt.x, h.y - pt.y) <= 4.2);
        overGrid[pt.y][pt.x] = nearHub ? "C" : "D";
      }
    }
  }

  // Add a scenic dirt trail from Hub 0 toward nearest coastal beach or river landing
  if (hubs.length > 0) {
    let bestShore = null;
    let bestDist = 999;
    for (let y = 2; y < mh - 2; y++) {
      for (let x = 2; x < mw - 2; x++) {
        if (baseGrid[y][x] === "A") {
          const d = Math.hypot(x - hubs[0].x, y - hubs[0].y);
          if (d >= 5 && d < bestDist) { bestDist = d; bestShore = { x, y }; }
        }
      }
    }
    if (bestShore) {
      const trail = aStarPath(baseGrid, overGrid, mw, mh, hubs[0], bestShore);
      if (trail) {
        for (const pt of trail) {
          const b = baseGrid[pt.y][pt.x];
          if (isWaterCell(b) || b === "B" || b === "U") {
            if (overGrid[pt.y][pt.x] !== "K") bridgeCount++;
            overGrid[pt.y][pt.x] = "K";
          } else if (!overGrid[pt.y][pt.x]) {
            overGrid[pt.y][pt.x] = "D";
          }
        }
      }
    }
  }

  // Ecological Statistics
  const counts = {};
  for (let y = 0; y < mh; y++) {
    for (let x = 0; x < mw; x++) {
      const b = baseGrid[y][x];
      counts[b] = (counts[b] || 0) + 1;
    }
  }
  const total = mw * mh;
  const pct = (codes) => Math.round((codes.reduce((s, c) => s + (counts[c] || 0), 0) * 100) / total);

  const world = {
    seed: cleanSeed,
    mw,
    mh,
    archetype,
    baseGrid,
    overGrid,
    hubs,
    rivers,
    stats: {
      waterPct: pct(["O", "L", "R", "Q"]),
      plainsPct: pct(["G", "S", "A"]),
      forestPct: pct(["F", "J"]),
      swampPct: pct(["B", "U"]),
      riverCount: rivers.length,
      hubCount: hubs.length,
      bridgeCount,
    },
    entities: [],
  };

  world.entities = spawnWorldEntities(world, rng);
  return world;
}

// ---------------------------------------------------------------------------
// Living Autonomous Entities (chr001, chr002, crt003, crt004)
// ---------------------------------------------------------------------------

function collectTiles(world, pred) {
  const out = [];
  for (let y = 1; y < world.mh - 1; y++) {
    for (let x = 1; x < world.mw - 1; x++) {
      if (pred(world.baseGrid[y][x], world.overGrid[y][x], x, y)) out.push({ x, y });
    }
  }
  return out;
}

export function spawnWorldEntities(world, rng) {
  const entities = [];
  let nextId = 1;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  const roadTiles = collectTiles(world, (_b, o) => o === "C" || o === "D" || o === "K");
  const farmTiles = collectTiles(world, (_b, o) => o === "P");
  const safeLand = collectTiles(world, (b, o) => isWalkableForHuman(b, o));
  const openLand = collectTiles(world, (b, o) => (b === "G" || b === "S" || b === "A") && !o);
  const waterOrForest = collectTiles(world, (b) => b === "R" || b === "L" || b === "F" || b === "J");

  const areaScale = (world.mw * world.mh) / (44 * 28);
  const villagerCount = Math.max(12, Math.min(36, Math.round(20 * areaScale)));
  const dragonkinCount = Math.max(4, Math.min(12, Math.round(6 * areaScale)));
  const eastDragonCount = world.mw >= 50 ? 2 : 1;
  const fireDragonCount = world.mw >= 50 ? 2 : 1;

  // 1. Villagers (chr001_v1 — 4 clothing color variants)
  const chr1Variants = ["default", "blue_shirt", "cyan_dark", "silver_hair"];
  const vSpawns = roadTiles.length ? [...roadTiles, ...farmTiles] : safeLand;
  for (let i = 0; i < villagerCount && vSpawns.length; i++) {
    const sp = pick(vSpawns);
    entities.push({
      id: nextId++,
      kind: "chr001",
      assetKey: "chr001_v1",
      labelVi: "Cư dân",
      variantKey: chr1Variants[i % chr1Variants.length],
      x: sp.x * 16 + 4 + rng() * 8,
      y: sp.y * 16 + 4 + rng() * 8,
      vx: 0,
      vy: 0,
      tx: sp.x * 16 + 8,
      ty: sp.y * 16 + 8,
      speed: 11 + rng() * 4.5,
      dir: pick(["down", "down_left", "left", "right", "up_right", "down_right"]),
      action: "walk",
      stateTimer: 0.4 + rng() * 2.5,
      animAcc: rng() * 1000,
      altitude: 0,
      airborne: false,
      home: { x: sp.x, y: sp.y },
    });
  }

  // 2. Dragonkin Guardians / Scouts (chr002_v1 — 4 scale variants)
  const chr2Variants = ["default", "emerald_forest", "glacier_frost", "obsidian_gold"];
  const dkSpawns = roadTiles.length ? roadTiles : safeLand;
  for (let i = 0; i < dragonkinCount && dkSpawns.length; i++) {
    const sp = pick(dkSpawns);
    entities.push({
      id: nextId++,
      kind: "chr002",
      assetKey: "chr002_v1",
      labelVi: "Long Tộc",
      variantKey: chr2Variants[i % chr2Variants.length],
      x: sp.x * 16 + 8,
      y: sp.y * 16 + 8,
      vx: 0,
      vy: 0,
      tx: sp.x * 16 + 8,
      ty: sp.y * 16 + 8,
      speed: 14 + rng() * 4,
      dir: "down_left",
      action: "walk",
      stateTimer: 1.0 + rng() * 2.5,
      animAcc: rng() * 1000,
      altitude: 0,
      airborne: false,
      home: { x: sp.x, y: sp.y },
    });
  }

  // 3. Eastern Dragons (crt003_v1 — soaring gracefully over rivers, bays & forests!)
  const crt3Variants = ["default", "crimson_cloud", "imperial_gold"];
  for (let i = 0; i < eastDragonCount; i++) {
    const sp = waterOrForest.length ? pick(waterOrForest) : { x: Math.floor(world.mw / 2), y: Math.floor(world.mh / 2) };
    const ang = rng() * Math.PI * 2;
    entities.push({
      id: nextId++,
      kind: "crt003",
      assetKey: "crt003_v1",
      labelVi: "Thanh Long Phương Đông",
      variantKey: crt3Variants[i % crt3Variants.length],
      x: sp.x * 16 + 8,
      y: sp.y * 16 + 8,
      vx: Math.cos(ang) * 24,
      vy: Math.sin(ang) * 18,
      tx: (4 + rng() * (world.mw - 8)) * 16,
      ty: (4 + rng() * (world.mh - 8)) * 16,
      speed: 24 + rng() * 5,
      dir: vecToDir8(Math.cos(ang), Math.sin(ang)),
      action: "fly",
      stateTimer: 4 + rng() * 5,
      animAcc: rng() * 1000,
      altitude: 22,
      targetAltitude: 22,
      airborne: true,
    });
  }

  // 4. Western Fire Dragons (crt004_v1 — patrolling skies, periodically landing on clearings to roar/breathe fire!)
  const crt4Variants = ["default", "obsidian_volcanic", "imperial_gold"];
  for (let i = 0; i < fireDragonCount; i++) {
    const sp = openLand.length ? pick(openLand) : { x: Math.floor(world.mw * 0.7), y: Math.floor(world.mh * 0.4) };
    const ang = rng() * Math.PI * 2;
    entities.push({
      id: nextId++,
      kind: "crt004",
      assetKey: "crt004_v1",
      labelVi: "Rồng Lửa Phương Tây",
      variantKey: crt4Variants[i % crt4Variants.length],
      x: sp.x * 16 + 8,
      y: sp.y * 16 + 8,
      vx: Math.cos(ang) * 22,
      vy: Math.sin(ang) * 16,
      tx: (4 + rng() * (world.mw - 8)) * 16,
      ty: (4 + rng() * (world.mh - 8)) * 16,
      speed: 22 + rng() * 5,
      dir: vecToDir8(Math.cos(ang), Math.sin(ang)),
      action: "fly",
      stateTimer: 5 + rng() * 6,
      animAcc: rng() * 1000,
      altitude: 24,
      targetAltitude: 24,
      airborne: true,
    });
  }

  return entities;
}

// Chế độ thử tải của kho demo. Chỉ sinh trên ô đi được sau khi đặt nhà/cây.
export function populateDemo(world, count) {
  if (![1000, 100000].includes(count)) return;
  const models = world.entities.filter(e => e.kind === "chr001");
  const others = world.entities.filter(e => e.kind !== "chr001");
  const cells = collectTiles(world, (base, over, x, y) =>
    isWalkableForHuman(base, over) && !world.blockedCells.has(y * world.mw + x));
  if (!cells.length || !models.length) return;
  const rand = createRng(world.seed);
  const firstId = others.reduce((id,e) => Math.max(id, e.id + 1), 1);
  const people = Array.from({length:count}, (_,i) => {
    const home = cells[Math.floor(rand() * cells.length)];
    const x = home.x*16 + 2 + rand()*12, y = home.y*16 + 2 + rand()*12;
    return {...models[i % models.length], id:firstId+i, x, y, home, tx:x, ty:y,
      vx:0, vy:0, action:"idle", stateTimer:rand()*2.5, animAcc:rand()*1000};
  });
  world.entities = people.concat(others);
}

function pickLocalWalkTarget(world, ent) {
  const cx = Math.floor(ent.x / 16);
  const cy = Math.floor(ent.y / 16);
  const rad = ent.kind === "chr002" ? 6 : 4;
  // Địa hình demo cố định tới khi tạo lại bản đồ. Chia sẻ danh sách
  // đích theo ô và bán kính, vẫn tính trọng số về nhà cho từng người.
  const cache = world.walkTargets ??= new Map();
  const key = (cy * world.mw + cx) * 8 + rad;
  let candidates = cache.get(key);
  if (!candidates) {
    candidates = [];
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 1 || nx >= world.mw - 1 || ny < 1 || ny >= world.mh - 1) continue;
        const b = world.baseGrid[ny][nx];
        const o = world.overGrid[ny][nx];
        if (world.blockedCells?.has(ny * world.mw + nx) || !isWalkableForHuman(b, o)) continue;
        // Weight roads, bridges & farmlands strongly so villagers naturally stay active around settlements!
        let w = 1;
        if (o === "C" || o === "D" || o === "K") w = 5;
        else if (o === "P") w = 4;
        else if (b === "G" || b === "S") w = 2;
        candidates.push({ x: nx, y: ny, w });
      }
    }
    cache.set(key, candidates);
  }
  if (!candidates.length) return { x: ent.x, y: ent.y };
  let totalW = 0;
  const home = ent.home;
  for (const c of candidates) {
    const far = home && (c.x-home.x)**2 + (c.y-home.y)**2 > 81;
    totalW += far ? c.w * 0.25 : c.w;
  }
  let r = Math.random() * totalW;
  for (const c of candidates) {
    const far = home && (c.x-home.x)**2 + (c.y-home.y)**2 > 81;
    r -= far ? c.w * 0.25 : c.w;
    if (r <= 0) return { x: c.x * 16 + 4 + Math.random() * 8, y: c.y * 16 + 4 + Math.random() * 8 };
  }
  const last = candidates[candidates.length - 1];
  return { x: last.x * 16 + 8, y: last.y * 16 + 8 };
}

function segmentWalkable(world, x0, y0, x1, y1) {
  const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
  for (let i = 1; i <= steps; i++) {
    const px = x0 + ((x1 - x0) * i) / steps;
    const py = y0 + ((y1 - y0) * i) / steps;
    const tx = Math.floor(px / 16);
    const ty = Math.floor(py / 16);
    if (tx < 0 || tx >= world.mw || ty < 0 || ty >= world.mh) return false;
    if (world.blockedCells?.has(ty * world.mw + tx) || !isWalkableForHuman(world.baseGrid[ty][tx], world.overGrid[ty][tx])) return false;
  }
  return true;
}

export function updateWorldEntities(world, dtMs, speedMult = 1) {
  const dt = (dtMs / 1000) * speedMult;
  const maxX = (world.mw - 1.2) * 16;
  const maxY = (world.mh - 1.2) * 16;

  for (const e of world.entities) {
    e.animAcc += dtMs * speedMult;
    e.stateTimer -= dt;

    if (e.kind === "chr001" || e.kind === "chr002") {
      // Báo vận tốc thực cho khớp 3D, kể cả khi dừng hoặc bị chặn.
      if (dt <= 0) continue;
      const starting = !e.vx && !e.vy;
      e.vx = e.vy = 0;
      if (e.action === "walk" || e.action === "fly") {
        const dx = e.tx - e.x;
        const dy = e.ty - e.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 2.2 || e.stateTimer <= 0) {
          // Pause briefly or perform local activity (tending farm / flame_cast flourish)
          const cx = Math.max(0, Math.min(world.mw - 1, Math.floor(e.x / 16)));
          const cy = Math.max(0, Math.min(world.mh - 1, Math.floor(e.y / 16)));
          if (e.kind === "chr001" && world.overGrid[cy][cx] === "P" && Math.random() < 0.65) {
            e.action = "action";
            e.stateTimer = 1.6 + Math.random() * 1.4;
          } else if (e.kind === "chr002" && Math.random() < 0.28) {
            e.action = "flame_cast";
            e.stateTimer = 1.1 + Math.random() * 0.8;
          } else {
            e.action = "idle";
            e.stateTimer = 0.8 + Math.random() * 1.8;
          }
          e.airborne = false;
          e.altitude = 0;
        } else {
          const step = Math.min(dist, e.speed * dt);
          const nx = e.x + (dx / dist) * step;
          const ny = e.y + (dy / dist) * step;
          const ntx = Math.max(0, Math.min(world.mw - 1, Math.floor(nx / 16)));
          const nty = Math.max(0, Math.min(world.mh - 1, Math.floor(ny / 16)));
          if (e.action === "fly" || (!world.blockedCells?.has(nty * world.mw + ntx) && isWalkableForHuman(world.baseGrid[nty][ntx], world.overGrid[nty][ntx]))) {
            e.vx = (nx - e.x) / dt;
            e.vy = (ny - e.y) / dt;
            e.x = nx;
            e.y = ny;
            if (starting) e.dir = vecToDir8(dx, dy);
          } else {
            e.stateTimer = 0;
          }
        }
      } else if (e.stateTimer <= 0) {
        // Pick a new walkable nearby destination (or Dragonkin brief hover-fly!)
        let picked = null;
        for (let tries = 0; tries < 5; tries++) {
          const cand = pickLocalWalkTarget(world, e);
          if (segmentWalkable(world, e.x, e.y, cand.x, cand.y)) {
            picked = cand;
            break;
          }
        }
        if (picked) {
          e.tx = picked.x;
          e.ty = picked.y;
          e.action = e.kind === "chr002" && Math.random() < 0.20 ? "fly" : "walk";
          e.airborne = e.action === "fly";
          e.altitude = e.airborne ? 6 : 0;
          e.stateTimer = 4.5 + Math.random() * 3.0;
        } else {
          e.stateTimer = 1.0;
        }
      }
      continue;
    }

    // Dragons (crt003 Eastern Dragon & crt004 Western Fire Dragon)
    const targetAlt = e.airborne ? (e.kind === "crt003" ? 22 : 24) : 0;
    e.altitude += (targetAlt - e.altitude) * Math.min(1, dt * 2.4);

    if (e.action === "fly") {
      const dx = e.tx - e.x;
      const dy = e.ty - e.y;
      const dist = Math.hypot(dx, dy);

      // Gentle steering toward waypoint for majestic curved dragon flight!
      if (dist > 1) {
        const desiredVx = (dx / dist) * e.speed;
        const desiredVy = (dy / dist) * e.speed;
        const steer = Math.min(1, dt * 1.9);
        e.vx += (desiredVx - e.vx) * steer;
        e.vy += (desiredVy - e.vy) * steer;
      }
      e.x = Math.max(24, Math.min(maxX, e.x + e.vx * dt));
      e.y = Math.max(24, Math.min(maxY, e.y + e.vy * dt));
      if (Math.hypot(e.vx, e.vy) > 1.5) e.dir = vecToDir8(e.vx, e.vy);

      if (dist < 22 || e.stateTimer <= 0) {
        // Western Fire Dragon occasionally lands on open Savanna/Grass clearing to roar or breathe fire!
        const cx = Math.max(0, Math.min(world.mw - 1, Math.floor(e.x / 16)));
        const cy = Math.max(0, Math.min(world.mh - 1, Math.floor(e.y / 16)));
        const bHere = world.baseGrid[cy][cx];
        if (e.kind === "crt004" && (bHere === "S" || bHere === "G" || bHere === "A") && Math.random() < 0.45) {
          e.airborne = false;
          e.action = Math.random() < 0.5 ? "roar_flare" : "fire_breath";
          e.stateTimer = 2.4 + Math.random() * 1.4;
        } else {
          // Pick next scenic aerial waypoint (Eastern Dragon prefers rivers/bays/forests!)
          e.tx = (3 + Math.random() * (world.mw - 6)) * 16;
          e.ty = (3 + Math.random() * (world.mh - 6)) * 16;
          e.stateTimer = 5.0 + Math.random() * 5.0;
        }
      }
    } else {
      // Landed dragon (roar_flare / fire_breath / brief walk -> take off again!)
      if (e.stateTimer <= 0) {
        if (e.action === "roar_flare" || e.action === "fire_breath") {
          e.action = "idle";
          e.stateTimer = 1.2 + Math.random() * 1.0;
        } else {
          e.airborne = true;
          e.action = "fly";
          e.tx = (3 + Math.random() * (world.mw - 6)) * 16;
          e.ty = (3 + Math.random() * (world.mh - 6)) * 16;
          e.stateTimer = 6.0 + Math.random() * 5.0;
        }
      }
    }
  }
}
