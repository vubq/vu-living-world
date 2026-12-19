// Rồng Lửa · crt005 v1
import * as THREE from "../../vendor/three.module.js";
import {profile, alongX, alongZ} from "../../shared/forms.js?v=30";
import {angleLerp, makeGlowPart, makePart} from "../../shared/joints.js?v=30";

export function create(entity, sharedMat) {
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
    lg.userData.part="Chân";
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
  headGrp.userData.part="Đầu";
  neck.add(headGrp);
  neck.userData.part="Cổ";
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
    inner.userData.part="Cánh";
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
    tg.userData.part="Đuôi";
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
