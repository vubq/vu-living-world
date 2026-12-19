import * as THREE from "../vendor/three.module.js";

export function makeSceneryMaterial(windTime = null) {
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
        #ifdef USE_INSTANCING
          float phase = dot(instanceMatrix[3].xz, vec2(0.8, 0.55));
        #else
          float phase = 0.0;
        #endif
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
