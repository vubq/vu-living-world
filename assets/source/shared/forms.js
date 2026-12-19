import * as THREE from "../vendor/three.module.js";
// Ghép các tiết diện ngang. Mỗi hàng gồm cao độ, bề rộng, chiều sâu,
// màu của dải phía dưới, độ lệch tâm x và z (nếu có).
export function profile(x, z, rings, sides = 8) {
  return { x, z, rings, sides };
}

// Dọc thân và đuôi, hàng [z, rộng, cao, màu, tâm y, tâm x].
// Ngang cánh, hàng [x, cao, sâu, màu, tâm y, tâm z].
export function alongZ(rings, sides = 8) {
  return {axis:"z", rings, sides};
}
export function alongX(rings, sides = 8) {
  return {axis:"x", rings, sides};
}

function appendProfile({ x, z, rings, sides, axis }, positions, colors, normals, indices) {
  const color = new THREE.Color();
  const normal = new THREE.Vector3(), edge = new THREE.Vector3();
  function face(points, hex) {
    color.setHex(hex);
    const base = positions.length / 3;
    normal.subVectors(points[1], points[0]).cross(edge.subVectors(points[2], points[0])).normalize();
    for (const p of points) {
      positions.push(p.x, p.y, p.z);
      normals.push(normal.x, normal.y, normal.z);
      colors.push(color.r, color.g, color.b);
    }
    for (let i = 2; i < points.length; i++) indices.push(base, base + i - 1, base + i);
  }
  let prev;
  const radius = 0.5 / Math.cos(Math.PI / sides);
  for (const [y, width, depth, hex, dx = 0, dz = 0] of rings) {
    const ring = Array.from({length: sides}, (_, i) => {
      const a = (i + 0.5) * 2 * Math.PI / sides;
      const u = Math.cos(a) * radius * width, v = Math.sin(a) * radius * depth;
      // Xoay tiết diện, giữ chiều quấn mặt ngoài cho cả ba trục.
      if (axis === "z") return new THREE.Vector3(dz + u, dx - v, y);
      if (axis === "x") return new THREE.Vector3(y, dx - u, dz + v);
      return new THREE.Vector3(x + dx + u, y, z + dz + v);
    });
    if (!prev) face(ring, hex);
    else for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      face([prev[i], ring[i], ring[j], prev[j]], hex);
    }
    prev = ring;
  }
  face(prev.reverse(), rings.at(-1)[3]);
}

// Ghi lại khoảng chỉ mục của từng bộ phận trước khi gộp, không tăng số lệnh vẽ.
export function part(name, pieces) {
  for (const piece of pieces) piece.part = name;
  return pieces;
}

export function mergeBoxes(boxes, basePart = "") {
  const parts = [];
  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const tmpCol = new THREE.Color();
  const unitGeo = new THREE.BoxGeometry(1, 1, 1);
  const uPos = unitGeo.attributes.position;
  const uNorm = unitGeo.attributes.normal;
  const uIdx = unitGeo.index;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();

  let vertOffset = 0;
  for (const b of boxes) {
    const name = b.part || basePart;
    if (parts.at(-1)?.name !== name) {
      if (parts.length) parts.at(-1).end = indices.length;
      parts.push({name, start:indices.length});
    }
    if (b.rings) {
      appendProfile(b, positions, colors, normals, indices);
      vertOffset = positions.length / 3;
      continue;
    }
    const [cx, cy, cz, sx, sy, sz, hex, rx = 0, ry = 0, rz = 0] = b;
    tmpCol.setHex(hex);
    const hasRot = rx !== 0 || ry !== 0 || rz !== 0;
    if (hasRot) {
      euler.set(rx, ry, rz, "YXZ");
      q.setFromEuler(euler);
    }
    for (let i = 0; i < uPos.count; i++) {
      v.set(uPos.getX(i) * sx, uPos.getY(i) * sy, uPos.getZ(i) * sz);
      n.set(uNorm.getX(i), uNorm.getY(i), uNorm.getZ(i));
      if (hasRot) {
        v.applyQuaternion(q);
        n.applyQuaternion(q);
      }
      positions.push(v.x + cx, v.y + cy, v.z + cz);
      normals.push(n.x, n.y, n.z);
      colors.push(tmpCol.r, tmpCol.g, tmpCol.b);
    }
    for (let i = 0; i < uIdx.count; i++) {
      indices.push(uIdx.getX(i) + vertOffset);
    }
    vertOffset += uPos.count;
  }
  unitGeo.dispose();

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  if (parts.length > 1 || parts[0]?.name) {
    parts.at(-1).end = indices.length;
    geo.userData.parts = parts;
  }
  return geo;
}
