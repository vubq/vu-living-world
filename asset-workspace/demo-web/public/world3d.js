/**
 * VuLivingWorld — Hybrid 3D-Pixelized Living World Renderer (Phương án A)
 * -----------------------------------------------------------------------
 * Kiến trúc dựng hình sa bàn sống (tương đương chuẩn kỹ thuật Hearth & Harbor):
 *   1. Camera 3D Orthographic xoay tự do 360° + Zoom mượt + Texel Snapping chống rung pixel.
 *   2. Render vào bộ đệm độ phân giải pixel thấp (NearestFilter) + Hậu kỳ vignette ấm nhẹ.
 *   3. Địa hình 3D liên tục sinh theo Seed + Splatmap 2 kênh (0 đường lưới ô, cỏ loang êm,
 *      bãi cát lượn hữu cơ, đường đá phẳng dịu, ruộng lúa thẳng hàng).
 *   4. Shader nước theo khoảng cách bờ (SDF): 3 tầng nước (xanh ngọc nông -> lục lam -> biển sâu),
 *      sóng bọt bờ xô vào-ra, gợn sóng biển chéo, đốm nắng & nhận bóng đổ thời gian thực.
 *   5. Hệ cây 3D cụm tán (Sồi, Thông, Cây quả — InstancedMesh + gió đung đưa), làng cảng 3D
 *      (nhà gỗ mái ngói/tranh + khói ống khói, lò rèn phát ánh lửa PointLight thật, giếng đá,
 *      tường thành & cổng đá, tháp canh, hải đăng cảng, bến tàu gỗ, cối xay gió quay cánh,
 *      thuyền buồm rẽ sóng tạo vệt bọt chữ V) — KHÔNG viền đen, đổ bóng Mặt Trời thời gian thực.
 *   6. Nhân vật 2D Pixel Billboard (Người, Long Tộc, Thanh Long, Rồng Lửa) tự thêm viền tối 1px
 *      trong shader để nổi bật sắc nét trên nền 3D dịu + tự quay đúng 8 hướng theo góc camera xoay!
 *   7. 4 mùa đồng bộ (Xuân/Hạ/Thu/Đông) + Chu kỳ Ngày/Đêm 4 phút thực (chuẩn Luật L11).
 */
import * as THREE from "./vendor/three.module.js";
import { createEntity3DVisual } from "./entities3d.js?v=9";
import { mergeBoxes as mergeColoredBoxes, profile, alongX, alongZ } from "./forms.js?v=2";
import { Crowd } from "./crowd.js?v=4";

const WATER_CODES = new Set(["O", "L", "R", "Q"]);
const DIR8_ORDER = ["right", "down_right", "down", "down_left", "left", "up_left", "up", "up_right"];

// Bảng màu 4 mùa (Hạ lấy cảm hứng hòa sắc dịu ấm đo thực tế: cỏ ô-liu dịu, cát kem, nước ngọc -> xanh biển)
const SEASON_THEMES = {
  default: {
    label: "Mùa Hạ",
    grassA: 0x94b95f, grassB: 0x80a955, grassC: 0x639253, grassSpeck: 0xb7c66b,
    savannaA: 0xcfb96b, savannaB: 0xbeb260,
    forestA: 0x4e8049, forestB: 0x416946,
    sandA: 0xf4d896, sandB: 0xe3c27d,
    roadA: 0xc3b999, roadB: 0xafa387,
    yardA: 0xb59a72, yardB: 0xa28660,
    farmSoil: 0x6c4c2e, farmCrop: 0xd9ba58,
    swampA: 0x4a5e3c, swampB: 0x3b4d34,
    waterFoam: 0xd2f3dc, waterShallow: 0x54c0b1, waterMid: 0x288aa0, waterDeep: 0x255980,
    oakHi: 0xb5ce4c, oakMid: 0x71a743, oakDeep: 0x35704a,
    pineHi: 0x6da667, pineMid: 0x378067, pineDeep: 0x204e4b,
    orchardHi: 0x9ec450, orchardMid: 0x739c3e, orchardAccent: 0xe46b68,
    bgHex: 0x15394f,
  },
  spring: {
    label: "Mùa Xuân",
    grassA: 0x8fb04d, grassB: 0x7fa046, grassC: 0x6b8a3b, grassSpeck: 0xf2df8d,
    savannaA: 0xc8c26c, savannaB: 0xb4ae58,
    forestA: 0x5c803f, forestB: 0x496a33,
    sandA: 0xf6dca0, sandB: 0xe7c886,
    roadA: 0x9c9f95, roadB: 0x8d9188,
    yardA: 0xb99e78, yardB: 0xa68a65,
    farmSoil: 0x6e4e30, farmCrop: 0x8ab848,
    swampA: 0x4e6640, swampB: 0x3e5436,
    waterFoam: 0xecfaf6, waterShallow: 0x6ec0ad, waterMid: 0x368d9b, waterDeep: 0x206080,
    oakHi: 0xa2c958, oakMid: 0x76a141, oakDeep: 0x4d732f,
    pineHi: 0x548e4e, pineMid: 0x386d40, pineDeep: 0x244d30,
    orchardHi: 0xf2a5bc, orchardMid: 0xe07e9e, orchardAccent: 0xfff0f5,
    bgHex: 0x19435c,
  },
  autumn: {
    label: "Mùa Thu",
    grassA: 0xa59347, grassB: 0x92813d, grassC: 0x7b6c32, grassSpeck: 0xdfb964,
    savannaA: 0xd4a558, savannaB: 0xbe8d44,
    forestA: 0x785d33, forestB: 0x5e4526,
    sandA: 0xe8c98a, sandB: 0xd6b373,
    roadA: 0x989389, roadB: 0x88837a,
    yardA: 0xaa8962, yardB: 0x957450,
    farmSoil: 0x64432a, farmCrop: 0xe4b24c,
    swampA: 0x5d5738, swampB: 0x49432c,
    waterFoam: 0xe0efea, waterShallow: 0x5ba095, waterMid: 0x2f7282, waterDeep: 0x1c4a64,
    oakHi: 0xdc933a, oakMid: 0xb86429, oakDeep: 0x7f3d1d,
    pineHi: 0x627c44, pineMid: 0x455f34, pineDeep: 0x2d4326,
    orchardHi: 0xe8b948, orchardMid: 0xc98a2e, orchardAccent: 0xd44b38,
    bgHex: 0x163547,
  },
  winter: {
    label: "Mùa Đông",
    grassA: 0xdde7f2, grassB: 0xcad9e8, grassC: 0xb2c5da, grassSpeck: 0xf4f8fc,
    savannaA: 0xd6d3c8, savannaB: 0xc2beb2,
    forestA: 0xb9cce0, forestB: 0x9eb4cc,
    sandA: 0xd8cbb4, sandB: 0xc5b79f,
    roadA: 0x959ea8, roadB: 0x828c97,
    yardA: 0xaca090, yardB: 0x968a7b,
    farmSoil: 0x65554e, farmCrop: 0xc8d2dc,
    swampA: 0x6e8394, swampB: 0x576b7d,
    waterFoam: 0xf0f9ff, waterShallow: 0x7ab4c7, waterMid: 0x427b9c, waterDeep: 0x234f73,
    oakHi: 0xeef5fc, oakMid: 0xc6d8ec, oakDeep: 0x8da6c2,
    pineHi: 0xdcebf7, pineMid: 0x5d828f, pineDeep: 0x355363,
    orchardHi: 0xf2f7fc, orchardMid: 0xcddced, orchardAccent: 0xd67474,
    bgHex: 0x18344c,
  },
};

function hash2i(x, y, seed = 1337) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041)) >>> 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
  return (n ^ (n >>> 16)) >>> 0;
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// Original VuLivingWorld 3D Voxel Trees, Landmarks, Village & Boats
// ---------------------------------------------------------------------------
function crown(x, y, z, w, h, color, light) {
  return profile(x,z,[
    [y - h * 0.46, w*0.62, w*0.57, color],
    [y - h * 0.18, w, w*0.88, color],
    [y + h * 0.17, w*0.94, w*0.84, color, -0.03],
    [y + h * 0.48, w*0.48, w*0.44, light, -0.055, 0.03],
  ], 7);
}

// Nhánh và rễ xòe theo cùng góc, phần gốc loe sát mặt đất.
function trunk(height, spread) {
  const bark=0x60392e, light=0x925533;
  const parts=[profile(0,0,[[-0.11,0.35,0.34,bark],[0.21,0.213,0.212,bark],
    [height*0.58,0.167,0.174,0x76422b,-0.053,0.036],[height,0.073,0.083,light,0.034]],8)];
  for(let i=0;i<5;i++){
    const a=i*2.4, x=Math.cos(a), z=Math.sin(a);
    parts.push(profile(0,0,[[-0.034,0.147,0.141,bark,x*0.265,z*0.265],
      [0.108,0.131,0.137,bark,x*0.131,z*0.131],[0.345,0.068,0.067,light,x*0.057-0.027,z*0.057]],5));
    if(spread) parts.push(profile(0,0,[[height*0.4,0.099,0.105,bark,-0.032],
      [height*0.64,0.104,0.105,light,x*spread*0.65,z*spread*0.65],
      [height*(0.81+i*0.04),0.044,0.046,light,x*spread,z*spread]],6));
  }
  return parts;
}

// Từng cụm lá có vùng khuất sáng, phiến ngoài và chồi non sát mép.
function canopy(x,y,z,r,deep,mid,hi) {
  const parts=[crown(x,y,z,r*1.55,r*1.28,deep,mid)];
  for(let i=0;i<7;i++){
    const a=i*2.4+y*3, dx=Math.cos(a)*r, dz=Math.sin(a)*r;
    const h=y+Math.sin(i*4)*r*0.23, w=r*(0.74+0.21*Math.cos(i*2));
    parts.push(crown(x+dx*0.58,h,z+dz*0.57,w,w*0.8,i%2?deep:mid,mid));
    parts.push(crown(x+dx*0.64,h+0.22*r,z+dz*0.6,w*0.74,w*0.48,mid,hi));
  }
  parts.push(crown(x-0.06,y+r*0.37,z,r*1.24,r*0.75,mid,hi));
  return parts;
}

function makeOakTreeGeometry({oakDeep:d,oakMid:m,oakHi:h}) {
  return mergeColoredBoxes([...trunk(1.21,0.51),
    ...canopy(-0.425,1.086,0.116,0.495,d,m,h),
    ...canopy(0.332,1.259,-0.257,0.546,d,m,h),
    ...canopy(0.23,1.18,0.398,0.394,d,m,h),
    ...canopy(-0.083,1.558,-0.054,0.552,d,m,h)]);
}

function makePineTreeGeometry({pineDeep:d,pineMid:m,pineHi:h}) {
  const parts=trunk(1.24,0);
  // Các nhánh xếp xoắn, đầu nhánh rủ, tách khoảng âm giữa các tầng.
  for(let i=0;i<5;i++){
    const y=0.53+i*0.295, w=0.574-i*0.088;
    const cx=-0.027*i,cz=0.035*Math.sin(i);
    parts.push(profile(cx,cz,[[y-0.141,w*1.03,w,d],[y+0.122,w*1.15,w*1.17,i<3?d:m],
      [y+0.528,0.032,0.037,i===4?h:m,-0.043]],7));
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+i*2.43, x=Math.cos(a)*w,z=Math.sin(a)*w;
      const v=y+Math.sin(j*4+i)*0.074, l=0.854+0.19*Math.cos(a*3+i);
      const tint=(j+i)%3===0;
      parts.push(profile(cx,cz,[[v-0.124,w*0.096,w*0.109,d,x*l,z*l],
        [v+0.025,w*0.61,w*0.62,i<3?d:m,x*0.69,z*0.69],
        [v+0.148,w*0.63,w*0.624,tint&&i>1?h:m,x*0.432,z*0.432],
        [v+0.384,0.046,0.044,(i>2||tint)?h:m,x*0.122,z*0.122]],5));
    }
  }
  return mergeColoredBoxes(parts);
}

function makeOrchardTreeGeometry({orchardHi:h,orchardMid:m,orchardAccent:fruit,oakDeep:d}) {
  const parts=[...trunk(1.016,0.361),...canopy(-0.261,0.926,0.151,0.411,d,m,h),
    ...canopy(0.266,1.01,-0.077,0.436,d,m,h),...canopy(-0.079,1.269,-0.058,0.404,d,m,h)];
  for(let i=0;i<15;i++){
    const a=i*2.4, x=Math.cos(a),z=Math.sin(a),left=x<0;
    const y=(left?0.933:1.03)+Math.sin(i*4.2)*0.132;
    parts.push(profile((left?-0.26:0.26)+x*0.385,(left?0.15:-0.08)+z*0.38,[
      [y-0.058,0.047,0.049,fruit],[y,0.101,0.103,fruit],[y+0.043,0.072,0.073,fruit],
      [y+0.078,0.017,0.023,d,0.02]],6));
  }
  return mergeColoredBoxes(parts);
}

function makeBushGeometry(theme) {
  return mergeColoredBoxes(canopy(0,0.216,0,0.334,theme.oakDeep,theme.oakMid,theme.oakHi));
}

function makeBoulderGeometry(theme) {
  const parts=[];
  for(const [x,z,r] of [[-0.092,-0.068,0.388],[0.241,0.026,0.207],[-0.084,0.284,0.152],[0.19,0.247,0.079]]){
    parts.push(profile(x,z,[[-0.119,r*1.62,r*1.35,0x494554],[0.25*r,r*1.846,r*1.57,0x625d64],
      [r*0.68,r*1.692,r*1.384,0x827d7e,r*0.137],[r,r*1.084,r,0xb6aca0,r*0.01,-r*0.119],
      [r*1.035,r*0.78,r*0.713,theme.forestA,0,-r*0.178]],6));
  }
  return mergeColoredBoxes(parts);
}

function meadow(theme,bloom) {
  const parts=[];
  for(let i=0;i<13;i++){
    const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=0.015+0.009*i;
    const height=0.113+0.081*Math.cos(i*7);
    parts.push(profile(x*r,z*r,[[-0.032,0.048,0.055,theme.forestA],
      [0.074,0.053,0.039,theme.grassC,0.023*x,0.023*z],
      [0.085+height*0.54,0.005,0.004,i%2?theme.grassA:theme.grassSpeck,x*0.087,z*0.087]],4));
    if(bloom && i%4===0){
      const y=0.142+0.082*Math.abs(x);
      parts.push(profile(x*r,z*r,[[0,0.019,0.02,theme.forestA],[y,0.013,0.014,theme.grassC],
        [y+0.018,0.093,0.099,bloom],[y+0.043,0.056,0.062,bloom],[y+0.054,0.028,0.027,0xffb631]],6));
    }
  }
  return mergeColoredBoxes(parts);
}

