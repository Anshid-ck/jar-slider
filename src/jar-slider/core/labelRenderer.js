// labelRenderer.js
import { pickPixelRatio } from './math.js';
import { SCALE_CENTER } from './constants.js';

export function createLabelRenderer(THREE, { getItems, aspect, config }) {
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: 'low-power',
  });
  renderer.setClearColor(0x000000, 0); // Keep pixels outside the label fully transparent.
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const loader = new THREE.TextureLoader();

  const loadTexture = (url, onLoad, onError) => {
    const tex = loader.load(url, onLoad, undefined, onError);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-aspect / 2, aspect / 2, 0.5, -0.5, 0.01, 10);
  camera.position.z = 5;

  const ambient = new THREE.AmbientLight(0xffffff, config.LIGHT_AMB);
  scene.add(ambient);

  const spot = new THREE.SpotLight(0xffffff, config.LIGHT_INT * 5);
  spot.distance = 6;
  spot.angle = Math.PI / 4;
  spot.penumbra = 0.7;
  spot.decay = 1.2;
  spot.position.set(config.LIGHT_X, 0.5, 0.6);
  scene.add(spot, spot.target);
  spot.target.position.x = 0;
  spot.target.updateMatrixWorld();

  const mesh = new THREE.Mesh();
  scene.add(mesh);

  const height = config.CYL_BOT - config.CYL_TOP;
  const radius = (config.CYL_WIDTH * aspect) / 2;
  const profile = [];
  const segments = 16;
  for (let i = 0; i <= segments; i += 1) {
    profile.push(new THREE.Vector2(radius, (i / segments - 0.5) * height));
  }
  mesh.geometry = new THREE.LatheGeometry(profile, 128);
  mesh.position.y = 0.5 - (config.CYL_TOP + config.CYL_BOT) / 2;
  mesh.rotation.x = (config.CYL_CURV * Math.PI) / 180;

  let canvasW = 0; 
  let canvasH = 0; 

  return {
    /** Per-jar material: standard material + label-wrap fragment patch. */
    createMaterial(url, onLoad, onError) {
      const uGap = { value: config.GAP_LABEL };
      const uOffset = { value: config.FRONT_ROT / 360 };
      const map = loadTexture(url, onLoad, onError);
      const material = new THREE.MeshStandardMaterial({
        map,
        side: THREE.FrontSide,
        roughness: 0.72,
        metalness: 0,
        transparent: true, // Preserve the PNG alpha channel.
        alphaTest: 0.01, // Discard fully transparent pixels and avoid faint edge halos.
        depthWrite: false, // Transparent label pixels should not hide later draws.
      });
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uGap = uGap;
        shader.uniforms.uOffset = uOffset;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <common>',
          `#include <common>
uniform float uGap;
uniform float uOffset;`,
        );
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
            #ifdef USE_MAP
              float _u = fract(vMapUv.x + uOffset);
              if (_u >= 1.0 - uGap) discard;
              float _r = _u / max(1.0 - uGap, 0.001);
              vec4 sampledDiffuseColor = texture2D(map, vec2(_r, vMapUv.y));
              diffuseColor *= sampledDiffuseColor;
            #endif
            `,
        );
      };
      return {
        material,
        setOffset: (v) => {
          uOffset.value = v;
        },
        dispose: () => {
          material.dispose();
          map.dispose();
        },
      };
    },

    render(jar, offset) {
      jar.setOffset(offset);
      mesh.material = jar.material;
      renderer.render(scene, camera);
    },

    blit(ctx) {
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.drawImage(renderer.domElement, 0, 0);
    },

    resize() {
      const items = getItems();
      const first = items[0]?.canvas;
      const w = first?.offsetWidth ?? 0;
      const h = first?.offsetHeight ?? 0;
      if (!w || !h) return;
      renderer.setPixelRatio(pickPixelRatio(w, h, SCALE_CENTER, items.length));
      renderer.setSize(w * SCALE_CENTER, h * SCALE_CENTER, false);
      canvasW = renderer.domElement.width;
      canvasH = renderer.domElement.height;
      items.forEach((item) => {
        item.canvas.width = canvasW;
        item.canvas.height = canvasH;
        item.needsRender = true;
      });
    },

    dispose() {
      mesh.geometry?.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
    },
  };
}
