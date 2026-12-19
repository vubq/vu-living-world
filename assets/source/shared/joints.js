import * as THREE from "../vendor/three.module.js";

import { mergeBoxes, profile, alongX, alongZ } from "./forms.js?v=30";

export function makePart(boxes, mat, castShadow = true) {
  const m = new THREE.Mesh(mergeBoxes(boxes), mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

export function makeGlowPart(boxes, colorHex) {
  const m = new THREE.Mesh(mergeBoxes(boxes), new THREE.MeshBasicMaterial({ color: colorHex }));
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}

export function angleLerp(cur, target, t) {
  let diff = ((target - cur + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * (1 - Math.exp(-t));
}
