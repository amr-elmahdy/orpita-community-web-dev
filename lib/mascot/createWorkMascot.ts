import * as THREE from 'three';
import { createMascotAssets, createMascotRenderer } from './material';

/** One static voxel mascot for the "How we work" heading. Returns a disposer. */
export function createWorkMascot(host: HTMLElement): () => void {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.1, 1000);
  camera.position.z = 100;
  const renderer = createMascotRenderer({ w: 115, h: 115 });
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
    mascot.rotation.y = -0.34 + Math.sin(t * 0.7) * 0.22;
    mascot.rotation.z = 0.13 + Math.sin(t * 0.9) * 0.05;
    mascot.position.y = Math.sin(t * 1.1) * 0.35;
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
