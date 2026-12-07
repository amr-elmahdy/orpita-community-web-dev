import * as THREE from 'three';
import { onHeroMotion, prefersReducedMotion } from '../motion';
import { createMascotAssets, createMascotRenderer } from './material';

interface Life {
  station: number;
  from: number;
  to: number;
  offset: number;
  start: number;
  duration: number;
  next: number;
  moving: boolean;
  glance: number;
  lookFrom: number;
  lookTo: number;
  lookStart: number;
  lookDuration: number;
  nextLook: number;
  lookingAway: boolean;
}

interface CharData {
  side: number;
  x: number;
  y: number;
  scale: number;
  life: Life;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const STATIONS = [-0.22, 0.13, 0.44];

/** Two voxel mascots floating in the hero side gutters. Desktop only. Returns a disposer. */
export function createHeroMascots(host: HTMLElement): () => void {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  camera.position.z = 300;
  const renderer = createMascotRenderer();
  host.append(renderer.domElement);
  const assets = createMascotAssets(renderer, scene);

  const chars = [1, -1].map((side, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(assets.geometry, assets.face));
    const data: CharData = {
      side,
      x: 0,
      y: 0,
      scale: 1,
      life: {
        station: 1,
        from: 0.13,
        to: 0.13,
        offset: 0.13,
        start: 0,
        duration: 1,
        next: 1.2 + i * 1.8,
        moving: false,
        glance: 0,
        lookFrom: 0,
        lookTo: 0,
        lookStart: 0,
        lookDuration: 1,
        nextLook: rand(3, 6) + i * 2,
        lookingAway: false,
      },
    };
    g.userData = data as unknown as Record<string, unknown>;
    scene.add(g);
    return g;
  });
  const dataOf = (g: THREE.Group) => g.userData as unknown as CharData;

  scene.add(new THREE.AmbientLight(0xc9b8e0, 1.65));
  const key = new THREE.DirectionalLight(0xe4d7ff, 2.0);
  key.position.set(0, 0, 1000);
  key.target.position.set(0, 0, 0);
  scene.add(key, key.target);

  let disposed = false;
  let raf = 0;
  let visible = true;
  let paused = prefersReducedMotion();
  let last = 0;
  let t = 0;

  const schedule = () => {
    if (!disposed && !raf && !paused && visible && !document.hidden) raf = requestAnimationFrame(draw);
  };

  function resize() {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.left = -w / 2;
    camera.right = w / 2;
    camera.top = h / 2;
    camera.bottom = -h / 2;
    camera.updateProjectionMatrix();
    const scale = w < 1100 ? 11.8 : Math.min(21, w * 0.0148);
    chars.forEach((g, i) => {
      g.scale.setScalar(scale);
      g.position.set((i ? 1 : -1) * (w / 2 - scale * 6.8), h * 0.08, 0);
      const d = dataOf(g);
      d.y = g.position.y;
      d.x = g.position.x;
      d.scale = scale;
    });
    renderer.render(scene, camera);
  }

  function behavior(d: CharData, time: number): Life {
    const a = d.life;
    if (time >= a.next) {
      let n: number;
      do {
        n = Math.floor(Math.random() * 3);
      } while (n === a.station);
      a.station = n;
      a.from = a.offset;
      a.to = STATIONS[n] ?? a.to;
      a.start = time;
      a.duration = rand(1.9, 2.6);
      a.next = time + a.duration + rand(6.5, 11.5);
    }
    let q = THREE.MathUtils.clamp((time - a.start) / a.duration, 0, 1);
    a.offset = THREE.MathUtils.lerp(a.from, a.to, ease(q));
    a.moving = q < 1;
    if (time >= a.nextLook) {
      a.lookFrom = a.glance;
      a.lookingAway = !a.lookingAway;
      a.lookTo = a.lookingAway ? (Math.random() < 0.5 ? -1 : 1) * rand(0.22, 0.42) : 0;
      a.lookStart = time;
      a.lookDuration = rand(0.55, 0.95);
      a.nextLook = time + a.lookDuration + (a.lookingAway ? rand(1.2, 2.1) : rand(5, 8));
    }
    q = THREE.MathUtils.clamp((time - a.lookStart) / a.lookDuration, 0, 1);
    a.glance = THREE.MathUtils.lerp(a.lookFrom, a.lookTo, ease(q));
    return a;
  }

  function draw(now: number) {
    raf = 0;
    if (disposed || paused || !visible || document.hidden) return;
    schedule();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!host.clientWidth) return;
    t += dt;
    chars.forEach((g, i) => {
      const d = dataOf(g);
      const a = behavior(d, t);
      const u = t + i * 2.3;
      const floatY = (Math.sin(u * 0.9) * 0.12 + Math.sin(u * 0.37 + 1.3) * 0.05) * 75;
      const floatX = Math.sin(u * 0.5 + 0.6) * 5;
      const floatRoll = Math.sin(u * 0.4 + 0.2) * 0.045;
      const floatYaw = Math.sin(u * 0.28 + 2.1) * 0.07;
      const radius = Math.hypot(d.x, d.y);
      const angle = d.x < 0 ? Math.PI - a.offset : a.offset;
      const arcX = Math.cos(angle) * radius;
      const arcY = Math.sin(angle) * radius;
      const travel = Math.sin(Math.PI * THREE.MathUtils.clamp((t - a.start) / a.duration, 0, 1));
      const centerPitch = Math.atan2(arcY, Math.abs(arcX)) * 0.68;
      const centerYaw = d.side * 0.3 * Math.cos(a.offset);
      const centerLean = -d.side * a.offset * 0.2;
      g.position.set(arcX + floatX, arcY + floatY, Math.sin(u * 0.6) * 3);
      g.rotation.set(
        centerPitch + Math.sin(u * 0.43) * 0.025,
        centerYaw + a.glance + floatYaw,
        centerLean + floatRoll + d.side * travel * 0.055,
      );
    });
    renderer.render(scene, camera);
    window.mascotsReady = true;
    window.mascotState = {
      time: t,
      positions: chars.map((g) => ({ x: g.position.x, y: g.position.y, station: dataOf(g).life.station })),
      silhouetteParts: assets.outlineCount,
    };
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    schedule();
  });
  observer.observe(host);
  const offMotion = onHeroMotion((running) => {
    paused = !running;
    schedule();
  });
  const onVisibility = () => {
    last = performance.now();
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('resize', resize);
  resize();
  schedule();

  return () => {
    disposed = true;
    cancelAnimationFrame(raf);
    observer.disconnect();
    offMotion();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('resize', resize);
    assets.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