function makeSceneryMaterial(windTime = null) {
  const leaves = Boolean(windTime);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.customProgramCacheKey = () => leaves ? "foliage" : "masonry";
  mat.onBeforeCompile = (shader) => {
    const varying = "varying vec3 vBlock; varying vec3 vFace;\n";
    shader.vertexShader = varying + shader.vertexShader.replace("#include <begin_vertex>", `
      #include <begin_vertex>
      vBlock = position;
      vFace = abs(normal);
    `);
    if (leaves) {
      // Neo gốc cây, giữ màu theo mặt lá khi đỉnh tán nghiêng theo gió.
      shader.uniforms.uWindTime = windTime;
      shader.vertexShader = "uniform float uWindTime;\n" + shader.vertexShader.replace("#include <project_vertex>", `
        float phase = dot(instanceMatrix[3].xz, vec2(0.8, 0.55));
        float gust = sin(phase + uWindTime * 1.9) + 0.35 * sin(phase * 2.0 + uWindTime * 3.1);
        transformed.x += gust * 0.014 * max(0.0, position.y - 0.30);
        #include <project_vertex>
      `);
    }
    shader.fragmentShader = varying + shader.fragmentShader.replace("#include <color_fragment>", `
      #include <color_fragment>
      // Các mặt đứng dùng độ cao, hai mặt ngang dùng tọa độ xz.
      vec2 uvBlock = vFace.y > 0.5 ? vBlock.xz : vec2(vFace.x > 0.5 ? vBlock.z : vBlock.x, vBlock.y);
      ${leaves ? `
        vec2 cell = floor(uvBlock * 12.0 + vBlock.y * 3.0);
        float fleck = fract(sin(dot(cell, vec2(23.13, 41.78))) * 453.12);
        diffuseColor.rgb *= fleck > 0.80 ? vec3(1.27,1.18,1.05) : (fleck < 0.24 ? vec3(0.80,0.87,0.94) : vec3(1.0));
      ` : `
        vec3 pigment = diffuseColor.rgb;
        bool stone = abs(pigment.r - pigment.g) < 0.075;
        bool roofSlope = vFace.y > 0.28 && vFace.y < 0.95 && vBlock.y > 0.88;
        if (roofSlope) {
          // Hàng ngói so le, bớt mạch nhỏ khi nhìn xa
          vec2 uv = vec2(vFace.x > vFace.z ? vBlock.z : vBlock.x, vBlock.y);
          vec2 tile = uv * vec2(8.5, 10.0);
          tile.x += mod(floor(tile.y), 2.0) * 0.5;
          vec2 f = fract(tile);
          float randomTile = fract(sin(dot(floor(tile), vec2(39.3,57.1))) * 753.6);
          float edge = f.y - 0.13 * abs(f.x - 0.5);
          float bevel = edge < 0.08 || f.x < 0.085 ? 0.58 : (edge < 0.24 ? 1.29 : 1.0);
          float fade = 1.0 - smoothstep(0.26,0.82,max(fwidth(tile.y),fwidth(uv.x)*8.5));
          diffuseColor.rgb *= mix(1.0, bevel*(0.80+0.43*randomTile), fade);
        } else if (stone) {
          vec2 coursing = uvBlock * vec2(3.7, 6.5);
          coursing.x += 0.5 * mod(floor(coursing.y), 2.0);
          float block = fract(sin(dot(floor(coursing), vec2(39.3,57.1))) * 753.6);
          vec2 f = fract(coursing);
          float joint = min(f.x,f.y);
          diffuseColor.rgb *= (0.85 + block * 0.31) * (joint < 0.063 ? 0.68 : (f.y > 0.87 ? 1.16 : 1.0));
        } else if (pigment.r > pigment.g * 1.6 && pigment.r < 0.42) {
          vec2 timber = floor(uvBlock * vec2(14.0,5.0));
          float knot = fract(sin(dot(timber,vec2(69.3,23.7)))*823.1);
          diffuseColor.rgb *= 0.84 + 0.32*knot;
        }
        diffuseColor.rgb *= mix(vec3(0.63,0.66,0.75), vec3(1.0), smoothstep(0.0, 0.44, vBlock.y));
      `}
    `);
  };
  return mat;
}

// Cửa sổ hai bên, có khung gỗ và bậu nhô
function sideWindows(x, y, z, frame) {
  const boxes = [];
  for (const side of [-1, 1]) {
    const sx = side * x;
    boxes.push(
      [sx, y, z, 0.07, 0.40, 0.34, frame],
      [sx + side * 0.04, y, z, 0.04, 0.29, 0.23, 0x395464],
      [sx + side * 0.065, y, z, 0.025, 0.32, 0.035, 0xd6a468],
      [sx, y - 0.21, z, 0.19, 0.065, 0.45, frame],
    );
  }
  return boxes;
}

// Hai mặt ngói dốc, hồi trát vữa, diềm và xà gỗ tách màu.
function pitchedRoof(x,y,z,width,depth,rise,tile,trim,plaster) {
  const pitch = Math.atan2(rise,depth/2);
  const run = Math.hypot(rise,depth/2);
  const ridge = y + rise;
  const wood = 0x68402b;
  const boxes = [
    profile(x,z,[[y-0.065,width-0.25,depth-0.18,plaster],
      [ridge-0.035,width-0.25,0.05,plaster]],4),
    alongX([[-width/2-0.051,0.153,0.161,trim,ridge+0.055,z],
      [-width/2+0.102,0.112,0.14,trim,ridge+0.035,z],
      [width/2-0.102,0.112,0.14,trim,ridge+0.035,z],
      [width/2+0.051,0.153,0.161,trim,ridge+0.055,z]].map(([dx,...args])=>[x+dx,...args])),
  ];
  for (const side of [-1,1]) {
    const edge = x+side*(width/2-0.115);
    boxes.push(
      [x,y+rise/2,z+side*depth/4,width,0.09,run+0.03,tile,side*pitch],
      [x,y-0.045,z+side*(depth/2-0.022),width+0.045,0.10,0.087,trim],
      [edge,y+rise*0.39,z,0.055,rise*0.82,0.065,wood],
      [edge,y-0.02,z,0.072,0.075,depth-0.075,wood],
    );
    for (const dir of [-1,1]) {
      boxes.push([x+side*width/2,y+rise/2-0.025,z+dir*depth/4,0.07,0.135,run+0.04,trim,dir*pitch]);
      boxes.push([edge,y+rise*0.39-0.035,z+dir*depth*0.21,0.055,0.064,run*0.86,wood,dir*pitch]);
    }
  }
  return boxes;
}

// Cửa có vòm, nẹp sâu và chân khuôn chạm bậc đá.
function arch(x,y,z,w,h,frame,fill,side=1) {
  function archFace(width,height,depth,color,offset) {
    return profile(x,z+side*offset, [0,1,2,3,4,5].map(i=>{
      const a=Math.max(0,i-1)*0.385;
      return [i===0?y:y+height-width*0.5*(1-Math.sin(a)),width*Math.cos(a),depth,color];
    }),4);
  }
  return [archFace(w,h,0.096,frame,0),archFace(w-0.092,h-0.053,0.066,fill,0.046)];
}

function makeCottageGeometry(variant = 0) {
  const stone = 0x888983, plaster = variant === 0 ? 0xe4dac4 : 0xdcccb0;
  const timber = 0x5c3825, oak=0x92613c;
  const roof = [0xc85437,0x496a80,0xd7963f][variant];
  const trim = [0x873121,0x344557,0xa7622d][variant];
  const rise = [0.765,0.64,0.716][variant];
  const x = 0.238;
  return mergeColoredBoxes([
    // Chân móng vát, nẹp chân tường và đà đỡ kèo.
    profile(0,0,[[-0.09,1.615,1.293,stone],[0.082,1.593,1.29,stone],
      [0.143,1.54,1.244,0xaaa596],[0.218,1.535,1.24,stone],[0.245,1.49,1.21,timber]],4),
    [0,0.721,0,1.458,1.008,1.166,plaster],
    ...pitchedRoof(0,1.231,0,1.735,1.516,rise,roof,trim,plaster),
    ...[-1,1].flatMap(side=>[
      [side*0.73,0.726,0.569,0.093,1.022,0.097,timber],
      [side*0.73,0.726,-0.569,0.093,1.022,0.097,timber],
      [0,1.153,side*0.594,1.545,0.108,0.107,timber],
      [side*0.735,0.961,0.39,0.07,0.413,0.065,timber,0.835],
      [side*0.735,0.961,-0.39,0.07,0.413,0.065,timber,-0.835],
      [side*0.745,1.116,0,0.076,0.078,1.276,timber],
      [side*0.751,0.464,0,0.068,0.061,1.212,oak],
      [side*0.764,1.41,0,0.085,0.249,0.244,timber,Math.PI/4],
      [side*0.818,1.41,0,0.041,0.158,0.158,0xffbd64,Math.PI/4],
      ...[-0.636,-0.32,0,0.32,0.636].map(cx=>[cx,1.169,side*0.643,0.069,0.082,0.194,timber,side*0.32]),
    ]),
    ...sideWindows(0.735,0.717,0,timber),
    // Giàn dây leo ôm góc, nhánh dài ngắn khác nhau giữa các nếp nhà.
    ...Array.from({length:13},(_,i)=>{
      const a=i*2.4, side=variant===2?-1:1;
      const x=side*(0.692+Math.sin(a)*0.072);
      return crown(x,1.139-i*0.048,Math.cos(a)*0.054-0.585,0.199-i*0.005,
        0.147,0x43633d,i%3?0x749444:0xb1be53);
    }),
    ...arch(x,0.163,0.593,0.576,1.011,timber,0x794123),
    ...[-1,1].flatMap(side=>[
      [x+side*0.137,0.563,0.678,0.025,0.701,0.019,0x60301f],
      [x+side*0.266,0.656,0.687,0.071,1.004,0.081,timber],
      [x+side*0.266,0.258,0.691,0.097,0.181,0.131,stone],
      [x+side*0.174,1.245,0.703,0.47,0.068,0.452,trim,0,0,-side*0.542],
      [x+side*0.266,1.019,0.738,0.045,0.29,0.051,oak,0.636],
      [-0.369+side*0.248,0.735,0.625,0.104,0.427,0.049,trim],
    ]),
    profile(x,0.685,[[1.117,0.636,0.36,plaster],[1.336,0.031,0.36,plaster]],4),
    [x,1.12,0.735,0.76,0.079,0.3,timber],
    [x,1.221,0.872,0.072,0.162,0.044,timber],
    [x,0.539,0.675,0.018,0.714,0.021,timber],
    [x+0.085,0.56,0.691,0.048,0.063,0.036,0xe8ab44],
    [x,0.14,0.687,0.556,0.146,0.22,0xb8af98],
    [x,0.053,0.819,0.619,0.092,0.177,stone],
    ...arch(-0.369,0.518,0.597,0.408,0.523,timber,0x395464),
    [-0.369,0.745,0.681,0.028,0.406,0.018,oak],
    [-0.369,0.782,0.681,0.346,0.029,0.018,oak],
    [-0.369,0.469,0.645,0.504,0.125,0.181,oak],
    ...[-1,0,1].map(i=>profile(-0.369+i*0.126,0.715,[
      [0.508,0.124,0.117,0x426834],[0.564,0.147,0.137,0x789743],
      [0.612,0.071,0.064,i===0?0xffca59:0xec7551]],6)),
    ...arch(0,0.469,-0.597,0.486,0.578,timber,0x496277,-1),
    [0,0.721,-0.686,0.036,0.458,0.026,oak],
    [0,0.794,-0.684,0.408,0.034,0.025,oak],
    ...[-1,1].map(side=>[side*0.474,0.745,-0.596,0.056,0.862,0.068,timber,0,0,side*0.47]),
    profile(-0.50,-0.26,[[1.434,0.357,0.343,stone],[1.851,0.228,0.237,stone],
      [2.091,0.22,0.23,stone],[2.123,0.294,0.29,0xa8a59a],[2.185,0.292,0.293,stone]],4),
    [-0.5,2.189,-0.26,0.166,0.018,0.163,0x513633],
  ]);
}

function makeForgeGeometry() {
  const stone = 0x7f8482, timber = 0x4d3522, plaster = 0xd8cdb6, roof = 0x4d545a, iron = 0x3b4249;
  return mergeColoredBoxes([
    // Stone base
    [0, 0.12, 0, 2.04, 0.24, 1.44, stone],
    // Left closed smithy house
    [-0.36, 0.708, -0.06, 1.24, 0.986, 1.24, plaster],
    ...arch(-0.36,0.19,0.58,0.615,0.974,timber,0x804930),
    [-0.36,0.143,0.713,0.642,0.146,0.264,stone],
    [-0.36,0.047,0.839,0.726,0.107,0.222,0xa69e92],
    ...sideWindows(0.622,0.766,-0.09,timber).map(([x,...args])=>[x-0.36,...args]),
    ...pitchedRoof(-0.36,1.209,-0.06,1.45,1.50,0.57,roof,0x353b48,plaster),
    // Open forge porch (right side) with wooden posts & awning
    [0.92, 0.56, 0.56, 0.10, 0.76, 0.10, timber],
    [0.92, 0.56, -0.56, 0.10, 0.76, 0.10, timber],
    [0.58, 0.96, 0.0, 0.86, 0.12, 1.32, 0x495056],
    // Stone furnace & chimney
    [0.54, 0.56, -0.34, 0.52, 0.76, 0.48, stone],
    [0.54, 1.32, -0.34, 0.34, 0.92, 0.34, 0x6d7270],
    ...[0.409,0.862].map(y=>[-0.36,y,0.673,0.51,0.046,0.035,iron]),
    [-0.36,1.166,0.60,1.235,0.074,0.148,timber],
    [-0.213, 0.576, 0.68, 0.06, 0.06, 0.045, 0xf7c559],
    ...[-0.92, 0.20].flatMap(x => [-0.62, 0.52].map(z => [x, 0.704, z, 0.155, 0.997, 0.17, timber])),
    [0.54,0.482,-0.094,0.297,0.336,0.033,0x452421],
    [0.54,0.414,-0.069,0.227,0.158,0.036,0xff9024],
    [0.54,0.395,-0.044,0.133,0.097,0.036,0xffdb69],
    [0.54, 1.76, -0.34, 0.42, 0.13, 0.42, stone],
    // Iron anvil & water quench trough
    [0.64, 0.30, 0.22, 0.26, 0.18, 0.16, iron],
    [0.64, 0.42, 0.22, 0.36, 0.10, 0.20, 0x5d6770],
    // Wooden barrels beside workshop
    ...[0.418,0.12].map(z=>profile(-1.093,z,[[-0.054,0.211,0.211,iron],[0.075,0.229,0.229,0x875e38],
      [0.106,0.247,0.247,iron],[0.193,0.257,0.257,0x955a30],
      [0.32,0.232,0.232,0x86512f],[0.351,0.236,0.236,iron],[0.401,0.218,0.218,0xa46b3a]],10)),
  ]);
}

function makeCitadelHallGeometry() {
  const stone1 = 0xa8aca4, stone2 = 0x8d928c, roof = 0xca5033, roofDark = 0x913422, gold = 0xd9b24c, slate = 0x4e5863;
  return mergeColoredBoxes([
    // Grand stepped stone plinth
    [0, 0.16, 0, 2.50, 0.32, 2.10, stone2],
    // Main nave stone hall
    [0, 0.86, 0, 2.24, 1.12, 1.76, stone1],
    // Gable front porch & arched wooden portal
    [0, 0.68, 0.96, 0.92, 0.82, 0.36, stone1],
    ...arch(0,0.225,1.155,0.659,1.032,slate,0x754328),
    ...sideWindows(1.12, 0.91, -0.39, slate),
    ...sideWindows(1.12, 0.91, 0.38, slate),
    ...[-1, 1].flatMap(side => [
      [side * 1.06, 0.86, 0.83, 0.20, 1.14, 0.24, stone2],
      [side * 1.06, 0.42, 0.83, 0.28, 0.28, 0.31, slate],
      [side * 0.73, 0.95, 0.895, 0.28, 0.73, 0.06, 0x244862],
      [side * 0.73, 0.94, 0.93, 0.11, 0.20, 0.03, gold, 0, 0, 0.78],
      [side * 0.73, 0.60, 0.93, 0.28, 0.06, 0.04, gold],
      [side * 0.336, 0.66, 1.15, 0.105, 0.891, 0.13, stone2],
      [side * 0.21, 1.41, 1.02, 0.62, 0.12, 0.54, roofDark, 0, 0, -side * 0.56],
    ]),
    [0, 1.18, 1.02, 0.76, 0.31, 0.40, stone1],
    [0, 1.284, 1.02, 1.067, 0.087, 0.532, slate],
    [0, 0.175, 1.21, 0.83, 0.16, 0.30, stone1],
    [0, 0.07, 1.37, 0.98, 0.10, 0.25, stone2],
    [0, 1.37, 0, 2.38, 0.13, 1.91, 0x74432c],
    // Hai cửa áp mái nằm sâu trong sườn ngói.
    ...[-1,1].flatMap(i=>[
      profile(i*0.723,0.557,[[1.493,0.456,0.513,stone1],[1.922,0.452,0.519,stone1],
        [2.124,0.031,0.516,stone1]],4),
      ...arch(i*0.723,1.651,0.819,0.279,0.359,slate,0xf5bf65),
      [i*0.723,1.822,0.905,0.031,0.249,0.027,slate],
      ...[-1,1].map(j=>[i*0.723+j*0.143,2.01,0.546,0.401,0.086,0.724,0x344961,0,0,-j*0.73]),
      [i*0.723,2.182,0.546,0.081,0.078,0.752,gold],
    ]),
    ...pitchedRoof(0,1.48,0,2.50,2.05,0.90,roof,roofDark,stone1),
    ...[-1,1].flatMap(side => [
      [side*0.113,0.614,1.244,0.21,0.74,0.036,0x77422c],
      [side*0.061,0.59,1.27,0.045,0.075,0.035,gold],
      [side*0.18,0.93,1.265,0.154,0.037,0.038,slate],
      [side*1.144,1.75,0,0.052,0.32,0.29,slate],
      [side*1.175,1.75,0,0.02,0.21,0.16,0xf7b558],
      [side*1.19,1.75,0,0.021,0.25,0.032,roofDark],
    ]),
    // Side bell / spire tower
    [-0.86, 1.62, -0.52, 0.76, 1.96, 0.76, stone2],
    profile(-0.86,-0.52,[[2.54,0.93,0.93,slate],[2.67,0.96,0.96,0x28364b],
      [3.04,0.54,0.54,slate],[3.57,0.095,0.095,0x354460]],4),
    [-0.86, 3.68, -0.52, 0.12, 0.28, 0.12, gold],
    // Golden guild emblem above door
    [0, 1.394, 1.26, 0.17, 0.17, 0.06, gold, 0, 0, Math.PI / 4],
    [-0.86, 2.51, -0.52, 0.85, 0.08, 0.85, gold],
    [-0.86, 2.32, -0.13, 0.19, 0.28, 0.06, 0x323044],
    [-0.47, 2.32, -0.52, 0.06, 0.28, 0.19, 0x323044],
  ]);
}

