// Long Tộc · chr003 v1
import * as THREE from "../../vendor/three.module.js";
import {profile, alongX, alongZ} from "../../shared/forms.js?v=30";
import {angleLerp, makeGlowPart, makePart} from "../../shared/joints.js?v=30";

const DRAGONKIN_CLANS = {
  default:        { scale: 0xb63f34, dark: 0x7a2621, belly: 0xe6be6a, wing: 0xd96838, horn: 0xf2e3be, eye: 0xffd24a, cape: 0x8f2b28 },
  emerald_forest: { scale: 0x3b8f54, dark: 0x245c38, belly: 0xcde088, wing: 0x5bb870, horn: 0xf0e8c8, eye: 0xb8ff52, cape: 0x2b6b46 },
  glacier_frost:  { scale: 0x4586b8, dark: 0x29547d, belly: 0xd4eefc, wing: 0x72bce6, horn: 0xe8f6ff, eye: 0x7cf4ff, cape: 0x326290 },
  obsidian_gold:  { scale: 0x4a435c, dark: 0x2c2638, belly: 0xb096cc, wing: 0x7d5ca8, horn: 0xd8c89c, eye: 0xff9248, cape: 0x3c3050 },
};

export function create(entity, sharedMat) {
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
    leg.userData.part="Chân";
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
    arm.userData.part="Cánh tay";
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
  head.userData.part="Đầu";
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
    m.userData.part="Cánh";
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
  tail1.userData.part="Đuôi";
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
