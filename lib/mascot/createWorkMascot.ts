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
  renderer.render(scene, camera);
  host.append(renderer.domElement);
  window.workMascotReady = true;
  return () => {
    assets.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
