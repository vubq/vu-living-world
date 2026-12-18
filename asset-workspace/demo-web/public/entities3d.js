/**
 * VuLivingWorld — Articulated 3D-Pixelized Entities (Người, Long Tộc, Thanh Long, Rồng Lửa)
 * -----------------------------------------------------------------------------------------
 * Dựng hình khối voxel/low-poly nguyên tác khớp 100% ánh sáng Mặt Trời, bóng đổ 3D thời gian
 * thực, chu kỳ Ngày/Đêm (mắt/lửa phát sáng ban đêm) và bộ đệm pixel ảo Nearest-Neighbor của world3d.js.
 *
 * Tất cả mô hình đều hướng mặt tiến theo trục +Z cục bộ (rotation.y = atan2(vx, vz)).
 */
import * as THREE from "./vendor/three.module.js";

import { mergeBoxes, profile, alongX, alongZ } from "./forms.js?v=2";

import { clothing, shoulder, portrait } from "./villagers.js?v=2";

function makePart(boxes, mat, castShadow = true) {
  const m = new THREE.Mesh(mergeBoxes(boxes), mat);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

function makeGlowPart(boxes, colorHex) {
  const m = new THREE.Mesh(mergeBoxes(boxes), new THREE.MeshBasicMaterial({ color: colorHex }));
  m.castShadow = false;
  m.receiveShadow = false;
  return m;
}

function angleLerp(cur, target, t) {
  let diff = ((target - cur + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return cur + diff * (1 - Math.exp(-t));
}

// ===========================================================================
// 1. NGƯỜI THƯỜNG 3D-PIXELIZED (chr001) — Đa trang phục, tóc, vai trò & khớp đi bộ
// ===========================================================================
const HUMAN_STYLES = {
  default:     { tunic: 0x4e8c48, trim: 0x3b6938, pants: 0x524134, hair: 0x593a24, skin: 0xf1c296, role: "villager" },
  blue_shirt:  { tunic: 0x3c76a8, trim: 0x2c567c, pants: 0x473c33, hair: 0x3c281b, skin: 0xf0be90, role: "carpenter" },
  silver_hair: { tunic: 0xb6553c, trim: 0x8a3d29, pants: 0x453b34, hair: 0xd5dce4, skin: 0xeeb98c, role: "harvester" },
  cyan_dark:   { tunic: 0x387c84, trim: 0x275960, pants: 0x34343c, hair: 0x232028, skin: 0xe6b488, role: "guard" },
  linen_gold:  { tunic: 0xd4be8a, trim: 0xa88f5c, pants: 0x5d4736, hair: 0xc9923c, skin: 0xf3c69c, role: "villager" },
  indigo:      { tunic: 0x4b558c, trim: 0x353d69, pants: 0x3d3632, hair: 0x462d1e, skin: 0xedb98c, role: "carpenter" },
};

function createHuman3D(entity, sharedMat) {
  const extraKeys = ["default", "blue_shirt", "silver_hair", "cyan_dark", "linen_gold", "indigo"];
  const styleKey = HUMAN_STYLES[entity.variantKey]
    ? entity.variantKey
    : extraKeys[entity.id % extraKeys.length];
  const st = HUMAN_STYLES[styleKey] || HUMAN_STYLES.default;
  const boot = 0x38261a;
  const belt = 0x593a22;


  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const guard = st.role==="guard", field = st.role==="harvester", craft = st.role==="carpenter";
  const height = guard ? 1.051 : field ? 0.966 : craft ? 1.01 : 1;
  const build = guard ? 1.035 : field ? 0.91 : craft ? 1.026 : 0.959;
  body.scale.set(build,height,build);
  const spine = new THREE.Group();
  const hip = 0.399;
  const bone = 0.18;
  const sole = 0.044;
  const stance = (entity.id%2 ? 1 : -1) * (guard ? 0.039 : 0.024);
  const strideLength = 0.6;

  // Đùi, cẳng chân và ủng có ba trục riêng. Điểm neo cổ chân cách sàn
  // đúng một đế giày, kể cả khi đầu gối gập.
  function leg(side) {
    const thigh = makePart([
      profile(0,0,[[-0.201,0.062,0.071,st.pants],[-0.154,0.075,0.082,st.pants],
        [-0.06,0.089,0.105,st.pants],[0.026,0.091,0.103,st.pants]]),
      profile(0,0,[[-0.159,0.075,0.084,0x382d2f],[-0.143,0.08,0.088,0x58403a]]),
    ],sharedMat);
    thigh.name=side<0?"leftThigh":"rightThigh";
    thigh.position.x=side*0.048;
    const shin = makePart([
      profile(0,0,[[-0.198,0.061,0.063,boot],[-0.157,0.055,0.065,0x492e26],
        [-0.111,0.068,0.08,0x654031,0,-0.006],[-0.073,0.071,0.084,0x704331,0,-0.005],
        [-0.069,0.082,0.09,0x3c2824],[-0.048,0.082,0.091,guard?0x416079:0x955638],
        [-0.042,0.076,0.084,guard?0xe2a145:0xbc7f48],[0.017,0.067,0.078,st.pants]]),
      [side*0.033,-0.059,0.018,0.013,0.016,0.021,0xd99b4c],
      ...(guard?[profile(0,0.036,[[-0.142,0.025,0.016,0x354258],[-0.032,0.064,0.028,0x4d7282],
        [0.009,0.068,0.034,0x30475a],[0.028,0.018,0.013,0xba8648]],6)]:[]),
    ],sharedMat);
    shin.position.y=-bone;
    const foot=makePart([
      profile(0,0.029,[[-sole,0.072,0.139,0x241e23],[-0.031,0.073,0.136,0x331f1b],
        [-0.012,0.074,0.13,boot],[0.002,0.068,0.114,0x69402b,0,-0.012],
        [0.028,0.052,0.062,0x482b21,0,-0.028]]),
      [0,-0.01,0.046,0.069,0.009,0.021,0x9b6437,0.24],
    ],sharedMat);
    foot.name=side<0?"leftBoot":"rightBoot";
    foot.position.y=-bone;
    shin.add(foot);
    thigh.add(shin);
    body.add(thigh);
    return {thigh,shin,foot,side};
  }
  const legs=[leg(-1),leg(1)];
  spine.name="spine";
  body.add(spine);

  const torsoBoxes = [
    profile(0,0,[[0.228,0.285,0.205,st.trim],[0.252,0.279,0.2,st.trim],
      [0.34,0.206,0.153,st.tunic],[0.445,0.26,0.181,st.tunic],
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
  const torso=makePart(torsoBoxes,sharedMat);
  // Mốc eo của bộ trang phục giữ cố định theo hông.
  torso.position.y=-0.292;
  torso.scale.set(0.69,1,0.739);
  // Hai nửa vạt áo lướt theo đùi. Giữ nguyên các đỉnh từ thắt lưng
  // trở lên, không gắn cả vạt cứng vào một chân.
  const cloth = torso.geometry;
  const pos = cloth.attributes.position;
  cloth.morphTargetsRelative = true;
  cloth.morphAttributes.position = [-1,1].map(side=>{
    const delta = new Float32Array(pos.count*3);
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j), y=pos.getY(j), z=pos.getZ(j);
      const belowHip=Math.max(0,0.306-y);
      const weight=THREE.MathUtils.smoothstep(x*side,-0.079,0.079);
      if(z<-0.14 && guard)continue;
      delta[j*3+2]=belowHip*weight/torso.scale.z;
      delta[j*3+1]=belowHip*weight*0.12;
    }
    return new THREE.BufferAttribute(delta,3);
  });
  torso.updateMorphTargets();
  spine.add(torso);

  function arm(side) {
    const sleeve = makePart([
      ...shoulder(st,side),
      profile(0,0,[[-0.138,0.102,0.112,st.trim],[-0.111,0.101,0.103,st.trim],
        [-0.035,0.117,0.124,st.tunic],[0.01,0.101,0.105,st.tunic,-side*0.011],
        [0.032,0.052,0.081,st.tunic,-side*0.033]]),
    ],sharedMat);
    sleeve.scale.set(0.551,1.074,0.628);
    sleeve.position.set(side*0.098,0.191,0);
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
      parts.push(profile(0,0.026,[[-0.366,0.029,0.029,belt,-0.074,-0.097],[-0.094,0.029,0.029,belt],[0.36,0.029,0.029,0x76432d,0.125,0.156],
        [0.383,0.046,0.046,0xeeb751,0.131,0.165],[0.428,0.075,0.047,0x788992,0.144,0.183],[0.527,0.003,0.003,0xe1e7db,0.171,0.214]],6));
    }
    if(side>0 && guard){
      // Gù vải cuốn ngay dưới mũi giáo.
      parts.push(profile(0.126,0.173,[[0.223,0.008,0.015,0xf7b144,0.127,-0.044],
        [0.321,0.068,0.044,0xaf2329,0.057,-0.009],[0.365,0.064,0.057,0xe04a29]]));
    }
    const forearm = makePart(parts,sharedMat);
    forearm.position.y = -0.123;
    forearm.scale.set(1.135,1.054,1.157);
    sleeve.add(forearm);
    spine.add(sleeve);
    return sleeve;
  }
  const armL = arm(-1), armR = arm(1);

  // Expressive head + hair style
  const head = new THREE.Group();
  head.name="head";
  head.position.set(0,0.262,0.012);
  head.scale.set(0.637,0.724,0.667);
  const face = portrait(st,styleKey);
  head.add(makePart(face.parts,sharedMat));
  const eyes = makePart(face.eyes,sharedMat,false);
  eyes.position.y=0.106;
  head.add(eyes);
  spine.add(head);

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

      const moving=spd>0.06;
      const working=!moving && e.action==="action";
      const tau=2*Math.PI;
      this.stride=(this.stride+spd*dtSec*tau/(16*strideLength))%tau;
      const t=this.stride;
      const time=elapsedSec+this.phase;
      const breath=Math.sin(2.46*elapsedSec+this.phase);
      const work=working ? Math.sin(elapsedSec*6.6+this.phase) : 0;
      const blink=time%(3.21+0.19*(entity.id%4));
      eyes.scale.y=1-0.94*Math.max(0,1-Math.abs(blink-0.088)/0.088);
      // Khi dừng, hai chân hạ xuống dần. dt=0 giữ nguyên tư thế.
      this.walkWeight ??= moving ? 1 : 0;
      this.walkWeight += ((moving?1:0)-this.walkWeight)*(1-Math.exp(-dtSec*19));
      const walk=this.walkWeight;
      const swing=Math.sin(t)*walk, shift=Math.cos(t)*walk;
      // Mỗi nửa chu kỳ, chân trụ lùi đúng quãng đường thân tiến.
      // Độ cao hông theo chân trụ, hai đoạn xương bằng nhau giải bằng cosin.
      const travel=Math.asin(Math.sin(t))*strideLength/(tau*build);
      const hipY=hip+walk*(sole+Math.sqrt(4*bone*bone-travel*travel)-0.004-hip)
        -(working?0.019+work*0.012:0);
      const hipX=-0.014*shift+(1-walk)*(stance*0.31+breath*0.002);
      for(const {thigh,shin,foot,side} of legs){
        const lift=Math.max(0,side*Math.cos(t))**2*walk;
        const z=side*(travel*walk+stance*(1-walk));
        const y=hipY-sole-lift*0.066;
        const dx=side*(0.007+0.014*(1-walk))-hipX;
        const halfKnee=Math.acos(Math.min(1,Math.hypot(dx,y,z)/(2*bone)));
        thigh.position.set(hipX+side*0.048,hipY,0);
        thigh.rotation.order="ZXY";
        thigh.rotation.z=Math.atan2(dx,y);
        thigh.rotation.x=-Math.atan2(z,Math.hypot(y,dx))-halfKnee;
        shin.rotation.x=2*halfKnee;
        torso.morphTargetInfluences[side<0?0:1]=Math.max(0,-Math.sin(thigh.rotation.x));
        // Cổ chân bù góc cẳng chân để đế ủng đặt phẳng khi trụ.
        foot.rotation.order="XZY";
        foot.rotation.x=-thigh.rotation.x-shin.rotation.x+0.32*lift;
        foot.rotation.z=-thigh.rotation.z;
        foot.rotation.y=side*(0.058+0.128*(1-walk));
      }
      spine.position.set(hipX,hipY,0);
      spine.rotation.set(0.065*walk+(working?0.285+0.096*work:0.017+0.011*breath),
        0.129*swing+(1-walk)*(stance*3.8+0.025*breath),-hipX*1.95);
      head.position.y=0.262+0.0027*breath;
      head.rotation.x=working?0.103+0.079*work:-0.061-0.044*walk+0.031*breath;
      head.rotation.y=0.208*Math.sin(elapsedSec*1.08+this.phase)-spine.rotation.y*0.82;
      head.rotation.z=-spine.rotation.z*0.8+0.039*Math.sin(time*1.4);
      armL.rotation.z=-0.101-0.03*breath-0.044*walk;
      armR.rotation.z=0.129+0.018*breath+(guard?0.062:0);
      armL.rotation.x=working?-0.36-work*0.29:0.142-0.412*swing+breath*0.052;
      armR.rotation.x=working?-0.72+work*0.55:
        (guard?-0.192+0.062*swing:(field?0.084:0.139)+0.343*swing-0.039*breath);
      armL.children[0].rotation.x=working?-0.67:-0.277-0.156*swing;
      armR.children[0].rotation.x=guard?-0.255:working?-0.61:(field?-0.56:craft?-0.398:-0.33)+0.173*swing;
    },
  };
}

// ===========================================================================
// 2. LONG TỘC 3D-PIXELIZED (chr002) — Sừng cong, cánh rồng vỗ, đuôi vẫy, 3 hệ màu
// ===========================================================================
const DRAGONKIN_CLANS = {
  default:        { scale: 0xb63f34, dark: 0x7a2621, belly: 0xe6be6a, wing: 0xd96838, horn: 0xf2e3be, eye: 0xffd24a, cape: 0x8f2b28 },
  emerald_forest: { scale: 0x3b8f54, dark: 0x245c38, belly: 0xcde088, wing: 0x5bb870, horn: 0xf0e8c8, eye: 0xb8ff52, cape: 0x2b6b46 },
  glacier_frost:  { scale: 0x4586b8, dark: 0x29547d, belly: 0xd4eefc, wing: 0x72bce6, horn: 0xe8f6ff, eye: 0x7cf4ff, cape: 0x326290 },
  obsidian_gold:  { scale: 0x4a435c, dark: 0x2c2638, belly: 0xb096cc, wing: 0x7d5ca8, horn: 0xd8c89c, eye: 0xff9248, cape: 0x3c3050 },
};

function createDragonkin3D(entity, sharedMat) {
  const cl = DRAGONKIN_CLANS[entity.variantKey] || DRAGONKIN_CLANS.default;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const legs = [], arms = [];
  for (const side of [-1,1]) {
    const leg = makePart([
      profile(0,0,[[-0.28,0.122,0.182,cl.dark,0,0.035],[-0.24,0.139,0.195,cl.scale,0,0.03],
        [-0.207,0.094,0.111,cl.scale,0,-0.022],[-0.149,0.112,0.127,cl.dark,0,-0.006],
        [-0.1,0.152,0.162,cl.scale,0,0.021],[0.036,0.143,0.155,cl.dark]]),
      ...[-1,0,1].map(i=>alongZ([[0.079,0.042,0.05,cl.horn,-0.252,i*0.039],
        [0.157-Math.abs(i)*0.017,0.009,0.006,cl.horn,-0.275,i*0.05]],5)),
    ],sharedMat);
    leg.position.set(side*0.084,0.28,0);
    legs.push(leg);
    body.add(leg);
  }
  const [legL,legR] = legs;
  body.add(makePart([
    profile(0,0,[[0.232,0.275,0.198,cl.dark],[0.33,0.263,0.18,cl.dark],
      [0.465,0.339,0.241,cl.scale],[0.544,0.379,0.219,cl.scale],[0.631,0.168,0.163,cl.dark]]),
    ...[0,1,2,3].map(i=>profile(0,0.086+0.005*i,[
      [0.283+i*0.061,0.086+i*0.02,0.039,cl.belly],
      [0.338+i*0.061,0.137+i*0.025,0.078,cl.belly],
      [0.35+i*0.061,0.137+i*0.025,0.073,cl.dark]])),
    profile(0,-0.088,[[0.21,0.321,0.07,cl.dark,0,-0.106],[0.246,0.329,0.069,cl.belly,0,-0.099],
      [0.504,0.271,0.071,cl.cape,0,-0.014],[0.545,0.243,0.08,cl.dark]]),
  ],sharedMat));
  for (const side of [-1,1]) {
    const arm = makePart([
      profile(0,0,[[-0.27,0.063,0.078,cl.belly,0,0.053],[-0.225,0.096,0.101,cl.scale,0,0.04],
        [-0.199,0.091,0.101,cl.belly,0,0.023],[-0.142,0.115,0.124,cl.dark],
        [-0.098,0.092,0.105,cl.scale],[-0.023,0.135,0.132,cl.scale],
        [-0.014,0.162,0.168,cl.belly],[0.031,0.165,0.177,cl.dark],
        [0.069,0.082,0.091,cl.scale,-side*0.028]]),
    ],sharedMat);
    arm.position.set(side*0.193,0.534,0);
    arm.rotation.z=side*0.153;
    arms.push(arm);
    body.add(arm);
  }
  const [armL,armR] = arms;

  // Draconic head with snout, glowing clan eyes & twin swept-back curved horns
  const head = new THREE.Group();
  head.position.set(0, 0.60, 0);
  head.add(makePart([
    profile(0,0,[[0,0.18,0.16,cl.belly],[0.078,0.27,0.24,cl.scale],[0.183,0.29,0.24,cl.scale],[0.26,0.156,0.14,cl.dark]]),
    alongZ([[0.048,0.19,0.132,cl.belly,0.066],[0.154,0.174,0.081,cl.belly,0.055],
      [0.202,0.11,0.048,cl.belly,0.06]]),
    alongZ([[0.03,0.212,0.128,cl.scale,0.132],[0.153,0.174,0.081,cl.scale,0.111],
      [0.203,0.146,0.066,cl.scale,0.107],[0.217,0.119,0.04,cl.dark,0.104]]),
    ...[-1,1].flatMap(i=>[
      profile(i*0.087,-0.035,[[0.192,0.105,0.111,cl.dark],[0.244,0.089,0.094,cl.dark,i*0.017,-0.018],
        [0.328,0.048,0.062,cl.horn,i*0.045,-0.075],[0.381,0.008,0.009,cl.horn,i*0.052,-0.156]],6),
      [i*0.085,0.182,0.102,0.13,0.031,0.052,cl.dark,0,i*0.52,i*0.23],
      [i*0.046,0.142,0.178,0.022,0.015,0.022,cl.dark],
      alongZ([[-0.191,0.005,0.009,cl.belly,0.18,i*0.218],[-0.07,0.056,0.11,cl.scale,0.126,i*0.144],
        [0.023,0.068,0.059,cl.scale,0.104,i*0.11]],6),
    ]),
  ], sharedMat));
  head.add(makeGlowPart([-1,1].map(i=>[i*0.081,0.152,0.113,0.064,0.033,0.018,cl.eye,0,i*0.5,i*0.25]), cl.eye));
  body.add(head);

  // Khóa áo choàng và gờ cổ cùng bảng màu với màng cánh.
  body.add(makePart([
    profile(0,0,[[0.479,0.183,0.238,cl.dark],[0.552,0.349,0.278,cl.cape],
      [0.59,0.313,0.265,cl.wing],[0.615,0.251,0.194,cl.dark]]),
    [0,0.543,0.146,0.083,0.083,0.027,0xf1c35a,0,0,Math.PI/4],
    [0,0.543,0.165,0.041,0.041,0.017,cl.dark,0,0,Math.PI/4],
    ...[-1,1].flatMap(i=>[0,1].map(j=>profile(i*0.184,0.01-j*0.066,[
      [0.551,0.146,0.119,cl.dark],[0.591,0.138,0.103,cl.belly,i*0.032],
      [0.679-j*0.044,0.008,0.009,cl.horn,i*0.107,-0.04]],6))),
  ],sharedMat));

  // Bờ trên và dưới dùng chung tiết diện để cánh không hở khi gập.
  function wing(side) {
    const edge = [[0,0.016,-0.132],[0.137,0.16,-0.114],[0.255,0.217,-0.19],
      [0.335,0.194,-0.114],[0.43,0.13,-0.171],[0.46,0.099,-0.082],[0.551,-0.02,-0.076]];
    const shape = part => alongX(edge.map(([x,top,low])=>[
      side*x,part ? 0.042 : top-low,part ? 0.051 : 0.026,part ? cl.dark : cl.wing,
      part ? top : (low+top)/2,-x*0.22,
    ]).sort((a,b)=>a[0]-b[0]),4);
    const m = makePart([shape(false),shape(true),
      alongX(edge.map(([x,top,low])=>[side*x,0.021,0.038,cl.belly,low,-x*0.22]).sort((a,b)=>a[0]-b[0]),5),
      ...[2,4].map(index=>{
        const [x,top,low]=edge[index];
        return profile(side*x,-x*0.22,[[low-0.021,0.012,0.017,cl.dark],
          [top,0.032,0.052,cl.dark],[top+0.059,0.004,0.005,cl.horn,side*0.021]],5);
      })],sharedMat);
    m.position.set(side*0.085,0.525,-0.091);
    body.add(m);
    return m;
  }
  const wingL=wing(-1), wingR=wing(1);
  const tail1 = makePart([alongZ([[-0.25,0.081,0.081,cl.scale,-0.04],
    [-0.12,0.127,0.121,cl.scale,-0.027],[0.044,0.15,0.151,cl.dark]])],sharedMat);
  tail1.position.set(0,0.30,-0.11);
  const tail2 = makePart([alongZ([[-0.33,0.003,0.006,cl.belly,0.044],
    [-0.231,0.114,0.054,cl.wing,0.005],[-0.187,0.055,0.058,cl.dark],
    [0.034,0.093,0.094,cl.scale]])],sharedMat);
  tail2.position.set(0,-0.04,-0.22);
  tail1.add(tail2);
  body.add(tail1);

  return {
    root,
    kind: "chr002",
    yaw: entity.id * 2.4,
    stride: entity.id * 1.7,
    phase: entity.id * 1.71,
    update(e, dtSec, groundY, elapsedSec) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.04) {
        this.yaw = angleLerp(this.yaw, Math.atan2(e.vx, e.vy), dtSec * 9);
      }
      const flying = Boolean(e.airborne || (e.altitude || 0) > 2);
      const liftY = (e.altitude || 0) * 0.12 + (flying ? 0.55 : 0.0);
      root.position.set(wx, groundY + liftY, wz);
      root.rotation.y = this.yaw;

      if (!flying) this.stride += spd * dtSec * (2 * Math.PI / (16 * 0.60));
      const t = this.stride;
      head.rotation.x = 0;
      tail1.rotation.y = Math.sin(elapsedSec * 3.8 + this.phase) * 0.32;
      tail2.rotation.y = Math.sin(elapsedSec * 3.8 + this.phase - 0.8) * 0.42;

      if (flying) {
        // Powerful airborne wingbeat & aerodynamic forward lean!
        const flap = Math.sin(elapsedSec * 12.5 + this.phase);
        wingL.rotation.y = -0.25 - flap * 0.62;
        wingR.rotation.y = 0.25 + flap * 0.62;
        wingL.rotation.z = flap * 0.35;
        wingR.rotation.z = -flap * 0.35;
        body.rotation.x = 0.28;
        body.position.y = Math.sin(elapsedSec * 6.0 + this.phase) * 0.08;
        legL.rotation.x = 0.45;
        legR.rotation.x = 0.38;
        armL.rotation.x = -0.3;
        armR.rotation.x = -0.3;
      } else {
        body.rotation.x = 0;
        const flapIdle = Math.sin(elapsedSec * 2.8 + this.phase) * 0.10;
        wingL.rotation.y = -0.68 - flapIdle;
        wingR.rotation.y = 0.68 + flapIdle;
        wingL.rotation.z = 0;
        wingR.rotation.z = 0;
        if (spd > 0.06) {
          const swing = Math.sin(t) * 0.55;
          legL.rotation.x = swing;
          legR.rotation.x = -swing;
          armL.rotation.x = -swing * 0.7;
          armR.rotation.x = swing * 0.7;
          body.position.y = -0.03 * Math.sin(t) ** 2;
        } else {
          legL.rotation.x *= Math.exp(-18 * dtSec);
          legR.rotation.x *= Math.exp(-18 * dtSec);
          armL.rotation.x = -0.15;
          armR.rotation.x = -0.15;
          body.position.y = 0;
          head.rotation.x = Math.sin(elapsedSec * 2.5 + this.phase) * 0.09;
        }
      }
    },
  };
}

