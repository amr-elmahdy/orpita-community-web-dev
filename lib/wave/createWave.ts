import * as THREE from 'three';
import { onHeroMotion, prefersReducedMotion } from '../motion';
import { createWaveConfig } from './config';
import { isLowTier } from '../device-tier';
import { fragmentShader, vertexShader } from './shaders';

export interface WaveHandle {
  destroy(): void;
}

function createDotTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0.0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.2, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.5)');
  grad.addColorStop(0.8, 'rgba(255,255,255,0.1)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Dotted wave field. Returns a handle whose destroy() releases every resource and listener. */
export function createWave(container: HTMLElement, options: { onReady?: () => void } = {}): WaveHandle {
  const low = isLowTier();
  const CONFIG = createWaveConfig(window.innerWidth);
  /* The point grid is what the frame is actually spent on, and it is sized by the viewport, not by
     the layer's width. On the low tier the field is narrower, so there are fewer points to push. */
  if (low) CONFIG.width = Math.round(CONFIG.width * 0.68);
  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.Fog(0x0a0510, 12, 35);

  const camera = new THREE.PerspectiveCamera(
    CONFIG.camera.fov,
    container.clientWidth / container.clientHeight,
    CONFIG.camera.near,
    CONFIG.camera.far,
  );
  camera.position.set(...CONFIG.camera.position);
  camera.lookAt(...CONFIG.camera.lookAt);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  /* Dense phone screens pay for pixels they cannot resolve at this size, so the low tier draws
     one device pixel per layout pixel there. */
  renderer.setPixelRatio(low ? 1 : Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const dotTexture = createDotTexture(64);
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(CONFIG.width * CONFIG.depth * 3);
  const offsetX = (CONFIG.width - 1) * CONFIG.spacingX * 0.5;
  const startZ = -3;
  for (let i = 0; i < CONFIG.width; i++) {
    for (let j = 0; j < CONFIG.depth; j++) {
      const idx = (i * CONFIG.depth + j) * 3;
      positions[idx] = i * CONFIG.spacingX - offsetX;
      positions[idx + 1] = 0;
      positions[idx + 2] = startZ - j * CONFIG.spacingZ;
    }
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const w = CONFIG.wave;
  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uMaxHeight: { value: w.maxHeight },
      uPointBaseSize: { value: CONFIG.point.baseSize },
      uPointSizeVariation: { value: CONFIG.point.sizeVariation },
      uPointScaleFactor: { value: CONFIG.point.scaleFactor },
      uAmp1: { value: w.amp1 },
      uFreq1: { value: w.freq1 },
      uSpeed1: { value: w.speed1 },
      uAmp2: { value: w.amp2 },
      uFreq2: { value: w.freq2 },
      uSpeed2: { value: w.speed2 },
      uAmp3: { value: w.amp3 },
      uFreq3: { value: w.freq3 },
      uSpeed3: { value: w.speed3 },
      uColorLow: { value: CONFIG.colors.low },
      uColorMid1: { value: CONFIG.colors.mid1 },
      uColorMid2: { value: CONFIG.colors.mid2 },
      uColorMid3: { value: CONFIG.colors.mid3 },
      uColorHigh: { value: CONFIG.colors.high },
      uTexture: { value: dotTexture },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  scene.add(new THREE.Points(geometry, material));

  let destroyed = false;
  let firstFrameRendered = false;
  let raf = 0;
  let paused = prefersReducedMotion();
  let visible = true;
  let t = 0;
  let last = performance.now();

  const schedule = () => {
    if (!destroyed && !raf && !paused && visible && !document.hidden) raf = requestAnimationFrame(animate);
  };

  /* The wave drifts slowly, so on the low tier thirty frames a second reads the same as sixty. */
  const FRAME_GAP = low ? 1000 / 30 : 0;
  let lastDraw = 0;

  function animate() {
    raf = 0;
    if (destroyed) return;
    if (firstFrameRendered && (paused || !visible || document.hidden)) return;
    schedule();
    const now = performance.now();
    if (FRAME_GAP && now - lastDraw < FRAME_GAP - 1) return;
    lastDraw = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible) return;
    if (!paused) t += dt;
    const uTime = material.uniforms.uTime;
    if (uTime) uTime.value = t;
    renderer.render(scene, camera);
    if (!firstFrameRendered) {
      firstFrameRendered = true;
      window.waveReady = true;
      options.onReady?.();
      window.dispatchEvent(new Event('wave-ready'));
    }
  }

  const offMotion = onHeroMotion((running) => {
    paused = !running;
    schedule();
  });
  const onVisibility = () => {
    last = performance.now();
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      schedule();
    },
    { threshold: 0 },
  );
  observer.observe(container);

  /* The layer is 148% wide on desktop and 240% below it, so a third to nearly half of the canvas
     is off screen. Scissoring to the part that is on screen skips that fill and leaves every
     visible pixel exactly as it was. */
  function clipToVisible() {
    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (!w || !h) return;
    const left = Math.max(0, -rect.left);
    const right = Math.min(w, window.innerWidth - rect.left);
    const top = Math.max(0, -rect.top);
    const bottom = Math.min(h, window.innerHeight - rect.top);
    if (right <= left || bottom <= top) return;
    renderer.setScissorTest(true);
    renderer.setScissor(left, h - bottom, right - left, bottom - top);
  }

  const onResize = () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    clipToVisible();
    renderer.render(scene, camera);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('scroll', clipToVisible, { passive: true });

  clipToVisible();
  animate();

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      offMotion();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', clipToVisible);
      geometry.dispose();
      material.dispose();
      dotTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