function makeWatchtowerGeometry() {
  const stone = 0x8e938d, timber = 0x6b4b2e, roof = 0xa44d31;
  return mergeColoredBoxes([
    profile(0,0,[[-0.066,1.086,1.086,stone],[0.162,1.049,1.049,stone],
      [0.239,0.953,0.953,0xada995],[0.692,0.907,0.907,stone]],4),
    ...[-1,1].flatMap(i=>[-1,1].flatMap(j=>[
      [0.236*i,1.318,0.382*j,0.085,0.503,0.078,timber,0,0,i*0.665],
      [0.382*i,1.318,0.236*j,0.078,0.503,0.085,timber,-j*0.665],
    ])),
    // Timber scaffold legs
    [-0.36, 1.14, 0.36, 0.14, 0.84, 0.14, timber],
    [0.36, 1.14, 0.36, 0.14, 0.84, 0.14, timber],
    [-0.36, 1.14, -0.36, 0.14, 0.84, 0.14, timber],
    [0.36, 1.14, -0.36, 0.14, 0.84, 0.14, timber],
    // Bốn trụ đỡ mái, xuyên sàn chòi canh.
    ...[-0.44, 0.44].flatMap(x => [-0.44, 0.44].map(z => [x, 1.90, z, 0.09, 0.60, 0.09, timber])),
    [0, 0.72, 0, 1.02, 0.10, 1.02, 0xbcb6a0],
    [0, 2.14, 0, 1.16, 0.085, 1.16, 0x663723],
    // Observation platform & parapet
    [0, 1.58, 0, 1.18, 0.14, 1.18, 0x84603c],
    [0, 1.76, 0.54, 1.18, 0.24, 0.10, timber],
    [0, 1.76, -0.54, 1.18, 0.24, 0.10, timber],
    [0.54, 1.76, 0, 0.10, 0.24, 1.02, timber],
    [-0.54, 1.76, 0, 0.10, 0.24, 1.02, timber],
    // Roof canopy + red banner flag
    profile(0,0,[[2.16,1.36,1.36,0x663723],[2.26,1.38,1.38,0x823322],
      [2.53,0.58,0.58,roof],[2.70,0.16,0.16,roof]],4),
    [0, 2.86, 0, 0.06, 0.56, 0.06, 0x3b2819],
    alongX([[0,0.247,0.036,0x942b1b,2.976],[0.128,0.221,0.032,0xc83e36,2.987,0.053],
      [0.316,0.127,0.029,0xac2722,2.939,-0.032],[0.501,0.012,0.017,0xed573a,2.986,0.056]],4),
  ]);
}

function makeLighthouseGeometry() {
  const stone1 = 0xb5b8b0, stone2 = 0x999e98, dome = 0x3b8f82, dark = 0x3e474e;
  return mergeColoredBoxes([
    profile(0,0,[[0,1.12,1.12,stone2],[0.22,1.08,1.08,stone2],[0.30,0.99,0.99,stone1],
      [0.97,0.89,0.89,stone1],[1.17,0.85,0.85,0xc64c37],[1.69,0.77,0.77,stone1],
      [1.91,0.73,0.73,0xc64c37],[2.38,0.64,0.64,stone1],[2.46,0.95,0.95,stone2]],12),
    ...arch(0,0.054,0.445,0.45,0.911,dark,0x7f4833),
    [0,0.493,0.533,0.024,0.765,0.022,dark],
    [0, 1.46, 0.39, 0.13, 0.23, 0.055, dark],
    [0.33, 2.12, 0, 0.055, 0.22, 0.12, dark],
    profile(0,0,[[2.34,0.648,0.648,dark],[2.437,1.071,1.071,stone2],
      [2.492,1.081,1.081,dark],[2.516,1.045,1.045,0x756053]],12),
    profile(0,0,[[2.49,0.604,0.604,dark],[2.585,0.608,0.608,dark],
      [2.64,0.505,0.505,0xe3983c],[2.845,0.503,0.503,0xffe59e],[2.933,0.564,0.564,0xf6b33f]],8),
    ...Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6, x=Math.sin(a), z=Math.cos(a);
      return [[x*0.49,2.612,z*0.49,0.028,0.234,0.028,dark],
        [x*0.474,2.718,z*0.474,0.265,0.029,0.026,dark,0,a],
        [x*0.269,2.745,z*0.269,0.032,0.443,0.032,dark]];
    }).flat(),
    profile(0,0,[[2.91,0.662,0.662,dark],[2.954,0.891,0.891,dark],[2.993,0.9,0.9,0x235760],
      [3.067,0.708,0.708,0x226365],[3.225,0.511,0.511,dome],[3.302,0.281,0.281,0x53a897],
      [3.346,0.132,0.132,0x418882],[3.427,0.134,0.134,0xe6aa37],[3.579,0.018,0.018,0xffd264]],12),
  ]);
}

function makeWallSegmentGeometry() {
  const s1 = 0x9ea29a, s2 = 0x878b85;
  return mergeColoredBoxes([
    [0, 0.42, 0, 1.0, 0.84, 0.42, s1],
    [0, 0.10, 0, 1.0, 0.24, 0.55, s2],
    [0, 0.80, 0, 1.0, 0.10, 0.50, 0xb8b6a5],
    [0, 0.47, 0, 0.16, 0.65, 0.49, s2],
    ...[-1,1].map(i=>profile(0,i*0.181,[[-0.079,0.248,0.293,s2],[0.172,0.201,0.281,s2],
      [0.597,0.145,0.21,s1],[0.705,0.148,0.147,s2]],4)),
    [-0.34, 0.94, 0.14, 0.24, 0.20, 0.14, s2],
    [0.0,   0.94, 0.14, 0.24, 0.20, 0.14, s2],
    [0.34,  0.94, 0.14, 0.24, 0.20, 0.14, s2],
    [-0.34, 0.94, -0.14, 0.24, 0.20, 0.14, s2],
    [0.0,   0.94, -0.14, 0.24, 0.20, 0.14, s2],
    [0.34,  0.94, -0.14, 0.24, 0.20, 0.14, s2],
  ]);
}

function makeMarketStallGeometry(stripeHex = 0xc54238) {
  const timber = 0x6f4d2e, cream = 0xf0e8d4;
  return mergeColoredBoxes([
    [0, 0.24, 0, 0.92, 0.44, 0.56, 0x8a653e],
    [-0.40, 0.58, -0.24, 0.08, 0.68, 0.08, timber],
    [0.40,  0.58, -0.24, 0.08, 0.68, 0.08, timber],
    [-0.40, 0.52, 0.22, 0.08, 0.54, 0.08, timber],
    [0.40,  0.52, 0.22, 0.08, 0.54, 0.08, timber],
    ...Array.from({length:7},(_,i)=>{
      const x=(i-3)*0.15,c=i%2?cream:stripeHex;
      return profile(x,0,[[0.702,0.096,0.029,c,0,0.361],[0.752,0.151,0.028,c,0,0.361],
        [0.823,0.151,0.03,c,0,0.361],[0.861,0.151,0.062,c,0,0.22],
        [0.974,0.151,0.065,c,0,-0.296]],4);
    }),
    ...Array.from({length:15},(_,i)=>{
      const c=[0xe55c33,0x8aae44,0xf2a138][i%3];
      return profile((i%5-2)*0.145,(Math.floor(i/5)-1)*0.136,
        [[0.441,0.069,0.069,c],[0.503,0.134,0.128,c],[0.565,0.08,0.08,c]],6);
    }),
    [0,0.473,0.244,0.868,0.099,0.062,timber],
  ]);
}

function makeWellGeometry() {
  const stone = 0x949891, roof = 0x7b4c30, timber = 0x5c3e26;
  return mergeColoredBoxes([
    profile(0,0,[[0,0.70,0.70,stone],[0.36,0.66,0.66,stone],[0.38,0.76,0.76,0xb1ae9e],[0.44,0.76,0.76,stone]]),
    profile(0,0,[[0.431,0.581,0.581,stone],[0.453,0.581,0.581,0x356373]],10),
    alongX([[-0.124,0.126,0.126,timber,0.796],[0.124,0.126,0.126,0xca9857,0.796]]),
    [-0.30, 0.68, 0, 0.09, 0.56, 0.09, timber],
    [0.30,  0.68, 0, 0.09, 0.56, 0.09, timber],
    [0, 0.80, 0, 0.72, 0.08, 0.08, timber],
    [0, 0.62, 0, 0.035, 0.36, 0.035, 0xb3935a],
    ...pitchedRoof(0,0.92,0,0.91,0.80,0.32,roof,timber,timber),
  ]);
}

function makePierGeometry() {
  const plank = 0x94714a, post = 0x5c4028;
  const boxes = [
    ...[-1,1].flatMap(i=>[
      [i*0.414,0.41,-0.424,0.04,0.043,0.844,0xc7995a],
      [i*0.414,0.387,0.424,0.04,0.043,0.844,0xc7995a],
    ]),
    profile(-0.201,-0.274,[[0.22,0.199,0.199,post],[0.264,0.24,0.24,0x37404b],
      [0.388,0.265,0.265,plank],[0.495,0.233,0.233,0x9b6437],[0.521,0.232,0.232,0x42485a],
      [0.54,0.212,0.212,plank]],10),
  ];
  for (let i = -5; i <= 5; i++) {
    boxes.push([0, 0.18, i * 0.20, 0.96, 0.10, 0.186, i % 2 === 0 ? plank : 0x85633e]);
  }
  for (const sx of [-0.42, 0.42]) {
    boxes.push([sx, 0.11, 0, 0.10, 0.10, 2.18, post]);
    for (const sz of [-0.84, 0.0, 0.84]) {
      boxes.push(profile(sx,sz,[[-0.367,0.122,0.122,post],[0.325,0.128,0.128,post],
        [0.375,0.144,0.144,0xd3a873],[0.426,0.147,0.147,0xb28758],[0.476,0.12,0.12,post],
        [0.489,0.099,0.099,0xc19768]],8));
    }
  }
  return mergeColoredBoxes(boxes);
}

function makeWindmillTowerGeometry() {
  const stone = 0xa6a9a2, wood = 0x7a5738, roof = 0xa44d31;
  return mergeColoredBoxes([
    profile(0,0,[[0,1.16,1.16,stone],[0.80,1.02,1.02,stone],[0.92,1.06,1.06,wood],
      [0.94,0.99,0.99,wood],[1.63,0.85,0.85,0xe3d5bd],[2.09,0.78,0.78,wood],
      [2.16,1.07,1.07,0x673421],[2.54,0.24,0.24,roof]],12),
    ...sideWindows(0.46,1.26,0,wood),
    ...arch(0,0.053,0.526,0.503,0.843,0x4b3026,wood),
    ...Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6;
      return [0.414*Math.sin(a),1.273,0.414*Math.cos(a),0.056,0.795,0.053,wood,-0.091,a];
    }),
    profile(0,0,[[1.572,0.924,0.924,wood],[1.65,0.907,0.907,wood],
      [1.678,0.902,0.902,0xb78045],[1.728,0.868,0.868,0x56342b]],12),
  ]);
}

function makeWindmillSailsGeometry() {
  const wood = 0x5c3e26, cloth = 0xefe6cf;
  return mergeColoredBoxes([
    [0, 0, -0.03, 0.18, 0.18, 0.35, wood],
    [0, 0.72, 0.06, 0.08, 1.44, 0.05, wood],
    [0, -0.72, 0.06, 0.08, 1.44, 0.05, wood],
    [0.72, 0, 0.06, 1.44, 0.08, 0.05, wood],
    [-0.72, 0, 0.06, 1.44, 0.08, 0.05, wood],
    alongZ([[0.032,0.328,0.328,wood],[0.177,0.225,0.225,0x945332],[0.229,0.12,0.12,0xe8b357]]),
    ...[0,1,2,3].flatMap(i=>{
      const a=i*Math.PI/2, dx=Math.cos(a),dy=Math.sin(a);
      function slat(x,y,w,h,z,color) {
        return [dx*x-dy*y,dy*x+dx*y,z,w,h,0.029,color,0,0,a];
      }
      return [slat(0.166,0.872,0.277,0.949,0.055,cloth),slat(0.291,0.858,0.035,1.114,0.081,wood),
        slat(0.16,1.316,0.273,0.053,0.079,0xb75034),
        ...Array.from({length:8},(_,j)=>slat(0.151,0.331+j*0.15,0.352,0.029,0.108,0x99633c))];
    }),
  ]);
}

function makeShipGeometry(stripeHex = 0x2d5ca8) {
  const hull = 0x6b472b, deck = 0x8f663f, mast = 0x4b311d, cream = 0xf4ecda;
  return mergeColoredBoxes([
    // Quá giang, sống tàu và boong đều theo cùng đường cong mạn.
    ...[0,1,2,3].map(i=>alongZ([
      [-0.812,0.403,0.417,hull,0.229],[-0.55,0.646,0.324,hull,0.134],
      [-0.152,0.748,0.309,hull,0.117],[0.33,0.677,0.328,hull,0.124],
      [0.756,0.356,0.346,hull,0.193],[1.011,0.043,0.283,hull,0.326],
    ].map(([z,w,h,c,y])=>i===0?[z,w,h,c,y]:
      [z,w*(i===1?1.016:i===2?0.94:0.872),[0,0.053,0.086,0.024][i],
        [hull,0xb67a3c,0x512c23,0xbb8951][i],y+h*0.5+[0,-0.072,-0.022,0.024][i]]),8)),
    profile(0,0.055,[[0.203,0.105,0.105,mast],[1.534,0.044,0.044,mast],[1.612,0.041,0.041,0xf9c55a]]),
    alongX([[-0.598,0.045,0.044,mast,1.298,0.108],[0,0.066,0.063,mast,1.298,0.108],
      [0.598,0.045,0.044,mast,1.298,0.108]]),
    ...Array.from({length:7},(_,i)=>{
      const x=(i-3)*0.14, c=i%2?cream:stripeHex;
      return profile(x,0.11,[[0.486,0.146,0.034,c,0,0.079],[0.715,0.146,0.034,c,0,0.211],
        [0.954,0.146,0.034,c,0,0.194],[1.29,0.146,0.034,c]],4);
    }),
    ...[-1,1].flatMap(i=>[
      [i*0.147,0.798,0.045,0.016,1.046,0.017,mast,0,0,i*0.285],
      profile(i*0.156,-0.537,[[0.296,0.186,0.197,deck],[0.521,0.171,0.169,0xb67b47],
        [0.549,0.161,0.159,mast]],8)]),
    alongZ([[-0.509,0.022,0.013,0xc33934,1.438,0.083],[-0.211,0.032,0.139,0xef5e39,1.508,-0.042],
      [0.069,0.026,0.156,0xb63631,1.471]]),
  ]);
}

