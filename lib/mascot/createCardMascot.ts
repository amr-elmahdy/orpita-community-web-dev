import * as THREE from 'three';
import { onHeroMotion, prefersReducedMotion } from '../motion';
import { isLowTier } from '../device-tier';
import { createMascotAssets, createMascotRenderer } from './material';

/** Radians per second: 0.35s a turn, a third of a second, which is about 18 degrees a frame at
    60Hz. That is fast enough to read as a tornado only because the ghosts below fill the gaps. */
const SPIN = 17.953;

/**
 * The mascot in the Find your place card: the same voxel character, materials and lights as the
 * hero, one instance, spinning on the spot. Same small renderer the work heading uses.
 * Returns a disposer. The average frame cost of the render call lands on window.cardMascotCost.
 */
export function createCardMascot(host: HTMLElement): () => void {
  /* The hero's pause control owns site motion: it sets this class on <html> and fires the event
     handled below. The card mounts lazily, usually after the toggle has been read, so it starts
     from the class and follows the event after that. */
  let paused = prefersReducedMotion() || document.documentElement.classList.contains("hero-motion-paused");
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-8, 8, 8, -8, 0.1, 1000);
  camera.position.z = 100;
  const renderer = createMascotRenderer();
  const assets = createMascotAssets(renderer, scene);
  const mascot = new THREE.Mesh(assets.geometry, assets.face);
  mascot.rotation.set(0.14, 0, 0.06);
  scene.add(mascot);

  /* The trail. Two more draws of the same geometry, each a slice of a turn behind and fainter, so
     the eye reads the turn between frames instead of the steps. Same model, same buffer: the
     only new things are two material clones, and it stays one canvas and one scene. */
  const ghosts = (isLowTier()
    ? []
    : [
        { lag: 0.55, opacity: 0.34 },
        { lag: 1.15, opacity: 0.17 },
      ]
  ).map(({ lag, opacity }) => {
    const face = assets.face.clone();
    face.transparent = true;
    face.opacity = opacity;
    face.depthWrite = false;
    const mesh = new THREE.Mesh(assets.geometry, face);
    mesh.rotation.set(0.14, -lag, 0.06);
    /* A still frame should show the character, not a smear, so the trail only exists in motion. */
    mesh.visible = !paused;
    scene.add(mesh);
    return { mesh, lag, face };
  });

  scene.add(new THREE.AmbientLight(0xc9b8e0, 1.65));
  const key = new THREE.DirectionalLight(0xe4d7ff, 2);
  key.position.set(0, 0, 1000);
  scene.add(key);
  host.append(renderer.domElement);

  let disposed = false;
  let raf = 0;
  let visible = true;
  let t = 0;
  let last = 0;
  let frames = 0;
  let cost = 0;

  function resize() {
    const w = host.clientWidth || 100;
    const h = host.clientHeight || 100;
    renderer.setSize(w, h, false);
    /* Half the visible world height. The character is about 9.1 units tall and 11.2 wide at its
       widest turn, so 6 frames it at roughly 97px tall inside the 128px box without clipping. */
    const half = 6;
    const aspect = w / h;
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    camera.updateProjectionMatrix();
    /* A resize clears the drawing buffer, and a paused scene draws nothing on its own, so it
       would come back as an empty box. Repaint the one frame it is holding. */
    if (paused) renderer.render(scene, camera);
  }

  function draw(now: number) {
    raf = 0;
    if (disposed || paused || !visible || document.hidden) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    t += dt;
    mascot.rotation.y = t * SPIN;
    for (const ghost of ghosts) ghost.mesh.rotation.y = mascot.rotation.y - ghost.lag;
    const started = performance.now();
    renderer.render(scene, camera);
    cost += performance.now() - started;
    frames += 1;
    if (frames === 120) window.cardMascotCost = cost / frames;
    window.cardMascotReady = true;
  }

  const schedule = () => {
    if (!disposed && !paused && !raf && visible && !document.hidden) raf = requestAnimationFrame(draw);
  };

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    if (visible) last = performance.now();
    schedule();
  });
  observer.observe(host);

  /* One control for the whole site: the same event the wave and the hero mascot answer to. The
     lines still advance while it is paused, because only the spin stops. */
  const setPaused = (value: boolean) => {
    if (disposed || paused === value) return;
    paused = value;
    for (const ghost of ghosts) ghost.mesh.visible = !paused;
    cancelAnimationFrame(raf);
    raf = 0;
    if (paused) {
      renderer.render(scene, camera);
    } else {
      last = performance.now();
      schedule();
    }
  };
  const offMotion = onHeroMotion((running) => setPaused(!running || prefersReducedMotion()));

  const onVisibility = () => {
    last = performance.now();
    schedule();
  };
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", resize);

  resize();
  /* One frame whatever the motion setting, so the card never shows an empty box. */
  mascot.rotation.y = 0;
  renderer.render(scene, camera);
  window.cardMascotReady = true;
  schedule();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    offMotion();
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", resize);
    for (const ghost of ghosts) ghost.face.dispose();
    assets.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
