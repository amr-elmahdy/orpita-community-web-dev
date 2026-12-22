import * as THREE from 'three';
import silhouette from './silhouette.json';

interface Outline {
  outer: [number, number][];
  holes: [number, number][][];
}

export interface MascotAssets {
  face: THREE.MeshStandardMaterial;
  geometry: THREE.ExtrudeGeometry;
  outlineCount: number;
  dispose(): void;
}

/** Voxel silhouette extruded with a matte purple material and a small studio environment. */
export function createMascotAssets(renderer: THREE.WebGLRenderer, scene: THREE.Scene): MascotAssets {
  const grain = document.createElement('canvas');
  grain.width = grain.height = 128;
  const ctx = grain.getContext('2d')!;
  const im = ctx.createImageData(128, 128);
  let seed = 17;
  for (let i = 0; i < im.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 180 + (seed % 65);
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
    im.data[i + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(grain);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);

  const envCanvas = document.createElement('canvas');
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ec = envCanvas.getContext('2d')!;
  ec.fillStyle = '#171022';
  ec.fillRect(0, 0, 512, 256);
  const eg = ec.createLinearGradient(0, 0, 0, 256);
  eg.addColorStop(0, '#c9b9e3');
  eg.addColorStop(0.34, '#655477');
  eg.addColorStop(0.55, '#171022');
  eg.addColorStop(1, '#392454');
  ec.fillStyle = eg;
  ec.fillRect(0, 0, 512, 256);
  ec.fillStyle = '#e3dcf0';
  ec.fillRect(85, 20, 32, 110);
  ec.fillStyle = '#a17ae6';
  ec.fillRect(350, 45, 50, 100);
  const envTex = new THREE.CanvasTexture(envCanvas);
  envTex.mapping = THREE.EquirectangularReflectionMapping;
  const pm = new THREE.PMREMGenerator(renderer);
  const envTarget = pm.fromEquirectangular(envTex);
  scene.environment = envTarget.texture;
  envTex.dispose();
  pm.dispose();

  const face = new THREE.MeshStandardMaterial({
    color: 0x5a529e,
    metalness: 0,
    roughness: 0.82,
    roughnessMap: tex,
    bumpMap: tex,
    bumpScale: 0.006,
    envMapIntensity: 0.4,
    emissive: 0x241a4d,
    emissiveIntensity: 0.22,
  });

  const outlines = silhouette as Outline[];
  const shapes = outlines.map((p) => {
    const shape = new THREE.Shape(p.outer.map((v) => new THREE.Vector2(v[0], v[1])));
    p.holes.forEach((h) => shape.holes.push(new THREE.Path(h.map((v) => new THREE.Vector2(v[0], v[1])))));
    return shape;
  });
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 1.25,
    steps: 1,
    bevelEnabled: true,
    bevelSegments: 5,
    bevelSize: 0.055,
    bevelThickness: 0.06,
    curveSegments: 5,
  });
  geometry.translate(0, 0, -0.625);

  return {
    face,
    geometry,
    outlineCount: outlines.length,
    dispose() {
      geometry.dispose();
      face.dispose();
      tex.dispose();
      envTarget.dispose();
    },
  };
}

export function createMascotRenderer(size?: { w: number; h: number }): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  // updateStyle=false: the host's CSS owns the canvas display size, so
  // it can scale with the card instead of being pinned inline.
  if (size) renderer.setSize(size.w, size.h, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}