function makeLanternPostGeometry() {
  return mergeColoredBoxes([
    [0, 0.08, 0, 0.24, 0.16, 0.24, 0x7d827e],
    [0, 0.56, 0, 0.09, 0.92, 0.09, 0x523721],
    [0.16, 0.98, 0, 0.34, 0.08, 0.08, 0x523721],
  ]);
}

// ---------------------------------------------------------------------------
// Fast 2D Chamfer Distance Field for Smooth Organic Shorelines
// ---------------------------------------------------------------------------
function computeDistanceField(mask, w, h, maxDist) {
  const INF = 1e6;
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) dist[i] = mask[i] ? 0 : INF;
  const SQ2 = 1.41421356;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, dist[i - 1] + 1);
      if (y > 0) d = Math.min(d, dist[i - w] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - w - 1] + SQ2);
      if (x + 1 < w && y > 0) d = Math.min(d, dist[i - w + 1] + SQ2);
      dist[i] = d;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      let d = dist[i];
      if (d === 0) continue;
      if (x + 1 < w) d = Math.min(d, dist[i + 1] + 1);
      if (y + 1 < h) d = Math.min(d, dist[i + w] + 1);
      if (x + 1 < w && y + 1 < h) d = Math.min(d, dist[i + w + 1] + SQ2);
      if (x > 0 && y + 1 < h) d = Math.min(d, dist[i + w - 1] + SQ2);
      dist[i] = Math.min(d, maxDist);
    }
  }
  return dist;
}

function boxBlurField(src, w, h, passes = 2) {
  let a = new Float32Array(src);
  let b = new Float32Array(w * h);
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sum = 0, cnt = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = clamp(y + dy, 0, h - 1);
          for (let dx = -1; dx <= 1; dx++) {
            const nx = clamp(x + dx, 0, w - 1);
            sum += a[ny * w + nx];
            cnt++;
          }
        }
        b[y * w + x] = sum / cnt;
      }
    }
    const tmp = a; a = b; b = tmp;
  }
  return a;
}

// ---------------------------------------------------------------------------
// Authentic 2D Pixel Billboard Material (100% faithful original pixels, ZERO artificial outline!)
// Always uses tex.flipY = false so ImageBitmap & HTMLImageElement are 100% upright!
// ---------------------------------------------------------------------------
function createBillboardSpriteMaterial(texture) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uFrameRect: { value: new THREE.Vector4(0, 0, 1, 1) }, // (u0, vTop, uw, vh) top-down!
      uTexel: { value: new THREE.Vector2(1 / 64, 1 / 64) },
      uLightTint: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: /* glsl */`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap;
      uniform vec4 uFrameRect;
      uniform vec2 uTexel;
      uniform vec3 uLightTint;
      varying vec2 vUv;

      void main() {
        // tex.flipY = false -> v=0 is TOP of PNG, v=1 is BOTTOM of PNG.
        // PlaneGeometry vUv.y=1 is TOP of quad, vUv.y=0 is BOTTOM of quad.
        vec2 localUv = vec2(vUv.x, 1.0 - vUv.y);
        vec2 uv = uFrameRect.xy + localUv * uFrameRect.zw;
        vec2 bMin = uFrameRect.xy + uTexel * 0.25;
        vec2 bMax = uFrameRect.xy + uFrameRect.zw - uTexel * 0.25;
        vec4 c = texture2D(uMap, clamp(uv, bMin, bMax));
        if (c.a < 0.5) discard;
        gl_FragColor = vec4(c.rgb * uLightTint, 1.0);
      }
    `,
    transparent: false,
    alphaTest: 0.5,
    depthWrite: true,
    depthTest: true,
    side: THREE.DoubleSide,
  });
}

