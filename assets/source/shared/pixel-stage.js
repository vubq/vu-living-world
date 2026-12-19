import * as THREE from "../vendor/three.module.js";
function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}


// Sa bàn, mẫu lớn và thẻ thu nhỏ cùng qua hai lượt vẽ. Chỉ thư viện giữ nền trong suốt.
export class PixelStage {
  initStage(transparent = false) {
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
          gl_FragColor=vec4(col,${transparent ? "texture2D(tDiffuse,uv).a" : "1.0"});
          #include <colorspace_fragment>
          ${transparent ? "gl_FragColor.rgb *= gl_FragColor.a;" : ""}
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

  drawStage() {
    // Pass 1: Render 3D world + real-time sun shadows + outlined 2D billboards into low-res pixel buffer
    this.renderer.setRenderTarget(this.rt);
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Blit Nearest-Neighbor to display canvas + subtle warm diorama vignette + sRGB output
    this.renderer.setRenderTarget(null);
    this.postMat.uniforms.uPixelWorld.value = (this.camera.top-this.camera.bottom)/(this.rtH*this.camera.zoom);
    this.renderer.render(this.postScene, this.postCamera);
  }
}