// ===========================================================================
// 3. THANH LONG PHƯƠNG ĐÔNG 3D-PIXELIZED (crt003) — 12 đốt thân uốn sóng sin thực!
// ===========================================================================
function createEasternDragon3D(entity, sharedMat) {
  const jade1 = 0x159e98;
  const jade2 = 0x18536a;
  const belly = 0xe8c45e;
  const fin   = 0xce3440;
  const gold  = 0xf4d366;

  const root = new THREE.Group();
  const NUM_SEGS = 12;
  const segs = [];

  // Segment 0: Iconic Eastern Dragon Head (long snout, golden antlers, whiskers, crimson mane, glowing eyes)
  const headGrp = new THREE.Group();
  headGrp.add(makePart([
    // Khóa trán, mào lửa, chòm râu dưới hàm.
    profile(0,0.168,[[0.108,0.058,0.073,gold],[0.196,0.146,0.102,gold],[0.275,0.034,0.067,gold,0,-0.085]],6),
    profile(0,0.216,[[0.133,0.012,0.018,jade2],[0.185,0.069,0.054,0x5ee6cb],
      [0.241,0.009,0.019,jade1,0,-0.034]],5),
    ...[-1,0,1].map(i=>alongZ([[-0.623,0.01,0.012,gold,0.398-i*i*0.087,i*0.131],
      [-0.41,0.109,0.126,0xeb6132,0.277,i*0.133],[-0.181,0.144,0.219,fin,0.231,i*0.108],
      [0.031,0.065,0.131,0x942936,0.18,i*0.069]],6)),
    ...[-1,0,1].map(i=>profile(i*0.066,0.356,[[-0.305+0.058*i*i,0.009,0.013,0xffefd2,0,-0.166],
      [-0.195,0.063,0.086,0xffe3a3,0,-0.048],[-0.119,0.084,0.073,gold]],6)),
    // Cranium & long muzzle (+Z forward)
    profile(0,0,[[-0.13,0.3,0.34,belly],[-0.012,0.43,0.45,jade1],[0.15,0.454,0.44,jade1],[0.225,0.24,0.23,jade2]]),
    profile(0,0.32,[[-0.115,0.217,0.26,belly],[-0.01,0.32,0.39,jade1],[0.084,0.274,0.34,jade1]]),
    ...[-1,1].flatMap(i=>[
      [i*0.169,0.095,0.186,0.147,0.097,0.061,0x103247,0,i*0.49,i*0.28],
      [i*0.153,0.147,0.211,0.181,0.039,0.062,gold,0,i*0.49,i*0.32],
      alongZ([[-0.161,0.014,0.01,0xfff3cc,0.263,i*0.37],[0.082,0.074,0.073,gold,0.195,i*0.256],
        [0.232,0.062,0.046,0xffefb6,0.132,i*0.11]],6),
      profile(0,0.391,[[-0.166,0.008,0.008,0xffeecc,0,0.023],
        [-0.033,0.043,0.04,0xfff8dc]].map(([y,w,h,c,dx,dz])=>[y,w,h,c,i*0.131,dz]),6),
      [i*0.082,0.105,0.465,0.053,0.047,0.062,0x173f40],
      // Bờm vút về phía gáy và sừng hươu phân nhánh.
      ...[-1,0,1].map(k=>alongZ([
        [-0.56+0.09*Math.abs(k),0.008,0.01,gold,0.16+k*0.179,i*(0.312-0.08*k)],
        [-0.313,0.138,0.161,fin,0.079+k*0.14,i*(0.234-0.044*k)],
        [-0.113,0.161,0.202,0xdf5934,0.05+k*0.111,i*(0.183-0.035*k)],
        [0.036,0.081,0.085,fin,0.05+k*0.087,i*0.17]],6)),
      profile(i*0.127,-0.073,[[0.146,0.101,0.106,0xac5129],[0.335,0.067,0.069,gold,i*0.064,-0.103],
        [0.419,0.042,0.039,gold,i*0.072,-0.227],[0.528,0.009,0.011,0xffecab,i*0.113,-0.315]],6),
      profile(i*0.181,-0.176,[[0.318,0.064,0.06,gold],[0.408,0.033,0.031,gold,i*0.051],
        [0.469,0.007,0.006,0xffe796,i*0.054,0.047]],5),
      alongZ([[-0.51,0.005,0.005,gold,0.029,i*0.531],[-0.226,0.019,0.022,gold,-0.087,i*0.435],
        [0.109,0.026,0.024,gold,-0.046,i*0.428],[0.303,0.032,0.027,gold,0.018,i*0.311],
        [0.409,0.039,0.036,gold,0.011,i*0.116]],5),
    ]),
    alongZ([[0.056,0.195,0.089,belly,-0.08],[0.313,0.261,0.071,belly,-0.119],[0.488,0.187,0.043,belly,-0.094]]),
    profile(0,0.445,[[0.038,0.263,0.109,jade2],[0.098,0.229,0.142,jade2],[0.119,0.134,0.103,jade1]]),
  ],sharedMat));
  headGrp.add(makeGlowPart([-1,1].map(i=>[i*0.166,0.101,0.211,0.096,0.043,0.041,gold,0,i*0.56,i*0.32]),0xffe664));
  root.add(headGrp);
  segs.push(headGrp);

  // Segments 1..10: Tapered serpentine scaled body + golden belly + crimson dorsal fins + 4 tucked clawed legs
  for (let i = 1; i < NUM_SEGS - 1; i++) {
    const t = i / (NUM_SEGS - 1);
    const r = 0.34 * (1.0 - t * 0.56);
    const len = 0.42;
    const boxes = [
      profile(0,0,[[-r*0.55,r*0.55,len*0.93,belly],[-r*0.31,r,len,belly],
        [0,r*1.18,len,jade2],[r*0.34,r,len,jade1],[r*0.51,r*0.6,len*0.92,0x44bbb0]]),
      // Nhiều phiến cong ôm mỗi đốt, mép dưới lồng vào đốt kế.
      alongZ([[-0.27,r*0.103,r*0.055,gold,r*0.864],[-0.163,r*0.213,r*0.316,0xf68b35,r*0.683],
        [0.015,r*0.418,r*0.406,fin,r*0.531],[0.188,r*0.265,r*0.143,0x9a2845,r*0.442]],6),
      ...[-1,1].flatMap(side=>[
        ...[0,1,2].map(k=>{
          const y=(k-1)*r*0.236, x=side*r*(k===1?0.55:0.477);
          return alongZ([[-0.222,0.016,0.018,0x99f4cf,y+r*0.104,x*1.04],
            [-0.103,r*0.168,r*0.307,k===2?0x5edbbe:k===1?0x27b695:0x398b92,y,x],
            [0.055,r*0.174,r*0.305,k===2?0x219697:k===1?0x126976:0x184760,y,x*0.951],
            [0.154,0.018,0.016,jade2,y,x*0.677]],6);
        }),
        alongZ([[-0.246,0.014,0.008,gold,r*0.427,side*r*0.733],
          [-0.065,r*0.213,r*0.081,0xffc559,r*0.362,side*r*0.467],
          [0.098,r*0.087,r*0.095,0xd3742c,r*0.271,side*r*0.341]],5),
      ]),
    ];
    // Front pair of clawed dragon legs at seg 3, hind pair at seg 7
    if (i === 3 || i === 7) {
      for (const s of [-1, 1]) {
        boxes.push(profile(s*r*0.572,0,[[-0.247,0.078,0.08,gold,s*0.089,0.051],
          [-0.213,0.133,0.152,gold,s*0.091,0.047],[-0.151,0.083,0.086,jade2,s*0.086,-0.038],
          [-0.067,0.131,0.126,jade1,s*0.058],[0.031,0.147,0.15,jade2,-s*0.022]],6));
        for (const j of [-1,0,1]) boxes.push(alongZ([[0.057,0.046,0.059,gold,-0.223,s*(r*0.572+0.089)+j*0.038],
          [0.201,0.006,0.007,0xffebae,-0.276,s*(r*0.572+0.089)+j*0.068]],5));
      }
    }
    const sg = new THREE.Group();
    sg.add(makePart(boxes, sharedMat));
    root.add(sg);
    segs.push(sg);
  }

  // Segment 11: Flowing crimson & gold tail plume!
  const tailGrp = new THREE.Group();
  tailGrp.add(makePart([
    alongZ([[-0.47,0.107,0.099,fin,0.023],[-0.1,0.15,0.147,jade1],[0.225,0.174,0.16,jade1]]),
    ...[-1,0,1].map(i=>alongZ([
      [-1.043+0.277*Math.abs(i),0.008,0.009,gold,0.242+i*0.241,i*0.246],
      [-0.532,0.142,0.169,0xff913f,0.106+i*0.106,i*0.068],
      [-0.31,0.118,0.165,fin,0.064+i*0.054,i*0.043],[-0.097,0.081,0.06,fin,0.037]],6)),
  ], sharedMat));
  root.add(tailGrp);
  segs.push(tailGrp);

  // Floating glowing Spirit Pearl orbiting gracefully in front of the Eastern Dragon!
  const pearl = makeGlowPart([profile(0,0,[-1.45,-0.85,-0.3,0.3,0.85,1.45].map(a=>[0.09*Math.sin(a),0.18*Math.cos(a),0.18*Math.cos(a),0xbefbf2]),10)], 0x9efcf0);
  root.add(pearl);

  // Subtle trailing spirit cloud voxels
  const trailClouds = [];
  for (let i = 0; i < 6; i++) {
    const c = makeGlowPart([profile(0,0,[[-0.052,0.066,0.076,0xd4f7f0],[0,0.193,0.16,0xd4f7f0],[0.058,0.091,0.08,0xd4f7f0]],6)], 0xd4f7f0);
    c.material.transparent = true;
    c.material.opacity = 0.55;
    root.add(c);
    trailClouds.push(c);
  }

  // Position history ring buffer so body segments slither smoothly along the real curved path!
  const history = [];
  const MAX_HIST = 96;

  return {
    root,
    kind: "crt003",
    head: headGrp,
    yaw: Math.atan2(entity.vx, entity.vy),
    phase: entity.id * 0.9,
    update(e, dtSec, groundY, elapsedSec) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.04) {
        this.yaw = angleLerp(this.yaw, Math.atan2(e.vx, e.vy), dtSec * 6.5);
      }
      const baseAlt = Math.max(2.1, (e.altitude || 12) * 0.15 + 1.1);
      const wy = groundY + baseAlt + Math.sin(elapsedSec * 3.6 + this.phase) * 0.28;

      // Seed history on first frame along backward tail vector
      if (!history.length || Math.hypot(wx - history[0].x, wz - history[0].z) > 1) {
        history.length = 0;
        const bx = -Math.sin(this.yaw), bz = -Math.cos(this.yaw);
        for (let k = 0; k < MAX_HIST; k++) {
          history.push(new THREE.Vector3(wx + bx * k * 0.09, wy, wz + bz * k * 0.09));
        }
      } else {
        // So với mốc cố định, không so với frame trước (bước nhỏ ở 60–120 Hz).
        const last = history[1];
        const moveD = Math.hypot(wx - last.x, wz - last.z);
        if (moveD >= 0.08) {
          history.unshift(new THREE.Vector3(wx, wy, wz));
          if (history.length > MAX_HIST) history.pop();
        } else {
          last.set(wx, wy, wz);
        }
      }

      // Walk along recorded flight path at fixed arc-length spacing + traveling sinusoidal wave!
      const segSpacing = 0.32;
      let hIdx = 0;
      let accDist = 0;
      let prevPt = history[0];
      const segPts = [new THREE.Vector3(wx, wy, wz)];

      for (let s = 1; s < NUM_SEGS; s++) {
        const targetDist = s * segSpacing;
        while (hIdx + 1 < history.length) {
          const nxt = history[hIdx + 1];
          const d = prevPt.distanceTo(nxt);
          if (accDist + d >= targetDist) {
            const frac = (targetDist - accDist) / Math.max(0.0001, d);
            const pt = new THREE.Vector3().lerpVectors(prevPt, nxt, frac);
            segPts.push(pt);
            break;
          }
          accDist += d;
          prevPt = nxt;
          hIdx++;
        }
        if (segPts.length <= s) {
          const back = segPts[segPts.length - 1];
          segPts.push(new THREE.Vector3(back.x - Math.sin(this.yaw) * segSpacing, back.y, back.z - Math.cos(this.yaw) * segSpacing));
        }
      }

      for (let s = 0; s < NUM_SEGS; s++) {
        const p = segPts[s];
        const waveY = Math.sin(elapsedSec * 4.4 - s * 0.58 + this.phase) * 0.18 * (s > 0 ? 1 : 0.3);
        const waveSide = Math.cos(elapsedSec * 3.4 - s * 0.62 + this.phase) * 0.14 * (s / NUM_SEGS);
        const perpX = Math.cos(this.yaw), perpZ = -Math.sin(this.yaw);
        segs[s].position.set(p.x + perpX * waveSide, p.y + waveY, p.z + perpZ * waveSide);

        if (s === 0) {
          segs[0].rotation.set(Math.cos(elapsedSec * 3.6 + this.phase) * 0.14, this.yaw, 0);
        } else {
          const joint = segs[s].position;
          const prev = segs[s - 1].position;
          joint.sub(prev).clampLength(0.29, segSpacing).add(prev);
          segs[s].lookAt(prev);
        }
      }

      // Orbit glowing spirit pearl slightly ahead of dragon's nose
      const pAng = elapsedSec * 2.2 + this.phase;
      pearl.position.set(
        segs[0].position.x + Math.sin(this.yaw) * 0.72 + Math.cos(pAng) * 0.18,
        segs[0].position.y + 0.12 + Math.sin(pAng * 1.3) * 0.14,
        segs[0].position.z + Math.cos(this.yaw) * 0.72 + Math.sin(pAng) * 0.18
      );

      // Drift trailing sky cloud puffs along segments 3..11
      for (let i = 0; i < trailClouds.length; i++) {
        const si = Math.min(NUM_SEGS - 1, 2 + i * 2);
        const cOff = (elapsedSec * 1.4 + i * 0.5) % 1.0;
        trailClouds[i].position.set(
          segs[si].position.x + Math.sin(i * 2.3 + elapsedSec) * 0.25,
          segs[si].position.y - 0.16 - cOff * 0.25,
          segs[si].position.z + Math.cos(i * 1.9 + elapsedSec) * 0.25
        );
        trailClouds[i].scale.setScalar(1.1 - cOff * 0.5);
      }
    },
  };
}

