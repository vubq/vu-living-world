import * as THREE from "../vendor/three.module.js";
import {profile, alongX, alongZ} from "./forms.js?v=30";
import {angleLerp, makePart} from "./joints.js?v=30";
import {clothing, shoulder, portrait} from "./villagers.js?v=35";

export function createHuman3D(entity, sharedMat, st, styleKey) {
  const boot = 0x38261a;
  const belt = 0x593a22;

  const hairStyle = entity.id % 4; // 0: short crop, 1: top bun, 2: braids/long, 3: cap/band

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const personHeight = st.role === "guard" ? 1.105 : st.role === "harvester" ? 0.969 : 1.03;
  body.scale.set(st.role === "carpenter" ? 1 : 0.947, personHeight, 0.963);

  // Đùi và cẳng chân giao nhau tại gối. Đế giày nằm trên y=0 khi đứng (bản v26).
  function leg(side) {
    const thigh = makePart([
      profile(0,0,[[-0.168,0.101,0.104,st.pants],[-0.125,0.122,0.126,st.pants],
        [-0.052,0.128,0.143,st.pants],[0.026,0.114,0.126,st.pants]]),
    ],sharedMat);
    thigh.name = side < 0 ? "leftThigh" : "rightThigh";
    thigh.position.set(side*0.067,0.292,0);
    const shin = makePart([
      profile(0,0,[[-0.134,0.094,0.108,boot],[-0.082,0.099,0.107,boot],
        [-0.046,0.114,0.117,0x754532],[-0.03,0.116,0.12,0x996243],[0.023,0.104,0.109,st.pants]]),
      profile(0,0.025,[[-0.146,0.111,0.176,0x291e1b],[-0.129,0.112,0.178,0x291e1b],
        [-0.105,0.107,0.16,boot],[-0.079,0.09,0.106,0x643c29,0,-0.022]]),
    ],sharedMat);
    shin.name = side < 0 ? "leftBoot" : "rightBoot";
    shin.position.y = -0.146;
    thigh.add(shin);
    thigh.userData.part = "Chân";
    body.add(thigh);
    return thigh;
  }
  const legL = leg(-1), legR = leg(1);

  const torsoBoxes = [
    profile(0,0,[[0.228,0.285,0.205,st.trim],[0.252,0.279,0.2,st.trim],
      [0.34,0.218,0.16,st.tunic],[0.445,0.26,0.181,st.tunic],
      [0.5,0.267,0.17,st.tunic],[0.53,0.144,0.131,st.trim]]),
    profile(0,0,[[0.50,0.132,0.118,st.skin],[0.589,0.104,0.104,st.skin]]),
    profile(0,0,[[0.303,0.253,0.192,belt],[0.349,0.24,0.177,belt]]),
    [0,0.325,0.096,0.052,0.038,0.017,0xf7b958],
    [0,0.325,0.106,0.031,0.021,0.008,belt],
    profile(0.108,0.063,[[0.26,0.063,0.046,0x573123],[0.28,0.079,0.075,0x885634],
      [0.324,0.078,0.077,0x885634],[0.337,0.074,0.077,0xb57840]],6),
    ...clothing(st),
  ];
  if (st.role === "villager" || st.role === "harvester") {
    torsoBoxes.push(profile(0,-0.112,[[0.318,0.152,0.074,belt],[0.35,0.188,0.12,0x784022],
      [0.439,0.19,0.115,0xb0793f],[0.482,0.176,0.101,0xd39b5b]]),
      [0,0.414,-0.172,0.03,0.087,0.014,belt],[0,0.399,-0.185,0.028,0.026,0.012,0xffbb5c]);
  }
  body.add(makePart(torsoBoxes, sharedMat));

  function arm(side) {
    const sleeve = makePart([
      ...shoulder(st,side),
      profile(0,0,[[-0.138,0.102,0.112,st.trim],[-0.111,0.101,0.103,st.trim],
        [-0.035,0.117,0.124,st.tunic],[0.01,0.101,0.105,st.tunic,-side*0.011],
        [0.032,0.052,0.081,st.tunic,-side*0.033]]),
    ],sharedMat);
    sleeve.position.set(side*0.152,0.486,0);
    sleeve.rotation.z = side*0.106;
    const parts = [
      profile(0,0,[[-0.133,0.048,0.064,st.skin],[-0.106,0.072,0.082,st.skin],
        [-0.079,0.066,0.074,st.skin],[-0.064,0.075,0.08,belt],[-0.033,0.078,0.083,0x975b38],
        [0.014,0.065,0.069,st.skin]],6),
      profile(-side*0.025,0.022,[[-0.11,0.03,0.036,st.skin],[-0.079,0.035,0.034,st.skin]],6),
    ];
    if (side > 0 && st.role === "carpenter") {
      parts.push(alongZ([[-0.064,0.033,0.033,belt,-0.097],[0.176,0.036,0.036,0x996035,-0.097]],6),
        alongX([[-0.093,0.021,0.042,0x85929a,-0.115,0.15],[-0.04,0.07,0.065,0x455666,-0.097,0.15],
          [0.056,0.073,0.075,0x74818b,-0.097,0.15],[0.079,0.064,0.068,0xadb2aa,-0.097,0.15]]));
    } else if (side > 0 && st.role === "harvester") {
      for (let i=-2;i<=2;i++) {
        parts.push(profile(0,0.02,[[-0.174,0.017,0.019,0xaf7b2a,-i*0.011],
          [-0.082,0.014,0.017,0xe0a634],[0.015,0.019,0.018,0xf5c453,i*0.019,0.06],
          [0.071,0.032,0.034,0xffda63,i*0.029,0.081],[0.104,0.006,0.006,0xffec96,i*0.036,0.097]],5));
      }
    } else if (side > 0 && st.role === "guard") {
      parts.push(profile(0,0.026,[[-0.312,0.029,0.029,belt,-0.035,-0.048],[-0.094,0.029,0.029,belt],[0.369,0.029,0.029,0x76432d,0.078,0.11],
        [0.396,0.046,0.046,0xeeb751,0.082,0.116],[0.446,0.07,0.039,0x788992,0.091,0.129],[0.56,0.003,0.003,0xe1e7db,0.11,0.156]],6));
    }
    const forearm = makePart(parts,sharedMat);
    forearm.position.y = -0.123;
    sleeve.add(forearm);
    sleeve.userData.part = "Cánh tay";
    body.add(sleeve);
    return sleeve;
  }
  const armL = arm(-1), armR = arm(1);

  // Expressive head + hair style
  const head = new THREE.Group();
  head.name = "head";
  head.position.set(0, 0.549, 0.012);
  const face = portrait(st,styleKey,hairStyle);
  head.add(makePart(face.parts,sharedMat));
  const eyes = makePart(face.eyes,sharedMat,false);
  eyes.position.y=0.106;
  head.add(eyes);
  head.userData.part = "Đầu";
  body.add(head);

  return {
    root,
    kind: "chr001",
    yaw: entity.id * 2.4,
    stride: entity.id * 1.7,
    phase: entity.id * 1.13,
    update(e, dtSec, groundY, elapsedSec) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.04) {
        this.yaw = angleLerp(this.yaw, Math.atan2(e.vx, e.vy), dtSec * 10);
      }
      root.position.set(wx, groundY, wz);
      root.rotation.y = this.yaw;

      // Vận tốc tính theo px/s, một đơn vị cảnh = 16 px.
      this.stride += spd * dtSec * (2 * Math.PI / (16 * 0.58));
      const t = this.stride;
      const blink=(elapsedSec+this.phase)%(3.21+0.19*(entity.id%4));
      eyes.scale.y=1-0.94*Math.max(0,1-Math.abs(blink-0.088)/0.088);
      const inhale=Math.sin(elapsedSec*2.4+this.phase);
      head.position.y=0.549+0.0028*inhale;
      head.rotation.z=0.037*Math.sin(elapsedSec*1.17+this.phase);
      armL.rotation.z=-0.136-0.019*inhale;
      armR.rotation.z=0.14+0.017*inhale;
      body.rotation.z = 0;
      const moving = spd > 0.06;
      const knee = moving ? 0.59 : 0;
      legL.children[0].rotation.x = knee * Math.max(0, -Math.cos(t)) ** 2;
      legR.children[0].rotation.x = knee * Math.max(0, Math.cos(t)) ** 2;
      armL.children[0].rotation.x = -0.24 - (moving ? 0.19 * Math.sin(t) : 0);
      armR.children[0].rotation.x = st.role === "guard" ? -0.06 :
        (e.action === "action" ? -0.56 : -0.32 + (moving ? 0.2 * Math.sin(t) : 0));
      head.rotation.x = 0;
      if (spd > 0.06) {
        const swing = Math.sin(t) * 0.52;
        legL.rotation.x = swing;
        legR.rotation.x = -swing;
        armL.rotation.x = -swing * 0.85;
        armR.rotation.x = swing * (st.role==="guard"?0.19:0.69);
        body.position.y = -0.027 * Math.sin(t) ** 2;
        body.rotation.z = Math.cos(t) * 0.045;
        head.rotation.x = Math.cos(t * 2) * 0.045;
        head.rotation.y = Math.sin(t * 0.5) * 0.08;
      } else if (e.action === "action") {
        const work = Math.sin(elapsedSec * 7.0 + this.phase);
        legL.rotation.x = 0;
        legR.rotation.x = 0;
        armR.rotation.x = -0.85 + work * 0.55;
        armL.rotation.x = -0.35 - work * 0.25;
        body.position.y = 0;
        head.rotation.x = 0.24 + work * 0.12;
        head.rotation.y = work * 0.14;
      } else {
        const breath = Math.sin(elapsedSec * 2.4 + this.phase);
        legL.rotation.x *= Math.exp(-18 * dtSec);
        legR.rotation.x *= Math.exp(-18 * dtSec);
        armL.rotation.x = breath * 0.06;
        armR.rotation.x = -breath * 0.06;
        body.position.y = 0;
        head.rotation.x = breath * 0.08;
        head.rotation.y = Math.sin(elapsedSec * 1.1 + this.phase) * 0.22;
      }
    },
  };
}