// ---------------------------------------------------------------------------
// Main Hybrid 3D-Pixelized World Engine Class
// ---------------------------------------------------------------------------
export class LivingWorld3DEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SEASON_THEMES.default.bgHex);

    // Orthographic 3D camera (rotatable 360°, pixel-snapped every frame!)
    this.camera = new THREE.OrthographicCamera(-10, 10, 10, -10, -60, 140);
    this.camTarget = new THREE.Vector3(22, 0.35, 14);
    this.camYaw = Math.PI * 0.21;   // Classic scenic coastal diorama angle (smoothly rotatable 360°!)
    this.camPitch = 0.74;           // ~42° Hearth & Harbor diorama angle
    this.camZoom = 1.24;            // 0.50 .. 6.0
    this.pixelScale = 2;            // Crisp studio pixel density default (2=sharp diorama, 3=balanced, 4=chunky)
    this.season = "default";
    this.timeOfDay = 0.34;          // [0..1]: 0.25 dawn, 0.36 warm morning-noon, 0.72 sunset, 0.90 night
    this.dayCycleAuto = false;      // 4 real minutes / game day (240s) per Law L11
    this.elapsedSec = 0;
    this.sceneTime = { value: 0 };

    // Low-Res Pixel RenderTarget + Fullscreen Nearest Blit + Warm Vignette
    this.rtW = 320;
    this.rtH = 180;
    const useHalfFloat = Boolean(
      this.renderer.capabilities.isWebGL2 &&
      (this.renderer.extensions.has("EXT_color_buffer_half_float") || this.renderer.extensions.has("EXT_color_buffer_float"))
    );
    this.rt = new THREE.WebGLRenderTarget(this.rtW, this.rtH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      type: useHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthBuffer: true,
    });
    this.rt.depthTexture = new THREE.DepthTexture(this.rtW,this.rtH,THREE.UnsignedIntType);
    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.rt.texture },
        tDepth: { value: this.rt.depthTexture },
        uDepthRange: { value: this.camera.far - this.camera.near },
        uPixelWorld: { value: 0.04 },
        uVignette: { value: 0.21 },
        uWarmth: { value: new THREE.Vector3(1.02, 1.01, 0.98) },
      },
      vertexShader: /* glsl */`
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */`
        uniform sampler2D tDiffuse, tDepth;
        uniform float uVignette, uPixelWorld, uDepthRange;
        uniform vec3 uWarmth;
        varying vec2 vUv;
        // Chênh độ sâu theo cặp đối xứng triệt độ dốc của mặt phẳng.
        float cavity(vec2 uv,vec2 stepUV,float center,float radius) {
          vec2 dz=(center-vec2(texture2D(tDepth,uv+stepUV).r,texture2D(tDepth,uv-stepUV).r))*uDepthRange;
          vec2 horizon=dz*inversesqrt(vec2(radius*radius)+dz*dz);
          return max(0.0,dot(horizon,1.0-smoothstep(vec2(0.42),vec2(1.42),abs(dz)))-0.09);
        }
        void main() {
          vec2 pixel=1.0/vec2(textureSize(tDiffuse,0));
          vec2 uv=(floor(vUv/pixel)+0.5)*pixel;
          vec3 col=texture2D(tDiffuse,uv).rgb;
          float depth=texture2D(tDepth,uv).r;
          float stepCount=clamp(floor(0.092/uPixelWorld+0.5),2.0,10.0);
          float shadow=0.0, edge=0.0;
          for(int i=0;i<4;i++){
            vec2 axis=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(1,1):vec2(1,-1);
            vec2 offset=round(normalize(axis)*stepCount);
            shadow+=cavity(uv,pixel*offset,depth,length(offset)*uPixelWorld);
            edge+=cavity(uv,pixel*axis,depth,length(axis)*uPixelWorld);
          }
          float ao=clamp(0.115*shadow+0.116*edge,0.0,0.59);
          col*=1.0-ao*vec3(1.0,0.91,0.78);
          float luma=dot(col,vec3(0.25,0.64,0.11));
          col=col*uWarmth+vec3(0.006,0.0075,0.017)*(1.0-smoothstep(0.0,0.28,luma));
          col*=1.025+0.055*smoothstep(0.18,0.84,luma);
          vec2 d=(uv-0.5)*1.414;
          col*=clamp(1.0-dot(d,d)*uVignette,0.76,1.0);
          gl_FragColor=vec4(col,1.0);
          #include <colorspace_fragment>
        }
      `,
      depthTest: false,
      depthWrite: false,
    });
    const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMat);
    this.postScene.add(postQuad);

    // Lighting rig: Directional Sun + Hemisphere Sky/Ground + Dynamic Night PointLights
    this.hemiLight = new THREE.HemisphereLight(0xcbe2ff, 0x5c6848, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4d6, 1.75);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1536, 1536);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 120;
    this.sunLight.shadow.bias = -0.00024;
    this.sunLight.shadow.normalBias = 0.017;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Groups for cleanly rebuilding world on seed/size change
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);
    this.foliageGroup = new THREE.Group();
    this.worldGroup.add(this.foliageGroup);
    this.entityGroup = new THREE.Group();
    this.scene.add(this.entityGroup);
    this.entity3dGroup = new THREE.Group();
    this.scene.add(this.entity3dGroup);
    this.fxGroup = new THREE.Group();
    this.scene.add(this.fxGroup);

    this.entityRenderMode = "3d"; // "3d" (articulated 3D-Pixelized voxel) | "2d" (original 2D pixel billboard)
    this.entity3dMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.entity3dVisuals = new Map();

    this.world = null;
    this.heightGrid = null;
    this.hW = 0;
    this.hH = 0;
    this.terrainUniforms = null;
    this.waterUniforms = null;
    this.texGeo = null;
    this.texOverlay = null;
    this.pointLights = [];
    this.glowMeshes = [];
    this.windmills = [];
    this.ships = [];
    this.smokePuffs = [];
    this.wakePuffs = [];
    this.treePlacements = { oaks: [], pines: [], orchards: [], bushes: [], boulders: [], crops: [], grasses: [] };
    this.spriteTextures = new Map();
    this.entityVisuals = new Map();
    this.followRing = null;
    this.gridOverlay = null;

    this._initFollowRing();
    this.updateSunAndAtmosphere();
  }

  _initFollowRing() {
    const ringGeo = new THREE.RingGeometry(0.42, 0.56, 20);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xfbe178,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthTest: true,
    });
    this.followRing = new THREE.Mesh(ringGeo, ringMat);
    this.followRing.visible = false;
    this.scene.add(this.followRing);
  }

  _clearGroup(grp) {
    while (grp.children.length > 0) {
      const ch = grp.children[0];
      grp.remove(ch);
      ch.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose();
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  }

  setSeason(seasonKey) {
    this.season = SEASON_THEMES[seasonKey] ? seasonKey : "default";
    const th = SEASON_THEMES[this.season];
    this.scene.background.setHex(th.bgHex);
    if (this.terrainUniforms) {
      this.terrainUniforms.uGrassA.value.setHex(th.grassA);
      this.terrainUniforms.uGrassB.value.setHex(th.grassB);
      this.terrainUniforms.uGrassC.value.setHex(th.grassC);
      this.terrainUniforms.uGrassSpeck.value.setHex(th.grassSpeck);
      this.terrainUniforms.uSavannaA.value.setHex(th.savannaA);
      this.terrainUniforms.uSavannaB.value.setHex(th.savannaB);
      this.terrainUniforms.uForestA.value.setHex(th.forestA);
      this.terrainUniforms.uForestB.value.setHex(th.forestB);
      this.terrainUniforms.uSandA.value.setHex(th.sandA);
      this.terrainUniforms.uSandB.value.setHex(th.sandB);
      this.terrainUniforms.uRoadA.value.setHex(th.roadA);
      this.terrainUniforms.uRoadB.value.setHex(th.roadB);
      this.terrainUniforms.uYardA.value.setHex(th.yardA);
      this.terrainUniforms.uYardB.value.setHex(th.yardB);
      this.terrainUniforms.uFarmSoil.value.setHex(th.farmSoil);
      this.terrainUniforms.uFarmCrop.value.setHex(th.farmCrop);
      this.terrainUniforms.uSwampA.value.setHex(th.swampA);
      this.terrainUniforms.uSwampB.value.setHex(th.swampB);
    }
    if (this.waterUniforms) {
      this.waterUniforms.uFoam.value.setHex(th.waterFoam);
      this.waterUniforms.uShallow.value.setHex(th.waterShallow);
      this.waterUniforms.uMid.value.setHex(th.waterMid);
      this.waterUniforms.uDeep.value.setHex(th.waterDeep);
    }
    if (this.world) {
      this._rebuildFoliageInstances();
    }
  }

  setEntityRenderMode(mode) {
    this.entityRenderMode = mode === "2d" ? "2d" : "3d";
    this.entity3dGroup.visible = this.entityRenderMode === "3d";
    this.entityGroup.visible = this.entityRenderMode === "2d";
  }

  setPixelScale(px) {
    this.autoDetail = px === 0;
    this.pixelScale = this.autoDetail ? 2 : clamp(Math.round(px), 1, 5);
    this.resize();
  }

  setTimeOfDay(t01) {
    this.timeOfDay = ((t01 % 1) + 1) % 1;
    this.updateSunAndAtmosphere();
  }

  updateSunAndAtmosphere() {
    // t in [0..1]: 0.0 midnight, 0.25 dawn, 0.50 noon, 0.75 dusk
    const t = this.timeOfDay;
    const sunAngle = (t - 0.25) * Math.PI * 2; // 0 at dawn, PI/2 at noon, PI at dusk
    const sunSin = Math.sin(sunAngle);
    const sunCos = Math.cos(sunAngle);
    const isDay = sunSin > -0.08;
    const dayFactor = clamp((sunSin + 0.12) / 0.52, 0, 1);
    const twilight = clamp(1.0 - Math.abs(sunSin - 0.08) / 0.28, 0, 1);

    // Position sun relative to current camera target so shadow frustum ALWAYS covers visible kingdom cleanly!
    const dist = 34;
    const sx = isDay ? sunCos * dist * 0.85 : -sunCos * dist * 0.65;
    const sy = Math.max(9, Math.abs(sunSin) * dist * 1.05 + 8);
    const sz = -dist * 0.55;
    // Hạn chế vùng bóng theo khung nhìn, nới biên cho vật ở ngoài màn hình.
    const shadow = this.sunLight.shadow;
    const extent = Math.max(12, Math.ceil(9 * Math.hypot(this.rtW / this.rtH, 1 / Math.sin(this.camPitch)) / this.camZoom + 3));
    if (shadow.camera.right !== extent) {
      Object.assign(shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent });
      shadow.camera.updateProjectionMatrix();
    }
    this.sunLight.position.set(this.camTarget.x + sx, sy, this.camTarget.z + sz);
    this.sunLight.target.position.set(this.camTarget.x, 0, this.camTarget.z);
    this.sunLight.target.updateMatrixWorld();

    // Blend sun & hemisphere colors across dawn -> warm daylight -> golden sunset -> blue moonlight
    const sunCol = new THREE.Color();
    const skyCol = new THREE.Color();
    const gndCol = new THREE.Color();
    if (dayFactor > 0.05) {
      sunCol.setHex(0xffedc7).lerp(new THREE.Color(0xff9c58), twilight * 0.85);
      skyCol.setHex(0xd6ecff).lerp(new THREE.Color(0xffb88c), twilight * 0.55);
      gndCol.setHex(0xb6a2ac).lerp(new THREE.Color(0x5a4745), twilight * 0.5);
      this.sunLight.intensity = 1.21 + 1.58 * dayFactor;
      this.hemiLight.intensity = 0.85 + 1.22 * dayFactor;
    } else {
      sunCol.setHex(0x87aff5);
      skyCol.setHex(0x7296d1);
      gndCol.setHex(0x374663);
      this.sunLight.intensity = 0.923;
      this.hemiLight.intensity = 1.021;
    }
    this.sunLight.color.copy(sunCol);
    this.hemiLight.color.copy(skyCol);
    this.hemiLight.groundColor.copy(gndCol);

    // Night warm firelight & window glow activation!
    const nightGlow = clamp(1.0 - dayFactor * 1.25 + twilight * 0.45, 0.15, 1.0);
    for (const pl of this.pointLights) {
      // Ban ngày vẫn vẽ ô sáng, chỉ tính ánh đèn hắt khi trời tối.
      pl.visible = nightGlow > 0.15;
      pl.intensity = pl.userData.baseIntensity * Math.max(0, (nightGlow - 0.15) / 0.85);
    }
    for (const gm of this.glowMeshes) {
      gm.material.color.setHex(gm.userData.baseHex).multiplyScalar(0.78 + 1.42 * nightGlow);
      gm.visible=gm.scale.z>0.1 || nightGlow>0.19;
    }

    // Gentle light tint for 2D billboard sprites so they harmonize with dusk/night yet stay readable
    this.spriteLightTint = new THREE.Color(0xffffff).lerp(
      twilight > 0.25 ? new THREE.Color(0xffd2a8) : new THREE.Color(0x9ab4da),
      clamp((1.0 - dayFactor) * 0.52 + twilight * 0.22, 0, 0.55)
    );
  }

  sampleHeight(wx, wz) {
    if (!this.heightGrid || !this.world) return 0.36;
    const fx = clamp(wx * this.hW / this.world.mw - 0.5, 0, this.hW - 1.001);
    const fz = clamp(wz * this.hH / this.world.mh - 0.5, 0, this.hH - 1.001);
    const x0 = Math.floor(fx), z0 = Math.floor(fz);
    const tx = fx - x0, tz = fz - z0;
    const h00 = this.heightGrid[z0 * this.hW + x0];
    const h10 = this.heightGrid[z0 * this.hW + x0 + 1];
    const h01 = this.heightGrid[(z0 + 1) * this.hW + x0];
    const h11 = this.heightGrid[(z0 + 1) * this.hW + x0 + 1];
    return (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
  }

  // -------------------------------------------------------------------------
  // Build Complete 3D-Pixelized World from Procedural World Grid
  // -------------------------------------------------------------------------
  buildWorld(w) {
    this.world = w;
    this._clearGroup(this.worldGroup);
    this.foliageGroup = new THREE.Group();
    this.worldGroup.add(this.foliageGroup);
    this._clearGroup(this.entityGroup);
    this._clearGroup(this.entity3dGroup);
    this.crowd = new Crowd(this.entity3dGroup);
    this._clearGroup(this.fxGroup);
    this.entityVisuals.clear();
    this.entity3dVisuals.clear();
    this.pointLights = [];
    this.glowMeshes = [];
    this.windmills = [];
    this.ships = [];
    this.smokePuffs = [];
    this.wakePuffs = [];
    this.gridOverlay = null;
    if (this.texGeo) { this.texGeo.dispose(); this.texGeo = null; }
    if (this.texOverlay) { this.texOverlay.dispose(); this.texOverlay = null; }

    const mw = w.mw, mh = w.mh;
    const SUB = 4;
    const sw = mw * SUB, sh = mh * SUB;
    this.hW = sw;
    this.hH = sh;

    // 1. Pre-plan original VuLivingWorld village structures around hubs & coasts so dirt yards bake cleanly!
    const occupied = new Set();
    const buildings = [];
    const wallCells = [];
    const halfWidth = type => type.startsWith("cottage") ? 0.86 :
      ({ citadel: 1.48, forge: 1.2, windmill: 1.44, watchtower: 0.62, lighthouse: 0.55 }[type] ?? 0.48);
    const fits = (x, z, type) => buildings.every(b =>
      Math.max(Math.abs(b.x - x), Math.abs(b.z - z)) >= halfWidth(type) + halfWidth(b.type));
    const harborPiers = [];
    const yardCells = new Set();
    const isW = (c) => WATER_CODES.has(c);
    const bAt = (x, y) => (x >= 0 && x < mw && y >= 0 && y < mh) ? w.baseGrid[y][x] : "O";
    const oAt = (x, y) => (x >= 0 && x < mw && y >= 0 && y < mh) ? (w.overGrid[y][x] || "") : "";

    const canBuildFootprint = (cx, cy, rad = 0) => {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 2 || x >= mw - 2 || y < 2 || y >= mh - 2) return false;
          const b = bAt(x, y);
          if (isW(b) || b === "B" || oAt(x, y)) return false;
          if (occupied.has(`${x},${y}`)) return false;
        }
      }
      return true;
    };
    const markFootprint = (cx, cy, rad = 0) => {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          occupied.add(`${cx + dx},${cy + dy}`);
          yardCells.add(`${cx + dx},${cy + dy}`);
        }
      }
    };

    // Place iconic landmarks at each settlement hub (Citadel Hall, Blacksmith Forge, Cottages, Market, Well, Watchtowers, Windmill, Wall Perimeter!)
    const hubs = w.hubs || [];
    hubs.forEach((hub, hIdx) => {
      // Main Hall / Keep near hub center
      let hallPlaced = false;
      for (let r = 1; r <= 4 && !hallPlaced; r++) {
        for (const [dx, dy] of [[0, -r], [r, 0], [-r, 0], [0, r], [r, -r], [-r, -r]]) {
          const hx = hub.x + dx, hy = hub.y + dy;
          if (canBuildFootprint(hx, hy, 1) && fits(hx + 0.5, hy + 0.5, "citadel")) {
            buildings.push({ type: hIdx === 0 ? "citadel" : "cottage0", x: hx + 0.5, z: hy + 0.5, rot: 0 });
            markFootprint(hx, hy, 1);
            hallPlaced = true;
            break;
          }
        }
      }
      // Forge, Cottages, Market Stalls, Well, Windmill, Lanterns around hub
      const slots = [
        [2, 2, "forge"], [-2, 2, "cottage0"], [3, -1, "cottage1"], [-3, -1, "cottage2"],
        [0, 2, "well"], [2, -2, "market0"], [-2, -2, "market1"], [4, 2, "windmill"],
        [-4, 1, "cottage0"], [1, -3, "cottage1"], [-1, 3, "cottage2"], [3, 3, "watchtower"],
        [-3, 3, "watchtower"], [-3, -3, "watchtower"], [3, -3, "watchtower"],
      ];
      for (const [ox, oy, type] of slots) {
        const rad = type === "forge" ? 1 : 0;
        // Thử ô kế bên nếu mái lấn công trình trước, quay cửa về trung tâm làng.
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const bx = hub.x + ox + dx, by = hub.y + oy + dy;
          if (!canBuildFootprint(bx, by, rad) || !fits(bx + 0.5, by + 0.5, type)) continue;
          const angle = Math.atan2(hub.x - bx, hub.y - by);
          const rot = type === "forge" ? 0 : Math.round(angle / (Math.PI / 2)) * Math.PI / 2;
          buildings.push({ type, x: bx + 0.5, z: by + 0.5, rot });
          markFootprint(bx, by, rad);
          break;
        }
      }

      // Fortified Stone Wall perimeter around primary hub (Hearth & Harbor signature walled town!)
      if (hIdx === 0) {
        const wr = 5;
        for (let wx = hub.x - wr; wx <= hub.x + wr; wx++) {
          for (const wy of [hub.y - wr, hub.y + wr]) {
            if (wx < 2 || wx >= mw - 2 || wy < 2 || wy >= mh - 2) continue;
            if (isW(bAt(wx, wy)) || oAt(wx, wy) || occupied.has(`${wx},${wy}`)) continue;
            // Leave tidy open gate gaps on cardinal axes
            if (Math.abs(wx - hub.x) <= 1 || !fits(wx + 0.5, wy + 0.5, "wall")) continue;
            wallCells.push({ x: wx + 0.5, z: wy + 0.5, rot: 0 });
            occupied.add(`${wx},${wy}`);
          }
        }
        for (let wy = hub.y - wr + 1; wy <= hub.y + wr - 1; wy++) {
          for (const wx of [hub.x - wr, hub.x + wr]) {
            if (wx < 2 || wx >= mw - 2 || wy < 2 || wy >= mh - 2) continue;
            if (isW(bAt(wx, wy)) || oAt(wx, wy) || occupied.has(`${wx},${wy}`)) continue;
            if (Math.abs(wy - hub.y) <= 1 || !fits(wx + 0.5, wy + 0.5, "wall")) continue;
            wallCells.push({ x: wx + 0.5, z: wy + 0.5, rot: Math.PI / 2 });
            occupied.add(`${wx},${wy}`);
          }
        }
      }
    });

    // Bỏ mẩu tường đứng lẻ, khép góc hai đoạn vuông góc.
    const wallKeys = new Set(wallCells.map(c => c.z * mw + c.x));
    for (let i = wallCells.length - 1; i >= 0; i--) {
      const c = wallCells[i];
      const key = c.z * mw + c.x;
      const vertical = wallKeys.has(key + mw) || wallKeys.has(key - mw);
      const horizontal = wallKeys.has(key + 1) || wallKeys.has(key - 1);
      if (!vertical && !horizontal) {
        occupied.delete(`${c.x - 0.5},${c.z - 0.5}`);
        wallCells.splice(i, 1);
      } else if (vertical && !c.rot) {
        c.corner = true;
      }
    }

    // Place 1 Coastal Harbor Lighthouse + 2 Wooden Piers along scenic shoreline near hub[0]
    let lighthousePlaced = false;
    const shoreSpots = [];
    for (let y = 3; y < mh - 3; y++) {
      for (let x = 3; x < mw - 3; x++) {
        if (isW(bAt(x, y)) || oAt(x, y) || occupied.has(`${x},${y}`)) continue;
        // Check adjacent open sea (water + 1 step further water)
        for (const [dx, dy, rot] of [[0, 1, 0], [0, -1, Math.PI], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2]]) {
          if (isW(bAt(x + dx, y + dy)) && isW(bAt(x + dx * 2, y + dy * 2))) {
            const dHub = hubs[0] ? Math.hypot(x - hubs[0].x, y - hubs[0].y) : 10;
            shoreSpots.push({ x, y, dx, dy, rot, dHub });
            break;
          }
        }
      }
    }
    shoreSpots.sort((a, b) => a.dHub - b.dHub);
    for (const sp of shoreSpots) {
      if (!lighthousePlaced) {
        if (!fits(sp.x + 0.5, sp.y + 0.5, "lighthouse")) continue;
        buildings.push({ type: "lighthouse", x: sp.x + 0.5, z: sp.y + 0.5, rot: sp.rot });
        markFootprint(sp.x, sp.y, 0);
        lighthousePlaced = true;
      } else if (fits(sp.x + 0.5, sp.y + 0.5, "pier") && harborPiers.length < 3 && harborPiers.every((p) => Math.hypot(p.gx - sp.x, p.gy - sp.y) >= 4.0)) {
        harborPiers.push({
          gx: sp.x, gy: sp.y,
          x: sp.x + 0.5 + sp.dx * 0.95,
          z: sp.y + 0.5 + sp.dy * 0.95,
          rot: sp.rot,
        });
        markFootprint(sp.x, sp.y, 0);
      }
      if (lighthousePlaced && harborPiers.length >= 3) break;
    }

    // 2. Build 4x High-Res Distance Fields & Dual Splatmaps (ZERO tile borders!)
    const waterMask = new Uint8Array(sw * sh);
    const landMask = new Uint8Array(sw * sh);
    const forestF = new Float32Array(sw * sh);
    const savannaF = new Float32Array(sw * sh);
    const roadF = new Float32Array(sw * sh);
    const yardF = new Float32Array(sw * sh);
    const farmF = new Float32Array(sw * sh);
    const swampF = new Float32Array(sw * sh);
    const rawH = new Float32Array(sw * sh);

    for (let sy = 0; sy < sh; sy++) {
      const gy = Math.floor(sy / SUB);
      const ly = (sy % SUB + 0.5) / SUB;
      for (let sx = 0; sx < sw; sx++) {
        const gx = Math.floor(sx / SUB);
        const lx = (sx % SUB + 0.5) / SUB;
        const i = sy * sw + sx;
        const b = bAt(gx, gy);
        const ov = oAt(gx, gy);
        const water = isW(b);
        waterMask[i] = water ? 1 : 0;
        landMask[i] = water ? 0 : 1;

        if (b === "F" || b === "J") forestF[i] = 1.0;
        if (b === "S") savannaF[i] = 1.0;
        if (b === "B" || b === "U") swampF[i] = 1.0;
        if (yardCells.has(`${gx},${gy}`)) yardF[i] = 1.0;
        if (ov === "P") farmF[i] = 1.0;

        // Crisp slender road ribbons connecting cardinal neighbors cleanly
        if (ov === "C" || ov === "D" || ov === "K") {
          const halfW = 0.27;
          let onR = Math.abs(lx - 0.5) <= halfW && Math.abs(ly - 0.5) <= halfW;
          const isR = (x, y) => { const c = oAt(x, y); return c === "C" || c === "D" || c === "K"; };
          if (isR(gx, gy - 1) && ly <= 0.5 && Math.abs(lx - 0.5) <= halfW) onR = true;
          if (isR(gx, gy + 1) && ly >= 0.5 && Math.abs(lx - 0.5) <= halfW) onR = true;
          if (isR(gx - 1, gy) && lx <= 0.5 && Math.abs(ly - 0.5) <= halfW) onR = true;
          if (isR(gx + 1, gy) && lx >= 0.5 && Math.abs(ly - 0.5) <= halfW) onR = true;
          if (onR) roadF[i] = 1.0;
        }

        // Smooth natural terrain relief (flat villages & roads, gentle coastal beach slope, rolling wooded hills)
        if (b === "O") rawH[i] = -0.68;
        else if (water) rawH[i] = -0.24;
        else if (b === "A") rawH[i] = 0.16;
        else if (b === "B" || b === "U") rawH[i] = 0.24;
        else if ((b === "F" || b === "J") && !ov && !occupied.has(`${gx},${gy}`)) rawH[i] = 0.54;
        else rawH[i] = 0.36;
      }
    }

    const maxWaterPx = SUB * 4.5;
    const maxLandPx = SUB * 3.0;
    const distFromLand = computeDistanceField(landMask, sw, sh, maxWaterPx);
    const distFromWater = computeDistanceField(waterMask, sw, sh, maxLandPx);
    const smForest = boxBlurField(forestF, sw, sh, 3);
    const smSavanna = boxBlurField(savannaF, sw, sh, 3);
    const smSwamp = boxBlurField(swampF, sw, sh, 2);
    const smYard = boxBlurField(yardF, sw, sh, 1);
    const smHeight = boxBlurField(rawH, sw, sh, 3);

    // Flatten village hubs/roads cleanly on height grid while preserving soft coastlines
    for (let i = 0; i < sw * sh; i++) {
      if (roadF[i] > 0.5 || yardF[i] > 0.5 || farmF[i] > 0.5) {
        smHeight[i] = Math.max(smHeight[i], 0.34);
      }
    }
    this.heightGrid = smHeight;

    const geoData = new Uint8Array(sw * sh * 4);
    const ovData = new Uint8Array(sw * sh * 4);
    for (let i = 0; i < sw * sh; i++) {
      const k = i * 4;
      geoData[k]     = Math.round(clamp(distFromLand[i] / maxWaterPx, 0, 1) * 255);
      geoData[k + 1] = Math.round(clamp(distFromWater[i] / maxLandPx, 0, 1) * 255);
      geoData[k + 2] = Math.round(clamp(smForest[i], 0, 1) * 255);
      geoData[k + 3] = Math.round(clamp(smSavanna[i], 0, 1) * 255);

      ovData[k]     = Math.round(clamp(roadF[i], 0, 1) * 255);
      ovData[k + 1] = Math.round(clamp(smYard[i], 0, 1) * 255);
      ovData[k + 2] = Math.round(clamp(farmF[i], 0, 1) * 255);
      ovData[k + 3] = Math.round(clamp(smSwamp[i], 0, 1) * 255);
    }

    this.texGeo = new THREE.DataTexture(geoData, sw, sh, THREE.RGBAFormat);
    this.texGeo.minFilter = THREE.LinearFilter;
    this.texGeo.magFilter = THREE.LinearFilter;
    this.texGeo.wrapS = THREE.ClampToEdgeWrapping;
    this.texGeo.wrapT = THREE.ClampToEdgeWrapping;
    this.texGeo.needsUpdate = true;

    this.texOverlay = new THREE.DataTexture(ovData, sw, sh, THREE.RGBAFormat);
    this.texOverlay.minFilter = THREE.LinearFilter;
    this.texOverlay.magFilter = THREE.LinearFilter;
    this.texOverlay.wrapS = THREE.ClampToEdgeWrapping;
    this.texOverlay.wrapT = THREE.ClampToEdgeWrapping;
    this.texOverlay.needsUpdate = true;

    // 3. Build Continuous 3D Terrain Mesh with Custom Quantized Splatmap Shader (Receives Sun Shadows!)
    const segX = Math.min(132, mw * 3);
    const segZ = Math.min(96, mh * 3);
    const terrainGeo = new THREE.PlaneGeometry(mw, mh, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);
    terrainGeo.translate(mw / 2, 0, mh / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const wx = tPos.getX(i);
      const wz = tPos.getZ(i);
      tPos.setY(i, this.sampleHeight(wx, wz));
    }
    terrainGeo.computeVertexNormals();

    const th = SEASON_THEMES[this.season];
    this.terrainUniforms = {
      uGeoMap: { value: this.texGeo },
      uOvMap: { value: this.texOverlay },
      uWorldSize: { value: new THREE.Vector2(mw, mh) },
      uGrassA: { value: new THREE.Color(th.grassA) },
      uGrassB: { value: new THREE.Color(th.grassB) },
      uGrassC: { value: new THREE.Color(th.grassC) },
      uGrassSpeck: { value: new THREE.Color(th.grassSpeck) },
      uSavannaA: { value: new THREE.Color(th.savannaA) },
      uSavannaB: { value: new THREE.Color(th.savannaB) },
      uForestA: { value: new THREE.Color(th.forestA) },
      uForestB: { value: new THREE.Color(th.forestB) },
      uSandA: { value: new THREE.Color(th.sandA) },
      uSandB: { value: new THREE.Color(th.sandB) },
      uRoadA: { value: new THREE.Color(th.roadA) },
      uRoadB: { value: new THREE.Color(th.roadB) },
      uYardA: { value: new THREE.Color(th.yardA) },
      uYardB: { value: new THREE.Color(th.yardB) },
      uFarmSoil: { value: new THREE.Color(th.farmSoil) },
      uFarmCrop: { value: new THREE.Color(th.farmCrop) },
      uSwampA: { value: new THREE.Color(th.swampA) },
      uSwampB: { value: new THREE.Color(th.swampB) },
    };

    const terrainMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    terrainMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.terrainUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWPos;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", /* glsl */`
          #include <common>
          varying vec3 vWPos;
          uniform sampler2D uGeoMap;
          uniform sampler2D uOvMap;
          uniform vec2 uWorldSize;
          uniform vec3 uGrassA, uGrassB, uGrassC, uGrassSpeck;
          uniform vec3 uSavannaA, uSavannaB, uForestA, uForestB;
          uniform vec3 uSandA, uSandB, uRoadA, uRoadB, uYardA, uYardB;
          uniform vec3 uFarmSoil, uFarmCrop, uSwampA, uSwampB;

          float vlwHash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float vlwNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(vlwHash(i), vlwHash(i + vec2(1.0, 0.0)), u.x),
              mix(vlwHash(i + vec2(0.0, 1.0)), vlwHash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
          float vlwFbm(vec2 p) {
            return 0.62 * vlwNoise(p) + 0.38 * vlwNoise(p * 2.13 + vec2(5.2, 1.3));
          }
        `)
        .replace("#include <map_fragment>", /* glsl */`
          // Snap sampling slightly in world-space for ultra-crisp pixel-art biome patches!
          vec2 wp = floor(vWPos.xz * 8.0) / 8.0;
          vec2 mapUv = clamp(vWPos.xz / uWorldSize, 0.001, 0.999);
          vec4 geo = texture2D(uGeoMap, mapUv);
          vec4 ov  = texture2D(uOvMap,  mapUv);

          float landDist = geo.g;
          float forestW  = geo.b;
          float savW     = geo.a;
          float roadW    = ov.r;
          float yardW    = ov.g;
          float farmW    = ov.b;
          float swampW   = ov.a;

          // Broad calm low-contrast meadow patches (EXACT Hearth & Harbor feel, ZERO tile seams!)
          float nBroad = vlwFbm(wp * 0.42);
          float nMed   = vlwFbm(wp * 1.15 + vec2(12.4, 7.1));
          float speck  = vlwHash(floor(vWPos.xz * 4.5));

          vec3 col = (nBroad > 0.60) ? uGrassA : ((nBroad < 0.36) ? uGrassC : uGrassB);
          if (speck > 0.986 && nBroad > 0.44) col = uGrassSpeck;

          // Savanna sunlit golden plains
          float savMask = step(0.48, savW + (nMed - 0.5) * 0.24);
          vec3 savCol = (nBroad > 0.52) ? uSavannaA : uSavannaB;
          col = mix(col, savCol, savMask);

          // Woodland mossy floor
          float forMask = step(0.48, forestW + (nMed - 0.5) * 0.24);
          vec3 forCol = (nBroad > 0.50) ? uForestA : uForestB;
          col = mix(col, forCol, forMask);

          // Marsh / swamp damp peat
          float swMask = step(0.46, swampW + (nMed - 0.5) * 0.20);
          vec3 swCol = (nMed > 0.52) ? uSwampA : uSwampB;
          col = mix(col, swCol, swMask);

          // Điểm cỏ sáng và tối theo cụm, để trống phần lớn nền.
          float fleck = vlwHash(floor(vWPos.xz * 8.0));
          if (speck > 0.76 && fleck > 0.60) {
            col *= fleck > 0.78 ? vec3(1.19,1.13,1.04) : vec3(0.78,0.84,0.90);
          }
          // Smooth organic sandy beach along shoreline (landDist near 0)
          float beachEdge = 0.22 + (nMed - 0.5) * 0.12;
          if (landDist < beachEdge) {
            col = (nBroad > 0.48) ? uSandA : uSandB;
          }

          // Village dirt yards under buildings (warm packed earth)
          if (yardW > 0.42 && landDist >= beachEdge * 0.55) {
            col = (nMed > 0.50) ? uYardA : uYardB;
          }

          // Clean flat warm-stone village roads (ZERO busy grid lines!)
          if (roadW > 0.42) {
            vec2 stone = vWPos.xz * vec2(3.6, 5.0);
            stone.x += 0.5 * mod(floor(stone.y), 2.0);
            float pebble = vlwHash(floor(stone));
            col = mix(uRoadB, uRoadA, step(0.48, pebble));
            if (min(fract(stone.x), fract(stone.y)) < 0.075) col *= 0.78;
          }

          // Neat plowed golden-wheat farmland rows
          if (farmW > 0.45) {
            float furrow = fract(vWPos.z * 4.0);
            col = mix(uFarmSoil, uFarmCrop, furrow > 0.26 ? 0.46 : 0.16);
          }

          // Đá dăm sáng và vệt cỏ tối ở rìa đường, không trải kín mặt cỏ.
          vec2 grainCell=floor(vWPos.xz*vec2(16.0,22.0));
          float grain=fract(52.982*fract(dot(grainCell,vec2(0.06711,0.00583))+0.371*vlwHash(floor(wp*1.9))));
          float rim=max(roadW,yardW);
          if(rim>0.14 && rim<0.49 && grain>0.73) col=mix(col,uRoadB,0.63);
          if(rim<0.42 && farmW<0.45){
            float groundNoise=vlwFbm(wp*2.18);
            col*=groundNoise<0.37?vec3(0.80,0.88,0.85):groundNoise>0.61?vec3(1.12,1.07,1.01):vec3(1.);
            if(grain>0.964 && groundNoise<0.51) col*=1.17;
          }
          diffuseColor.rgb = col;
        `);
    };

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.worldGroup.add(terrainMesh);

    // 4. Build Depth-Based Real-Time Water Plane (Surf Foam Waves + Sea Swells + Receives Shadows!)
    const waterGeo = new THREE.PlaneGeometry(mw + 28, mh + 28, 1, 1);
    waterGeo.rotateX(-Math.PI / 2);
    waterGeo.translate(mw / 2, 0.0, mh / 2);

    this.waterUniforms = {
      uGeoMap: { value: this.texGeo },
      uWorldSize: { value: new THREE.Vector2(mw, mh) },
      uTime: this.sceneTime,
      uFoam: { value: new THREE.Color(th.waterFoam) },
      uShallow: { value: new THREE.Color(th.waterShallow) },
      uMid: { value: new THREE.Color(th.waterMid) },
      uDeep: { value: new THREE.Color(th.waterDeep) },
    };

    const waterMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: true,
    });
    waterMat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.waterUniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vWPos;`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`);

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", /* glsl */`
          #include <common>
          varying vec3 vWPos;
          uniform sampler2D uGeoMap;
          uniform vec2 uWorldSize;
          uniform float uTime;
          uniform vec3 uFoam, uShallow, uMid, uDeep;

          float wHash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          float wNoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(wHash(i), wHash(i + vec2(1.0, 0.0)), u.x),
              mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }
        `)
        .replace("#include <map_fragment>", /* glsl */`
          vec2 wp = floor(vWPos.xz * 7.0) / 7.0;
          vec2 mapUv = vWPos.xz / uWorldSize;
          bool inBounds = mapUv.x >= 0.0 && mapUv.x <= 1.0 && mapUv.y >= 0.0 && mapUv.y <= 1.0;
          float wDist = inBounds ? texture2D(uGeoMap, mapUv).r : 1.0;

          float nWave = wNoise(wp * 0.75 + vec2(uTime * 0.16, -uTime * 0.10));
          float dEff  = wDist + (nWave - 0.5) * 0.08;

          // Chia nước thành dải màu, nhiễu neo theo mặt đất để tránh rung.
          float rib=wNoise(vec2(wp.x*2.7-wp.y*0.6,wp.y*4.4)+uTime*0.15);
          float zone=dEff+(rib-0.5)*0.064;
          float shallows=floor(5.0*smoothstep(0.027,0.34,zone))/5.0;
          float offshore=floor(5.0*smoothstep(0.29,0.79,zone))/5.0;
          vec3 wCol=mix(mix(uShallow,uMid,shallows),uDeep,offshore);
          float alpha=mix(0.71,1.0,smoothstep(0.0,0.23,dEff));
          float surf=sin(dEff*32.0+uTime*1.85+nWave*4.2);
          if(wDist>0.001 && wDist<0.27){
            float curl=smoothstep(0.34,0.72,rib);
            float line=1.0-smoothstep(0.012,0.036,dEff-0.017*sin(uTime*1.7+nWave*7.0));
            float broken=step(0.86,surf)*curl*0.75;
            wCol=mix(wCol,uFoam,max(line*(0.27+0.65*curl),broken));
            alpha=max(alpha,line*0.91);
          }

          // Gentle diagonal open-sea current swells & subtle soft cyan-white sun glints
          float swell = sin((wp.x * 1.15 - wp.y * 0.85) * 1.65 - uTime * 0.75 + nWave * 2.4);
          if (dEff >= 0.36 && swell > 0.84 && nWave > 0.49) {
            wCol = mix(wCol, uMid, 0.23);
          }
          float glintCell = wNoise(vec2(wp.x * 1.5 + uTime * 0.22, wp.y * 1.5 - uTime * 0.14));
          vec2 fine=floor(vWPos.xz*24.0)/24.0;
          float glintFine=wNoise(vec2(fine.x*3.1-uTime*0.35,fine.y*14.2+uTime*0.41));
          wCol*=0.96+0.026*floor(rib*4.0);
          if (dEff >= 0.32 && glintCell * glintFine > 0.65) {
            wCol = mix(wCol,uFoam,0.41);
          }

          diffuseColor = vec4(wCol, clamp(alpha, 0.0, 1.0));
        `);
    };

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.receiveShadow = true;
    this.worldGroup.add(waterMesh);

    // 5. Place 3D Village Buildings, Citadel, Stone Walls, Harbor Lighthouse, Piers & Windmills!
    const sharedMat = makeSceneryMaterial();
    const addStaticBuilding = (geo, x, z, rot = 0, yOverride = null) => {
      const m = new THREE.Mesh(geo, sharedMat);
      const y = yOverride !== null ? yOverride : Math.max(0.18, this.sampleHeight(x, z) - 0.04);
      m.position.set(x, y, z);
      m.rotation.y = rot;
      m.castShadow = true;
      m.receiveShadow = true;
      this.worldGroup.add(m);
      return m;
    };

    const addWarmGlow = (x, y, z, colorHex, lightIntensity = 2.8, dist = 5.5, size = 0.18) => {
      const gMat = new THREE.MeshBasicMaterial({ color: colorHex });
      const gm = new THREE.Mesh(new THREE.SphereGeometry(size*0.606,10,6),gMat);
      gm.position.set(x, y, z);
      gm.userData.baseHex = colorHex;
      this.worldGroup.add(gm);
      this.glowMeshes.push(gm);

      if (this.pointLights.length < 7 && lightIntensity > 0) {
        const pl = new THREE.PointLight(colorHex, lightIntensity, dist, 1.7);
        pl.position.set(x, y + 0.15, z);
        pl.userData.baseIntensity = lightIntensity;
        this.worldGroup.add(pl);
        this.pointLights.push(pl);
      }
    };

    for (const b of buildings) {
      const by = Math.max(0.18, this.sampleHeight(b.x, b.z) - 0.04);
      if (b.type === "citadel") {
        addStaticBuilding(makeCitadelHallGeometry(), b.x, b.z, b.rot, by);
        addWarmGlow(b.x, by + 0.94, b.z + 1.19, 0xffd370, 2.6, 6.0, 0.16);
      } else if (b.type === "forge") {
        addStaticBuilding(makeForgeGeometry(), b.x, b.z, b.rot, by);
        // Cozy glowing blacksmith furnace + real warm firelight!
        addWarmGlow(b.x + 0.54, by + 0.42, b.z - 0.06, 0xffae34, 4.2, 7.5, 0.28);
        this.smokePuffs.push({ x: b.x + 0.54, y: by + 1.82, z: b.z - 0.34, t: 0.0, dark: true });
      } else if (b.type.startsWith("cottage")) {
        const vIdx = Number(b.type.slice(-1)) || 0;
        addStaticBuilding(makeCottageGeometry(vIdx), b.x, b.z, b.rot, by);
        // Subtle glowing cottage window at night + rising chimney smoke
        // Cùng phép xoay với nhà, cả vị trí cửa lẫn ống khói.
        const sin = Math.sin(b.rot), cos = Math.cos(b.rot);
        const wx = b.x - 0.369 * cos + 0.663 * sin;
        const wz = b.z + 0.369 * sin + 0.663 * cos;
        addWarmGlow(wx, by+0.731,wz,0xffc164,0,0,0.217);
        const pane=this.glowMeshes.at(-1);
        pane.rotation.y=b.rot;
        pane.scale.set(1.039,1.451,0.068);
        this.smokePuffs.push({ x: b.x - 0.50 * cos - 0.26 * sin, y: by + 2.21, z: b.z + 0.50 * sin - 0.26 * cos, t: Math.random(), dark: false });
      } else if (b.type === "well") {
        addStaticBuilding(makeWellGeometry(), b.x, b.z, b.rot, by);
      } else if (b.type.startsWith("market")) {
        const stripe = b.type === "market0" ? 0xc84336 : 0x2e64a8;
        addStaticBuilding(makeMarketStallGeometry(stripe), b.x, b.z, b.rot, by);
      } else if (b.type === "watchtower") {
        addStaticBuilding(makeWatchtowerGeometry(), b.x, b.z, b.rot, by);
        addWarmGlow(b.x, by + 1.98, b.z, 0xffbc48, 2.2, 5.5, 0.18);
      } else if (b.type === "lighthouse") {
        addStaticBuilding(makeLighthouseGeometry(), b.x, b.z, b.rot, by);
        addWarmGlow(b.x, by + 2.74, b.z, 0xffe896, 4.5, 9.0, 0.44);
      } else if (b.type === "windmill") {
        addStaticBuilding(makeWindmillTowerGeometry(), b.x, b.z, 0, by);
        const sails = new THREE.Mesh(makeWindmillSailsGeometry(), sharedMat);
        sails.position.set(b.x, by + 1.88, b.z + 0.55);
        sails.castShadow = true;
        this.worldGroup.add(sails);
        this.windmills.push(sails);
      }
    }

    // Instanced Stone Wall segments
    if (wallCells.length > 0) {
      const wallGeo = makeWallSegmentGeometry();
      const wallInst = new THREE.InstancedMesh(wallGeo, sharedMat, wallCells.length);
      wallInst.castShadow = true;
      wallInst.receiveShadow = true;
      const dObj = new THREE.Object3D();
      wallCells.forEach((wc, idx) => {
        dObj.position.set(wc.x, Math.max(0.24, this.sampleHeight(wc.x, wc.z) - 0.04), wc.z);
        dObj.rotation.set(0, wc.rot, 0);
        dObj.scale.set(1, 1, wc.corner ? 2.4 : 1);
        dObj.updateMatrix();
        wallInst.setMatrixAt(idx, dObj.matrix);
      });
      wallInst.instanceMatrix.needsUpdate = true;
      this.worldGroup.add(wallInst);
    }

    // Coastal Wooden Piers + Street Lanterns near cobble roads
    const pierGeo = makePierGeometry();
    for (const p of harborPiers) {
      addStaticBuilding(pierGeo.clone(), p.x, p.z, p.rot, 0.02);
    }
    pierGeo.dispose();

    const lanternGeo = makeLanternPostGeometry();
    let lanternCount = 0;
    for (let y = 2; y < mh - 2 && lanternCount < 6; y += 3) {
      for (let x = 2; x < mw - 2 && lanternCount < 6; x += 4) {
        if (oAt(x, y) || isW(bAt(x, y)) || occupied.has(`${x},${y}`)) continue;
        const nearC = oAt(x + 1, y) === "C" || oAt(x - 1, y) === "C" || oAt(x, y + 1) === "C" || oAt(x, y - 1) === "C";
        if (nearC && fits(x + 0.5, y + 0.5, "lantern")) {
          const ly = Math.max(0.24, this.sampleHeight(x + 0.5, y + 0.5) - 0.02);
          addStaticBuilding(lanternGeo.clone(), x + 0.5, y + 0.5, 0, ly);
          addWarmGlow(x + 0.68, ly + 0.88, y + 0.5, 0xffd26a, 1.8, 4.5, 0.14);
          occupied.add(`${x},${y}`);
          lanternCount++;
        }
      }
    }
    lanternGeo.dispose();

    // 6. Scatter Natural Breathing Groves of 3D Trees, Bushes & Mossy Boulders!
    const oaks = [], pines = [], orchards = [], bushes = [], boulders = [];
    const crops = [], grasses = [], flowers = [];
    for (let y = 1; y < mh - 1; y++) {
      for (let x = 1; x < mw - 1; x++) {
        const b = bAt(x, y);
        const ov = oAt(x, y);
        if (ov === "P") {
          crops.push({ x: x + 0.5, y: this.sampleHeight(x + 0.5, y + 0.5) - 0.04, z: y + 0.5, rot: 0, sc: 1 });
        }
        if (isW(b) || ov || occupied.has(`${x},${y}`)) continue;
        const h = hash2i(x, y, w.seed + 71);
        const jx = x + 0.25 + ((h & 15) / 15) * 0.5;
        const jz = y + 0.25 + (((h >> 4) & 15) / 15) * 0.5;
        const py = this.sampleHeight(jx, jz) - 0.04;
        const rot = ((h >> 8) & 7) * (Math.PI / 4);
        const sc = 0.85 + (((h >> 11) & 7) / 7) * 0.34;

        if (["G","S","F","J"].includes(b) && py>0.217) {
          const nearPath=[[1,0],[0,1],[-1,0],[0,-1]].some(([dx,dy])=>
            oAt(x+dx,y+dy) || occupied.has(`${x+dx},${y+dy}`));
          if(nearPath || h%4===0 || (b==="F" && h%2===0)){
            (h%5===0?flowers:grasses).push({x:jx,y:py,z:jz,rot,sc:sc*(0.57+0.48*((h>>>18)%9)/8)});
          }
        }
        if (b === "F" || b === "J") {
          // Lush breathable woodland groves (mix of Pines & Oaks with open sightlines!)
          if (h % 5 < 2) {
            (h % 3 === 0 ? oaks : pines).push({ x: jx, y: py, z: jz, rot, sc });
          } else if (h % 13 === 0) {
            bushes.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.9 });
          }
        } else if (b === "G") {
          // Keep open meadows serene & spacious (<4% scattered groves & orchard trees!)
          if (h % 37 === 0) {
            orchards.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.95 });
          } else if (h % 43 === 1) {
            oaks.push({ x: jx, y: py, z: jz, rot, sc });
          } else if (h % 59 === 2) {
            bushes.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.85 });
          }
        } else if (b === "S") {
          // Wide sunlit golden plains with occasional stone outcrop or dry oak
          if (h % 47 === 0) boulders.push({ x: jx, y: py, z: jz, rot, sc });
          else if (h % 79 === 3) oaks.push({ x: jx, y: py, z: jz, rot, sc: sc * 0.88 });
        }
      }
    }
    // Dùng chung vị trí với bộ chọn đích và kiểm tra đường đi của demo.
    w.walkTargets = new Map();
    w.blockedCells = new Set();
    for (const key of occupied) {
      const [x, z] = key.split(",").map(Number);
      w.blockedCells.add(z * mw + x);
    }
    for (const item of [...oaks, ...pines, ...orchards, ...boulders]) {
      w.blockedCells.add(Math.floor(item.z) * mw + Math.floor(item.x));
    }
    this.treePlacements = { oaks, pines, orchards, bushes, boulders, crops, grasses, flowers };
    this._rebuildFoliageInstances();

    // 7. Spawn Sailing Wooden Boats / Longships patrolling open sea lanes!
    const seaTiles = [];
    for (let y = 2; y < mh - 2; y++) {
      for (let x = 2; x < mw - 2; x++) {
        if (bAt(x, y) === "O" && bAt(x + 1, y) === "O" && bAt(x - 1, y) === "O" && bAt(x, y + 1) === "O" && bAt(x, y - 1) === "O") {
          seaTiles.push({ x: x + 0.5, z: y + 0.5 });
        }
      }
    }
    const shipColors = [0x2a5ca8, 0xb8382e, 0xd4a438, 0x2e8268];
    const targetShips = Math.min(6, Math.floor(seaTiles.length / 22));
    for (let s = 0; s < targetShips; s++) {
      const pick = seaTiles[Math.floor(((s + 0.5) / Math.max(1, targetShips)) * seaTiles.length)];
      if (!pick) break;
      const shipMesh = new THREE.Mesh(makeShipGeometry(shipColors[s % shipColors.length]), sharedMat);
      shipMesh.castShadow = true;
      shipMesh.receiveShadow = true;
      shipMesh.position.set(pick.x, 0.02, pick.z);
      this.worldGroup.add(shipMesh);
      this.ships.push({
        mesh: shipMesh,
        cx: pick.x,
        cz: pick.z,
        rx: 1.6 + (s % 3) * 0.7,
        rz: 1.1 + ((s + 1) % 3) * 0.6,
        phase: s * 1.35,
        speed: 0.24 + (s % 3) * 0.06,
        wakeAcc: 0,
      });
    }

    // 8. Initialize Smoke & Ship V-Wake Particle Pools (Crisp Tiny Pixel Cubes!)
    this._initFxParticles();

    // 9. Optional subtle world grid overlay (toggled via UI checkbox)
    const gridHelper = new THREE.GridHelper(Math.max(mw, mh), Math.max(mw, mh), 0xffffff, 0xffffff);
    gridHelper.position.set(mw / 2, 0.40, mh / 2);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.14;
    gridHelper.visible = false;
    this.worldGroup.add(gridHelper);
    this.gridOverlay = gridHelper;

    this.centerCamera();
    this.updateSunAndAtmosphere();
  }

  _rebuildFoliageInstances() {
    this._clearGroup(this.foliageGroup);
    const th = SEASON_THEMES[this.season];
    const mat = makeSceneryMaterial(this.sceneTime);
    const dObj = new THREE.Object3D();

    const addInst = (list, geo) => {
      if (!list.length) { geo.dispose(); return; }
      const inst = new THREE.InstancedMesh(geo, mat, list.length);
      inst.castShadow = list !== this.treePlacements.grasses && list !== this.treePlacements.crops;
      inst.receiveShadow = true;
      list.forEach((p, idx) => {
        dObj.position.set(p.x, p.y, p.z);
        dObj.rotation.set(0, p.rot, 0);
        dObj.scale.setScalar(p.sc);
        dObj.updateMatrix();
        inst.setMatrixAt(idx, dObj.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      this.foliageGroup.add(inst);
    };

    addInst(this.treePlacements.oaks, makeOakTreeGeometry(th));
    addInst(this.treePlacements.pines, makePineTreeGeometry(th));
    addInst(this.treePlacements.orchards, makeOrchardTreeGeometry(th));
    addInst(this.treePlacements.bushes, makeBushGeometry(th));
    addInst(this.treePlacements.boulders, makeBoulderGeometry(th));

    // Các luống so le. Từng loại dùng một lệnh vẽ cho toàn bản đồ.
    const stalks = [];
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 5; i++) {
        const h = hash2i(i, row);
        for(let k=-1;k<=1;k++){
          const height=0.168+((h+7*k)%9)*0.011;
          const dx=k*0.039+0.022;
          stalks.push(profile(i*0.19-0.38+k*0.051,row*0.25-0.35+0.029*k,[
            [-0.049,0.041,0.043,th.farmSoil],[height*0.67,0.035,0.039,th.savannaB,dx*0.41],
            [height,0.074,0.076,th.farmCrop,dx],[height+0.069,0.016,0.02,0xffda72,dx*1.66]],4));
        }
      }
    }
    addInst(this.treePlacements.crops, mergeColoredBoxes(stalks));
    addInst(this.treePlacements.grasses,meadow(th,null));
    // Dương xỉ và nấm dưới chân cây, tránh phần dốc xuống mặt nước.
    const moss=mergeColoredBoxes([
      ...Array.from({length:8},(_,j)=>{
        const x=Math.cos(j*2.4),z=Math.sin(j*2.4);
        return profile(0,0,[[0.006,0.023,0.033,th.forestB],[0.109,0.096,0.067,th.oakMid,x*0.074,z*0.074],
          [0.167+j%3*0.034,0.012,0.017,th.oakHi,x*0.182,z*0.175]],5);
      }),
      ...[0,1,2].map(j=>{
        const h=0.128-j*0.027;
        return profile(0.121+j*0.063,-0.153+j*0.09,[[0,0.039,0.035,0xf4deb4],[h,0.034,0.036,0xffdfb8],
          [h+0.012,0.143-j*0.016,0.139-j*0.016,0xf6b482],[h+0.059,0.088,0.076,0xbc3b2d],
          [h+0.074,0.045,0.031,0xf28b45]],7);
      }),
    ]);
    const roots=[];
    if(this.season!=="winter"){
      for(const item of [...this.treePlacements.oaks,...this.treePlacements.pines]){
        const {x,z,rot,sc}=item;
        if(hash2i(Math.floor(x),Math.floor(z))%3===1)continue;
        const a=x+Math.cos(rot)*0.37,b=z+Math.sin(rot)*0.39;
        const y=this.sampleHeight(a,b);
        if(y>0.225)roots.push({x:a,y:y-0.024,z:b,rot,sc});
      }
    }
    addInst(roots,moss);
    addInst(this.treePlacements.flowers,meadow(th,this.season==="winter"?null:
      this.season==="spring"?0xff9baf:0xffefbf));
  }

  _initFxParticles() {
    const wisp = new THREE.IcosahedronGeometry(0.091,0);
    for (const sp of this.smokePuffs) {
      sp.plume = Array.from({length:4},()=>{
        const m = new THREE.Mesh(wisp, new THREE.MeshBasicMaterial({
          color: sp.dark ? 0x7d7480 : 0xfff6e3,
          transparent:true, depthWrite:false, opacity:0,
        }));
        this.fxGroup.add(m);
        return m;
      });
    }
    const wakeGeo = new THREE.PlaneGeometry(0.18, 0.18);
    wakeGeo.rotateX(-Math.PI / 2);
    const wakeMat = new THREE.MeshBasicMaterial({
      color: 0xe6f7f4,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(wakeGeo, wakeMat.clone());
      m.visible = false;
      this.fxGroup.add(m);
      this.wakePuffs.push({ mesh: m, life: 0, maxLife: 1.4, vx: 0, vz: 0 });
    }
  }

  centerCamera() {
    if (!this.world) return;
    const hub = this.world.hubs?.[0];
    if (hub) {
      this.camTarget.set(hub.x + 0.5, 0.56, hub.y + 0.5);
    } else {
      this.camTarget.set(this.world.mw / 2, 0.36, this.world.mh / 2);
    }
  }

  // -------------------------------------------------------------------------
  // Sync & Render 2D Outlined Pixel Billboards (Humans, Dragonkin & 2 Dragons!)
  // -------------------------------------------------------------------------
  _getThreeTexture(url, imgReadyCache, loadImage) {
    if (!url) return null;
    if (this.spriteTextures.has(url)) return this.spriteTextures.get(url);
    const img = imgReadyCache.get(url);
    if (!img) {
      loadImage(url);
      return null;
    }
    const tex = new THREE.Texture(img);
    tex.flipY = false; // Consistent top-down UV for BOTH ImageBitmap and HTMLImageElement!
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    this.spriteTextures.set(url, tex);
    return tex;
  }

  _syncEntities(dtSec, catalogAssets, imgReadyCache, loadImage, getEntitySheetUrl, showHumans, showDragons, followId) {
    if (!this.world) return;
    const is3dMode = this.entityRenderMode === "3d";
    this.entity3dGroup.visible = is3dMode;
    this.entityGroup.visible = !is3dMode;

    this.crowd.select(this, showHumans, showDragons, followId);
    if (is3dMode) {
      let followTargetPos = null;
      let followIsBig = false;
      const activeIds = new Set();

      for (const e of this.crowd.special) {
        const isHuman = e.kind === "chr001" || e.kind === "chr002";
        const isDragon = e.kind === "crt003" || e.kind === "crt004";
        if (isHuman && !showHumans) continue;
        if (isDragon && !showDragons) continue;

        activeIds.add(e.id);
        let vis3d = this.entity3dVisuals.get(e.id);
        if (!vis3d) {
          vis3d = createEntity3DVisual(e, this.entity3dMat);
          this.entity3dGroup.add(vis3d.root);
          this.entity3dVisuals.set(e.id, vis3d);
        }
        vis3d.root.visible = true;
        const wx = e.x / 16.0;
        const wz = e.y / 16.0;
        const groundY = Math.max(0.03, this.sampleHeight(wx, wz));
        vis3d.update(e, dtSec, groundY, this.elapsedSec);

        if (followId === e.id) {
          followTargetPos = new THREE.Vector3(wx, groundY, wz);
          followIsBig = isDragon;
        }
      }

      for (const [eid, vis3d] of this.entity3dVisuals.entries()) {
        if (activeIds.has(eid)) continue;
        vis3d.root.visible = false;
        if (this.entity3dVisuals.size > 64) {
          this.entity3dGroup.remove(vis3d.root);
          vis3d.root.traverse(obj => {
            obj.geometry?.dispose();
            if (obj.material && obj.material !== this.entity3dMat) obj.material.dispose();
          });
          this.entity3dVisuals.delete(eid);
        }
      }

      if (followTargetPos) {
        this.followRing.visible = true;
        this.followRing.position.set(followTargetPos.x, followTargetPos.y + 0.04, followTargetPos.z);
        this.followRing.scale.setScalar(followIsBig ? 2.1 : 1.0);
      } else {
        this.followRing.visible = false;
      }
      return;
    }

    if (!catalogAssets) return;
    const assetByKey = new Map();
    for (const a of catalogAssets) assetByKey.set(a.key || `${a.code}_${a.version}`, a);

    // Camera right & screen-down basis vectors in XZ plane for true camera-relative 8-direction heading!
    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    const camRight = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();
    const camScreenDown = new THREE.Vector3(-camForward.x, 0, -camForward.z).normalize();

    const activeIds = new Set();
    let followTargetPos = null;

    for (const e of this.crowd.special) {
      const isHuman = e.kind === "chr001" || e.kind === "chr002";
      const isDragon = e.kind === "crt003" || e.kind === "crt004";
      if (isHuman && !showHumans) continue;
      if (isDragon && !showDragons) continue;

      const a = assetByKey.get(e.assetKey);
      if (!a || !a.layout) continue;
      const url = getEntitySheetUrl(a, e.variantKey, false);
      const tex = this._getThreeTexture(url, imgReadyCache, loadImage);
      if (!tex) continue;

      activeIds.add(e.id);
      let vis = this.entityVisuals.get(e.id);
      if (!vis) {
        const isBig = isDragon;
        const sizeWorld = e.kind === "chr001" ? 0.68 : (e.kind === "chr002" ? 1.06 : (e.kind === "crt003" ? 2.55 : 3.15));
        const quadGeo = new THREE.PlaneGeometry(sizeWorld, sizeWorld);
        const mat = createBillboardSpriteMaterial(tex);
        const mesh = new THREE.Mesh(quadGeo, mat);
        mesh.renderOrder = isBig ? 4 : 2;
        this.entityGroup.add(mesh);

        // Ground shadow disc synced to sun offset & Dragon flight altitude
        const shRad = e.kind === "chr001" ? 0.24 : (e.kind === "chr002" ? 0.34 : (e.kind === "crt003" ? 0.78 : 0.98));
        const shGeo = new THREE.CircleGeometry(shRad, 14);
        shGeo.rotateX(-Math.PI / 2);
        const shMat = new THREE.MeshBasicMaterial({
          color: 0x0b1218,
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
        });
        const shMesh = new THREE.Mesh(shGeo, shMat);
        shMesh.renderOrder = 1;
        this.entityGroup.add(shMesh);

        vis = { mesh, mat, shMesh, sizeWorld, asset: a, entity: e };
        this.entityVisuals.set(e.id, vis);
      }

      // Compute camera-relative 8-dir row
      let dirKey = e.dir || "down";
      const spd = Math.hypot(e.vx || 0, e.vy || 0);
      if (spd > 0.05) {
        const sdx = (e.vx * camRight.x + e.vy * camRight.z);
        const sdy = (e.vx * camScreenDown.x + e.vy * camScreenDown.z);
        const idx = ((Math.round(Math.atan2(sdy, sdx) / (Math.PI / 4)) % 8) + 8) % 8;
        dirKey = DIR8_ORDER[idx];
      }

      const act = a.layout.actions.find((x) => x.name === e.action) || a.layout.actions[0];
      const dur = Math.max(45, act.durations?.[0] || 110);
      const fIdx = Math.floor(e.animAcc / dur) % act.frameCount;
      const row = act.dirRows?.[dirKey] ?? act.dirRows?.[e.dir] ?? act.rowBase ?? 0;

      const cw = a.layout.cellW, ch = a.layout.cellH;
      const iw = tex.image.width, ih = tex.image.height;
      const u0 = (fIdx * cw) / iw;
      const uw = cw / iw;
      // tex.flipY = false -> v=0 is TOP of PNG, row 0 starts at v0=0!
      const v0 = (row * ch) / ih;
      const vh = ch / ih;

      vis.mat.uniforms.uFrameRect.value.set(u0, v0, uw, vh);
      vis.mat.uniforms.uTexel.value.set(1 / iw, 1 / ih);
      vis.mat.uniforms.uLightTint.value.copy(this.spriteLightTint);

      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const groundY = Math.max(0.03, this.sampleHeight(wx, wz));
      const liftY = (e.altitude || 0) * 0.12 + (e.airborne ? 0.65 : 0.0);
      const anchorFrac = (a.anchorY || ch * 0.85) / ch;

      // Upright billboard facing camera
      vis.mesh.position.set(wx, groundY + liftY + vis.sizeWorld * (anchorFrac - 0.5), wz);
      vis.mesh.quaternion.copy(this.camera.quaternion);
      vis.mesh.visible = true;

      // Ground shadow shifts slightly with sun direction & fades subtly when high in air
      const shOffX = 0.14 + liftY * 0.35;
      const shOffZ = 0.12 + liftY * 0.22;
      vis.shMesh.position.set(wx + shOffX, groundY + 0.025, wz + shOffZ);
      const shScale = clamp(1.0 - liftY * 0.08, 0.55, 1.05);
      vis.shMesh.scale.setScalar(shScale);
      vis.shMesh.material.opacity = clamp(0.36 - liftY * 0.04, 0.16, 0.36);
      vis.shMesh.visible = true;

      if (followId === e.id) {
        followTargetPos = new THREE.Vector3(wx, groundY, wz);
      }
    }

    // Hide visuals for toggled-off categories
    for (const [eid, vis] of this.entityVisuals.entries()) {
      if (!activeIds.has(eid)) {
        vis.mesh.visible = false;
        vis.shMesh.visible = false;
        if (this.entityVisuals.size > 144) {
          for (const mesh of [vis.mesh, vis.shMesh]) {
            this.entityGroup.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
          }
          this.entityVisuals.delete(eid);
        }
      }
    }

    if (followTargetPos) {
      this.followRing.visible = true;
      this.followRing.position.set(followTargetPos.x, followTargetPos.y + 0.04, followTargetPos.z);
    } else {
      this.followRing.visible = false;
    }
  }

  // -------------------------------------------------------------------------
  // Resize & Per-Frame Update + Pixel-Snapped Render
  // -------------------------------------------------------------------------
  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(240, Math.round(rect.width || 960));
    const cssH = Math.max(200, Math.round(rect.height || 560));
    if (this.canvas.width !== cssW || this.canvas.height !== cssH) {
      this.renderer.setSize(cssW, cssH, false);
    }
    const scale = this.autoDetail ? (this.camZoom >= 1.8 ? 1 : 2) : this.pixelScale;
    const newRtW = Math.max(160, Math.floor(cssW / scale));
    const newRtH = Math.max(120, Math.floor(cssH / scale));
    if (newRtW !== this.rtW || newRtH !== this.rtH) {
      this.rtW = newRtW;
      this.rtH = newRtH;
      this.rt.setSize(this.rtW, this.rtH);
    }
  }

  _updateCamera(followEntity, dtSec) {
    if (followEntity) {
      const fx = followEntity.x / 16.0;
      const fz = followEntity.y / 16.0;
      const height = this.entityRenderMode === "3d" ? (followEntity.altitude || 0) * 0.15 : 0;
      const fy = Math.max(0.20, this.sampleHeight(fx, fz)) + height;
      const lerpK = Math.min(1, dtSec * 6.0);
      this.camTarget.x += (fx - this.camTarget.x) * lerpK;
      this.camTarget.z += (fz - this.camTarget.z) * lerpK;
      this.camTarget.y += (fy - this.camTarget.y) * lerpK;
    }
    if (this.world) {
      this.camTarget.x = clamp(this.camTarget.x, 1, this.world.mw - 1);
      this.camTarget.z = clamp(this.camTarget.z, 1, this.world.mh - 1);
    }

    const aspect = this.rtW / Math.max(1, this.rtH);
    const baseHalfH = 8.6; // Shows ~17 world units vertically at 1x zoom (crisp diorama framing!)
    this.camera.left = -baseHalfH * aspect;
    this.camera.right = baseHalfH * aspect;
    this.camera.top = baseHalfH;
    this.camera.bottom = -baseHalfH;
    this.camera.zoom = this.camZoom;
    this.camera.updateProjectionMatrix();

    // Place orthographic camera on sphere around camTarget
    const dist = 34;
    const horiz = Math.cos(this.camPitch) * dist;
    const camX = this.camTarget.x + Math.sin(this.camYaw) * horiz;
    const camY = this.camTarget.y + Math.sin(this.camPitch) * dist;
    const camZ = this.camTarget.z + Math.cos(this.camYaw) * horiz;
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(this.camTarget);
    this.camera.updateMatrixWorld();

    // CRITICAL: Texel Snapping — lock camera view-plane to exact multiples of 1 virtual pixel!
    // Eliminates pixel shimmer/crawl completely when panning or rotating!
    const worldPerPxX = (this.camera.right - this.camera.left) / (this.camera.zoom * this.rtW);
    const worldPerPxY = (this.camera.top - this.camera.bottom) / (this.camera.zoom * this.rtH);
    const viewRight = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const viewUp = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    const projX = this.camTarget.dot(viewRight);
    const projY = this.camTarget.dot(viewUp);
    const snapDx = Math.round(projX / worldPerPxX) * worldPerPxX - projX;
    const snapDy = Math.round(projY / worldPerPxY) * worldPerPxY - projY;
    this.camera.position.addScaledVector(viewRight, snapDx).addScaledVector(viewUp, snapDy);
    this.camera.updateMatrixWorld();
  }

  _updateAnimations(dtSec) {
    this.elapsedSec += dtSec;
    this.sceneTime.value = this.elapsedSec;
    if (this.dayCycleAuto) {
      // Exact VuLivingWorld Law L11: 4 real minutes (240 seconds) = 1 full game day!
      this.timeOfDay = (this.timeOfDay + dtSec / 240.0) % 1.0;
    }
    this.updateSunAndAtmosphere();

    // Rotate 3D windmill sails
    for (const sails of this.windmills) {
      sails.rotation.z -= dtSec * 1.15;
    }

    // Animate chimney smoke puffs rising gently
    for (const sp of this.smokePuffs) {
      sp.t = (sp.t + dtSec * 0.38) % 1.0;
      sp.plume.forEach((m,i)=>{
        const t=(sp.t+i/4)%1;
        const drift=t*t*0.472;
        m.position.set(sp.x+drift+0.038*Math.sin(8*t),sp.y+t*0.942,sp.z-drift*0.47);
        m.rotation.y=2.5*t+i;
        m.scale.set(0.54+t,0.78+t*0.81,0.56+t);
        m.material.opacity=0.42*(1-t)*Math.min(t*14,1);
      });
    }

    // Sail wooden ships along open ocean & emit white pixel V-wake trails!
    let nextWakeIdx = 0;
    for (const sh of this.ships) {
      const ang = this.elapsedSec * sh.speed + sh.phase;
      const nx = sh.cx + Math.cos(ang) * sh.rx;
      const nz = sh.cz + Math.sin(ang) * sh.rz;
      const vx = -Math.sin(ang) * sh.rx * sh.speed;
      const vz = Math.cos(ang) * sh.rz * sh.speed;
      const yaw = Math.atan2(vx, vz);
      const bob = Math.sin(this.elapsedSec * 2.6 + sh.phase) * 0.03;
      sh.mesh.position.set(nx, 0.02 + bob, nz);
      sh.mesh.rotation.set(Math.sin(this.elapsedSec * 2.1 + sh.phase) * 0.04, yaw, Math.cos(this.elapsedSec * 1.8 + sh.phase) * 0.04);

      sh.wakeAcc += dtSec;
      if (sh.wakeAcc >= 0.26) {
        sh.wakeAcc = 0;
        for (const side of [-1, 1]) {
          // Find free wake slot
          while (nextWakeIdx < this.wakePuffs.length && this.wakePuffs[nextWakeIdx].life > 0) nextWakeIdx++;
          const wp = this.wakePuffs[nextWakeIdx % this.wakePuffs.length];
          nextWakeIdx = (nextWakeIdx + 1) % this.wakePuffs.length;
          const backX = -Math.sin(yaw), backZ = -Math.cos(yaw);
          const sideX = Math.cos(yaw) * side, sideZ = -Math.sin(yaw) * side;
          wp.mesh.position.set(nx + backX * 0.58 + sideX * 0.22, 0.022, nz + backZ * 0.58 + sideZ * 0.22);
          wp.vx = sideX * 0.26;
          wp.vz = sideZ * 0.26;
          wp.life = wp.maxLife;
          wp.mesh.visible = true;
        }
      }
    }

    for (const wp of this.wakePuffs) {
      if (wp.life <= 0) continue;
      wp.life -= dtSec;
      if (wp.life <= 0) {
        wp.mesh.visible = false;
      } else {
        const f = wp.life / wp.maxLife;
        wp.mesh.position.x += wp.vx * dtSec;
        wp.mesh.position.z += wp.vz * dtSec;
        wp.mesh.scale.setScalar(0.65 + (1.0 - f) * 0.85);
        wp.mesh.material.opacity = f * 0.68;
      }
    }
  }

  panByScreenDelta(dxCss, dyCss) {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const frustumW = (this.camera.right - this.camera.left) / this.camera.zoom;
    const frustumH = (this.camera.top - this.camera.bottom) / this.camera.zoom;

    const camForward = new THREE.Vector3();
    this.camera.getWorldDirection(camForward);
    const rightXZ = new THREE.Vector3().crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();
    const forwardXZ = new THREE.Vector3(camForward.x, 0, camForward.z).normalize();

    const moveRight = -(dxCss / w) * frustumW;
    const moveFwd = (dyCss / h) * frustumH / Math.max(0.35, Math.sin(this.camPitch));
    this.camTarget.addScaledVector(rightXZ, moveRight).addScaledVector(forwardXZ, moveFwd);
  }

  pickEntityAtScreen(clientX, clientY) {
    if (!this.world) return null;
    const rect = this.canvas.getBoundingClientRect();
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    if (this.entityRenderMode === "3d") {
      // Tọa độ thân và cánh khi bay khác xa điểm neo dưới đất.
      const ray = new THREE.Raycaster();
      ray.setFromCamera({ x: ndcX, y: ndcY }, this.camera);
      let nearest = Infinity, selected = null;
      for (const e of this.crowd.special) {
        const root = this.entity3dVisuals.get(e.id)?.root;
        if (!root?.visible) continue;
        const hit = ray.intersectObject(root, true).find(h => h.object.visible && h.object.castShadow);
        if (hit && hit.distance < nearest) {
          nearest = hit.distance;
          selected = e;
        }
      }
      if (this.crowd.mesh.visible) {
        const hit = ray.intersectObject(this.crowd.mesh, false)[0];
        if (hit && hit.distance < nearest) selected = this.crowd.visible[hit.instanceId];
      }
      if (selected) return selected;
    }
    const p = new THREE.Vector3();
    let best = null;
    let bestD = 0.085; // NDC hit radius
    for (const e of this.crowd.special) {
      const wx = e.x / 16.0;
      const wz = e.y / 16.0;
      const gy = Math.max(0.03, this.sampleHeight(wx, wz));
      if (this.entityRenderMode === "3d") {
        const root = this.entity3dVisuals.get(e.id)?.root;
        if (!root?.visible) continue;
        if (e.kind === "crt003") p.copy(this.entity3dVisuals.get(e.id).head.position);
        else {
          p.copy(root.position);
          p.y += e.kind === "crt004" ? 0.8 : 0.45;
        }
      } else {
        const lift = e.kind === "crt003" ? 2.2 : ((e.altitude || 0) * 0.12 + 0.45);
        p.set(wx, gy + lift, wz);
      }
      p.project(this.camera);
      const d = Math.hypot(p.x - ndcX, p.y - ndcY);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  renderFrame({
    dtSec,
    playing,
    speed,
    catalogAssets,
    imgReadyCache,
    loadImage,
    getEntitySheetUrl,
    showHumans,
    showDragons,
    showGrid,
    followId,
  }) {
    this.resize();
    if (!this.world) return;

    if (this.gridOverlay) {
      this.gridOverlay.visible = Boolean(showGrid);
    }

    if (playing) {
      this._updateAnimations(dtSec * speed);
    } else {
      this.updateSunAndAtmosphere();
    }

    const followEnt = followId ? this.world.entities.find((e) => e.id === followId) : null;
    this._updateCamera(followEnt, dtSec);
    this._syncEntities(playing ? dtSec * speed : 0, catalogAssets, imgReadyCache, loadImage, getEntitySheetUrl, showHumans, showDragons, followId);

    // Pass 1: Render 3D world + real-time sun shadows + outlined 2D billboards into low-res pixel buffer
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Blit Nearest-Neighbor to display canvas + subtle warm diorama vignette + sRGB output
    this.renderer.setRenderTarget(null);
    this.postMat.uniforms.uPixelWorld.value = (this.camera.top-this.camera.bottom)/(this.rtH*this.camera.zoom);
    this.renderer.render(this.postScene, this.postCamera);
  }
}