// ===========================================================================
// 4. RỒNG LỬA PHƯƠNG TÂY 3D-PIXELIZED (crt004) — Cánh 2 khớp, hàm gầm phun lửa + PointLight!
// ===========================================================================
function createWesternDragon3D(entity, sharedMat) {
  const red1  = 0xbe2733;
  const red2  = 0x771c32;
  const dark  = 0x331d36;
  const belly = 0xe3a84c;
  const memb  = 0xeb7331;
  const horn  = 0xf0dfba;

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  // Thân liền từ gốc đuôi đến vai, giáp bụng ôm theo lồng ngực.
  body.add(makePart([
    alongZ([[-0.77,0.376,0.359,red2,0.723],[-0.47,0.72,0.617,red1,0.71],
      [-0.19,0.717,0.688,red1,0.742],[0.23,0.884,0.767,red1,0.755],
      [0.442,0.92,0.77,red1,0.799],[0.649,0.695,0.607,red1,0.842],[0.793,0.444,0.431,red2,0.905]],12),
    ...[-0.43,-0.24,-0.05,0.14,0.33,0.52].map((z,i)=>profile(0,z,[
      [0.365+Math.pow(i-2,2)*0.009,0.15,0.15,belly],
      [0.48+Math.pow(i-2,2)*0.01,0.525,0.276,belly],[0.58,0.55,0.19,0xcd722a]])),
    ...[-1,1].flatMap(i=>Array.from({length:6},(_,j)=>{
      const z=0.565-j*0.197, x=i*(0.344-j*0.012),y=1.011-0.025*j;
      return alongZ([[z-0.356,0.019,0.017,dark,y+0.015,x*1.187],
        [z-0.172,0.182,0.249,0x70233a,y-0.03,x],
        [z-0.128,0.177,0.266,0xf57a39,y-0.04,x],
        [z+0.057,0.119,0.156,0x972536,y-0.12,x*0.918]],6);
    })),
    ...[-0.565,-0.33,-0.085,0.161,0.404].map((z,i)=>{
      const y=0.964+0.053*i;
      return profile(0,z,[[y-0.12,0.135,0.225,dark],[y+0.069,0.114,0.173,dark,0,-0.033],
        [y+0.188,0.055,0.087,0xd7512c,0,-0.095],[y+0.271,0.009,0.016,0xffb548,0,-0.165]],6);
    }),
  ],sharedMat));

  // 4 Muscular Clawed Legs (pivoted at shoulders/hips)
  const legs = [];
  const legSpecs = [
    [-0.42, 0.62, 0.44, true],
    [0.42,  0.62, 0.44, true],
    [-0.40, 0.62, -0.44, false],
    [0.40,  0.62, -0.44, false],
  ];
  for (const [lx, ly, lz, isFront] of legSpecs) {
    const lg = new THREE.Group();
    lg.position.set(lx, ly, lz);
    lg.add(makePart([
      profile(0,0,[[-0.551,0.143,0.163,dark,0,0.039],[-0.411,0.152,0.177,red2,0,-0.053],
        [-0.263,0.22,0.256,red1,0,isFront?-0.064:0.064],[-0.084,0.306,0.358,red1],
        [0.082,0.284,0.352,red2,-lx*0.12],[0.177,0.108,0.164,red1,-lx*0.29]]),
      profile(0,0.107,[[-0.62,0.237,0.266,dark],[-0.558,0.25,0.28,red2],
        [-0.482,0.162,0.169,red1,0,-0.075]]),
      ...[-1,0,1].map(k=>alongZ([[0.155,0.087,0.108,red2,-0.565,0.071*k],
        [0.246,0.067,0.086,horn,-0.557,0.082*k],[0.352-0.038*Math.abs(k),0.008,0.01,horn,-0.615,0.099*k]],6)),
    ], sharedMat));
    body.add(lg);
    legs.push(lg);
  }

  // Articulated Neck + Fierce Horned Head + Hinged Roaring Jaw
  const neck = new THREE.Group();
  neck.position.set(0, 0.96, 0.56);
  neck.add(makePart([
    profile(0,0,[[-0.214,0.625,0.549,red2],[0.004,0.594,0.553,red1,0,0.105],
      [0.216,0.424,0.411,red1,0,0.253],[0.356,0.32,0.334,red1,0,0.402]]),
    profile(0,0,[[-0.27,0.188,0.123,belly,0,0.152],[-0.064,0.37,0.164,belly,0,0.31],
      [0.176,0.273,0.121,belly,0,0.408],[0.294,0.177,0.102,belly,0,0.453]]),
    profile(0,0,[[0.132,0.132,0.182,dark],[0.334,0.129,0.193,dark,0,0.071],
      [0.481,0.011,0.01,red2,0,-0.023]],6),
  ],sharedMat));

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.34, 0.44);
  headGrp.add(makePart([
    profile(0,0.08,[[-0.10,0.34,0.36,red2],[0.06,0.51,0.47,red1],[0.19,0.46,0.44,red1],[0.28,0.25,0.24,red2]]),
    profile(0,0.42,[[-0.053,0.33,0.39,red2],[0.104,0.384,0.41,red1],[0.17,0.256,0.36,red1]]),
    ...[-1,1].flatMap(i=>[
      ...[0,1,2].map(j=>alongZ([
        [-0.47+j*0.068,0.008,0.009,horn,0.27-j*0.181,i*(0.461-j*0.016)],
        [-0.259,0.057,0.109,0xfe8a37,0.211-j*0.133,i*0.354],
        [-0.057,0.141,0.189,red2,0.157-j*0.092,i*0.27],
        [0.146,0.086,0.109,red1,0.134-j*0.055,i*0.196]],6)),
      [i*0.112,0.193,0.55,0.047,0.033,0.076,dark,0,i*0.3],
      [i*0.181,0.118,0.242,0.157,0.113,0.062,dark,0,i*0.6,i*0.35],
      ...[0,1,2].map(j=>profile(0,0.44-0.081*j,[[-0.088,0.004,0.005,horn,i*0.152],
        [-0.023,0.039,0.028,horn,i*0.145]],5)),
      [i*0.178,0.213,0.249,0.181,0.048,0.11,red2,0,i*0.33,i*0.31],

    ]), // Fierce upper snout
    profile(0,0.06,[[0.193,0.158,0.235,red2],[0.304,0.109,0.174,dark,0,-0.045],
      [0.405,0.019,0.019,0xffb454,0,-0.171]],6),
    alongZ([[0.399,0.208,0.076,red2,0.133],[0.521,0.327,0.106,red2,0.146],
      [0.621,0.232,0.092,0x97313a,0.124]]),
    ...[-1,1].flatMap(i=>[
      profile(i*0.145,-0.042,[[0.132,0.179,0.166,red2],[0.257,0.139,0.145,dark,i*0.039,-0.079],
        [0.347,0.103,0.102,horn,i*0.097,-0.177],[0.428,0.062,0.072,horn,i*0.12,-0.303],
        [0.513,0.007,0.009,0xffebbf,i*0.132,-0.421]],7),
      alongZ([[-0.312,0.01,0.012,dark,0.105,i*0.375],[-0.092,0.122,0.246,red2,0.09,i*0.25],
        [0.148,0.115,0.135,red1,0.063,i*0.18]],6),
      profile(i*0.142,0.523,[[-0.137,0.011,0.009,horn],[-0.023,0.052,0.063,horn]]),
    ]),
  ], sharedMat));
  headGrp.add(makeGlowPart([-1,1].map(i=>[i*0.194,0.126,0.268,0.111,0.043,0.047,0xffe44a,0,i*0.55,i*0.35]),0xffe44a));

  // Hinged Lower Jaw (opens wide during roar!)
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.06, 0.14);
  jaw.add(makePart([
    alongZ([[-0.041,0.271,0.152,red2,-0.021],[0.23,0.316,0.118,red2,-0.054],[0.449,0.248,0.083,red2,-0.031]]),
    [-0.12, 0.02, 0.36, 0.05, 0.08, 0.05, horn],
    [0.12,  0.02, 0.36, 0.05, 0.08, 0.05, horn],
  ], sharedMat));
  headGrp.add(jaw);
  neck.add(headGrp);
  body.add(neck);

  // 2 Huge Multi-Jointed Bat-Like Dragon Wings (Inner Arm + Outer Wingtip Camber!)
  const makeWing = (side) => {
    const inner = new THREE.Group();
    inner.position.set(side*0.319,1.0,0.22);
    // Hàng tiết diện gồm vị trí, cao độ, mép trước và sau. Hai nửa
    // cùng nằm trên trục z tại cổ tay để cánh gập không tách màng.
    const wrist = [1.10,0,0,-1.29];
    const innerEdge = [[0,0,0,-0.853],[0.21,0.02,0.021,-0.711],
      [0.439,0.028,0.064,-0.816],[0.571,0.024,0.078,-1.164],
      [0.725,0.021,0.086,-0.965],[0.911,0.014,0.06,-0.986],wrist];
    const outerEdge = [[0,...wrist.slice(1)],[0.151,0.017,-0.002,-1.036],
      [0.311,0.033,-0.025,-0.941],[0.524,0.046,-0.082,-0.963],[0.73,0.059,-0.167,-1.247],
      [0.821,0.061,-0.215,-0.922],[0.931,0.054,-0.287,-0.806],
      [1.101,0.036,-0.435,-0.751],[1.323,-0.009,-0.753,-0.863]];
    function panel(edge,outer) {
      const section = (fn,n) => alongX(edge.map(([x,y,front,back])=>
        [side*x,...fn(x,y,front,back)]).sort((a,b)=>a[0]-b[0]),n);
      return [
        // Dải màu nóng ở giữa, chuyển sang đỏ sẫm dọc xương và viền cánh.
        ...[memb,0xfa993b,0xffba51,0xe6572b,0xae2931].map((c,j)=>
          section((x,y,f,b)=>{
            const seam=[0,0.29,0.604,0.781,0.91,1];
            const a=seam[j],d=seam[j+1];
            return [0.033,(f-b)*(d-a),c,y,f-(f-b)*(a+d)*0.5];
          },4)),
        section((x,y,f,b)=>[0.041,0.047,red2,y,b],4),
        section((x,y,f)=>{
          const r = outer ? 0.135-0.085*x : 0.178-0.04*x;
          return [r,r*1.17,red2,y+0.015,f];
        },8),
      ];
    }
    // Gân cánh đi từ cổ tay tới các đỉnh nhọn ở mép sau.
    const outerJoint=side*1.1;
    const rib = (base,tip,mid,height) => alongZ([
      [tip,0.03,0.037,red2,height,side*base],
      [tip*0.52,0.062,0.076,red1,height+0.013,side*mid],
      [0,0.103,0.114,red2,0.018,outerJoint],
    ],6);
    inner.add(makePart([
      ...[-1,0,1].map(j=>profile(outerJoint,-0.013,[[0,0.106,0.09,dark,side*j*0.052],
        [0.136,0.084,0.073,0xb4372a,side*j*0.095,0.056],
        [0.294-0.102*j*j,0.01,0.009,horn,side*j*0.17,0.16]],6)),
      ...panel(innerEdge,false),rib(0.571,-1.164,0.843,0.024),
      rib(1.10,-1.29,1.1,0),
      profile(outerJoint,0,[[0,0.131,0.139,dark],[0.126,0.108,0.107,horn,0,0.078],
        [0.194,0.013,0.011,horn,0,0.211]],6),
    ],sharedMat));
    const outer = new THREE.Group();
    outer.position.set(outerJoint,0,0);
    outer.add(makePart([
      ...panel(outerEdge,true),
      alongZ([[-1.247,0.031,0.029,red2,0.059,side*0.73],[-0.764,0.064,0.076,red1,0.054,side*0.491],
        [0,0.106,0.108,red2,0.018,0]],6),
      alongX([[0,0.085,0.095,red2,0,0],[side*0.691,0.071,0.065,red1,0.055,-0.388],
        [side*1.323,0.035,0.036,dark,0,-0.864]].sort((a,b)=>a[0]-b[0]),6),
    ],sharedMat));
    inner.add(outer);
    body.add(inner);
    return { inner, outer };
  };
  const wingL = makeWing(-1);
  const wingR = makeWing(1);

  // 4-Segment Articulated Spiked Tail
  const tailSegs = [];
  let tailParent = body;
  for (let i = 0; i < 4; i++) {
    const tg = new THREE.Group();
    tg.position.set(0, i === 0 ? 0.72 : -0.04, i === 0 ? -0.60 : -0.44);
    const w = 0.38 - i * 0.075;
    const boxes = [
      alongZ([[-0.487,w-0.057,(w-0.057)*0.9,red2,-0.042],[-0.369,w-0.041,w*0.85,red1,-0.034],
        [-0.094,w,w*0.93,red1,-0.011],[0.049,w+0.012,w,red1]]),
      profile(0,-0.225,[[w*0.23,0.081,0.216,dark],[w*0.491,0.083,0.129,dark],
        [w*0.51+0.106,0.009,0.01,red2,0,-0.111]],6),
    ];
    if (i === 3) {
      boxes.push(alongZ([[-0.86,0.014,0.013,dark,0.063],[-0.558,0.346,0.078,red2,-0.02],
        [-0.477,0.238,0.096,dark,-0.038],[-0.362,0.082,0.096,dark,-0.04]],6));
    }
    tg.add(makePart(boxes, sharedMat));
    tailParent.add(tg);
    tailParent = tg;
    tailSegs.push(tg);
  }

  // Real-time Fire Breath Particle Pool + Dynamic Orange PointLight!
  const fireParticles = [];
  const fireColors = [0xfff282, 0xffa632, 0xf24e24];
  for (let i = 0; i < 12; i++) {
    const fm = makeGlowPart([alongZ([[-0.246,0.044,0.049,0xffffff],[-0.012,0.304,0.216,0xffefcb],
      [0.161,0.146,0.132,0xffdb8c,0.056],[0.301,0.009,0.009,0xffb957,0.13]],6)],fireColors[i % 3]);
    fm.visible = false;
    headGrp.add(fm);
    fireParticles.push({ mesh: fm, idx: i });
  }
  const fireLight = new THREE.PointLight(0xff7e26, 0, 8.5, 1.5);
  fireLight.position.set(0, 0.0, 0.95);
  headGrp.add(fireLight);

  return {
    root,
    kind: "crt004",
    yaw: Math.PI * 0.25,
    phase: entity.id * 1.3,
    update(e, dtSec, groundY, elapsedSec) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.04) {
        this.yaw = angleLerp(this.yaw, Math.atan2(e.vx, e.vy), dtSec * 5.5);
      }
      const flying = Boolean(e.airborne || (e.altitude || 0) > 2);
      const liftY = (e.altitude || 0) * (0.14 + 0.85 / 24);
      root.position.set(wx, groundY + liftY, wz);
      root.rotation.y = this.yaw;

      const roaring = e.action === "roar_flare" || e.action === "fire_breath" || e.action === "flame_cast";

      // Tail sinusoidal sway
      tailSegs.forEach((tg, i) => {
        tg.rotation.y = Math.sin(elapsedSec * 2.8 - i * 0.65 + this.phase) * (0.20 + i * 0.06);
        tg.rotation.x = Math.cos(elapsedSec * 2.2 - i * 0.5) * 0.06;
      });

      if (flying) {
        // Powerful 2-joint dragon wingbeat with natural outer-tip camber lag!
        const flap = Math.sin(elapsedSec * 5.2 + this.phase);
        const lag  = Math.cos(elapsedSec * 5.2 + this.phase);
        wingL.inner.rotation.z = -0.15 + flap * 0.68;
        wingR.inner.rotation.z =  0.15 - flap * 0.68;
        wingL.outer.rotation.z = -0.18 + lag * 0.45;
        wingR.outer.rotation.z =  0.18 - lag * 0.45;
        wingL.inner.rotation.y = 0.08;
        wingR.inner.rotation.y = -0.08;
        body.position.y = -flap * 0.18;
        body.rotation.x = 0.14;
        legs.forEach((lg) => { lg.rotation.x = 0.58; });
      } else {
        // Majestic grounded / roaring pose with proud spread wings!
        const breath = Math.sin(elapsedSec * 2.4 + this.phase);
        const spread = roaring ? 0.42 : 0.16;
        wingL.inner.rotation.z = -0.42 - spread - breath * 0.08;
        wingR.inner.rotation.z =  0.42 + spread + breath * 0.08;
        wingL.outer.rotation.z = 0.35;
        wingR.outer.rotation.z = -0.35;
        wingL.inner.rotation.y = roaring ? 0.25 : 0.52;
        wingR.inner.rotation.y = roaring ? -0.25 : -0.52;
        body.position.y = breath * 0.025;
        body.rotation.x = roaring ? -0.12 : 0.0;
        const walkSwing = e.action === "walk" && spd > 0.05 ? Math.sin(elapsedSec * 6.0 + this.phase) * 0.42 : 0;
        legs[0].rotation.x = walkSwing;
        legs[1].rotation.x = -walkSwing;
        legs[2].rotation.x = -walkSwing;
        legs[3].rotation.x = walkSwing;
      }

      // Neck, Jaw & Fiery Breath VFX!
      if (roaring) {
        neck.rotation.y = 0;
        neck.rotation.x = -0.22 + Math.sin(elapsedSec * 8.0) * 0.05;
        jaw.rotation.x = 0.52 + Math.sin(elapsedSec * 14.0) * 0.08;
        fireLight.intensity = 4.5 + Math.sin(elapsedSec * 20.0) * 1.2;
        for (const fp of fireParticles) {
          const prog = (elapsedSec * 2.4 + fp.idx / fireParticles.length) % 1.0;
          const spreadR = 0.08 + prog * 0.42;
          const a = fp.idx * 2.399 + elapsedSec * 5.0;
          fp.mesh.position.set(
            Math.cos(a) * spreadR,
            -0.02 + Math.sin(a) * spreadR * 0.7 - prog * 0.15,
            0.66 + prog * 1.95
          );
          const sc = (1.0 - prog * 0.55) * (0.7 + prog * 0.9);
          fp.mesh.scale.setScalar(sc);
          fp.mesh.visible = true;
        }
      } else {
        neck.rotation.x = Math.sin(elapsedSec * 2.2 + this.phase) * 0.08;
        neck.rotation.y = Math.sin(elapsedSec * 1.2 + this.phase) * 0.18;
        jaw.rotation.x = 0.06;
        fireLight.intensity = 0;
        for (const fp of fireParticles) fp.mesh.visible = false;
      }
    },
  };
}

// ===========================================================================
// Public Factory
// ===========================================================================
export function createEntity3DVisual(entity, sharedMat) {
  if (entity.kind === "chr001") return createHuman3D(entity, sharedMat);
  if (entity.kind === "chr002") return createDragonkin3D(entity, sharedMat);
  if (entity.kind === "crt003") return createEasternDragon3D(entity, sharedMat);
  if (entity.kind === "crt004") return createWesternDragon3D(entity, sharedMat);
  return createHuman3D(entity, sharedMat);
}
