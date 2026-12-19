// Thanh Long · crt006 v1
import * as THREE from "../../vendor/three.module.js";
import {profile, alongZ} from "../../shared/forms.js?v=30";
import {angleLerp, makeGlowPart, makePart} from "../../shared/joints.js?v=30";

export function create(entity, sharedMat) {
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
  headGrp.userData.part="Đầu";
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
  tailGrp.userData.part="Đuôi";
  root.add(tailGrp);
  segs.push(tailGrp);

  // Floating glowing Spirit Pearl orbiting gracefully in front of the Eastern Dragon!
  const pearl = makeGlowPart([profile(0,0,[-1.45,-0.85,-0.3,0.3,0.85,1.45].map(a=>[0.09*Math.sin(a),0.18*Math.cos(a),0.18*Math.cos(a),0xbefbf2]),10)], 0x9efcf0);
  pearl.userData.part="Ngọc";
  root.add(pearl);

  // Subtle trailing spirit cloud voxels
  const trailClouds = [];
  for (let i = 0; i < 6; i++) {
    const c = makeGlowPart([profile(0,0,[[-0.052,0.066,0.076,0xd4f7f0],[0,0.193,0.16,0xd4f7f0],[0.058,0.091,0.08,0xd4f7f0]],6)], 0xd4f7f0);
    c.material.transparent = true;
    c.material.opacity = 0.55;
    c.userData.part="Mây";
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
