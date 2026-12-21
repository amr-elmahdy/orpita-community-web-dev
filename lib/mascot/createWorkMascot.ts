import * as THREE from 'three';
import { createMascotAssets, createMascotRenderer } from './material';

/** One static voxel mascot for the "How we work" heading. Returns a disposer. */
export function createWorkMascot(host: HTMLElement): () => void {
  const scene = new THREE.Scene();
  // Frustum matches the host's 5/4 box so the mascot is not stretched
  // when the canvas fills it; the wider horizontal span also leaves
  // room for the idle turn without clipping at the edges.
  const camera = new THREE.OrthographicCamera(-6.5, 6.5, 5.2, -5.2, 0.1, 1000);
  camera.position.z = 100;
  const renderer = createMascotRenderer({ w: 380, h: 304 });
  const assets = createMascotAssets(renderer, scene);
  const mascot = new THREE.Mesh(assets.geometry, assets.face);
  mascot.rotation.set(0.18, -0.34, 0.13);
  scene.add(mascot);
  scene.add(new THREE.AmbientLight(0xc9b8e0, 1.65));
  const light = new THREE.DirectionalLight(0xe4d7ff, 2);
  light.position.set(0, 0, 1000);
  scene.add(light);
  host.append(renderer.domElement);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  const start = performance.now();
  const tick = (now: number) => {
    const t = (now - start) / 1000;
    mascot.rotation.y = -0.34 + Math.sin(t * 0.9) * 0.42;
    mascot.rotation.z = 0.13 + Math.sin(t * 1.2) * 0.09;
    mascot.position.y = Math.sin(t * 1.4) * 0.6;
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };
  if (reduced) renderer.render(scene, camera);
  else frame = requestAnimationFrame(tick);
  window.workMascotReady = true;
  return () => {
    cancelAnimationFrame(frame);
    assets.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
