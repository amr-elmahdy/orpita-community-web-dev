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
  /** Click spin: the clock time it started at (-1 when idle), and the angles it travels between. */
  spinStart: number;
  spinFrom: number;
  spinTo: number;
  /** The lift the mascot was already carrying when the spin was re-triggered, so it does not drop. */
  spinLiftFrom: number;
  /** The clock the station-to-station route reads. It stops while the mascot spins, so it holds its
   * spot instead of travelling; the float keeps its own live clock and is untouched. */
  routeTime: number;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
/** The click spin: five full turns, fast off the mark and a long decelerating tail, like a small tornado. */
const SPIN_SECONDS = 2.1;
const SPIN_TURNS = 5;
const SPIN_LIFT = 38;
/** Where the spin stops turning and starts pulling itself back: a hair past the resting angle. */
const SPIN_SETTLE = 0.76;
/** How far past the resting angle it overshoots before the correction, in radians (about 18 degrees). */
const SPIN_OVERSHOOT = 0.32;
/** Fast at the start, most of the turns in the first half, then a long tail that settles. */
const spinEase = (x: number) => 1 - Math.pow(1 - x, 4);
/** The correction: weight on both ends, no bounce, so it reads as pulling itself back. */
const correctEase = (x: number) => x * x * (3 - 2 * x);
/** The lift rises over the first third and is back on the floor before the spin settles. */
const spinLift = (x: number) => Math.sin(Math.PI * Math.min(1, x * 1.35)) * SPIN_LIFT;
const TAU = Math.PI * 2;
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
      spinStart: -1,
      spinFrom: 0,
      spinTo: 0,
      spinLiftFrom: 0,
      routeTime: 0,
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

  /** Where the click spin has the mascot right now: an angle, and a lift off the floor. */
  function spinOf(d: CharData, time: number) {
    if (d.spinStart < 0) return { angle: 0, lift: 0, running: false, target: 0 };
    const x = THREE.MathUtils.clamp((time - d.spinStart) / SPIN_SECONDS, 0, 1);
    if (x >= 1) return { angle: d.spinTo, lift: 0, running: false, target: d.spinTo };
    /* Two phases: the spin winds out to a hair past the resting angle, then a short weighted
       counter-rotation brings it back onto the resting pose exactly. */
    const angle =
      x < SPIN_SETTLE
        ? d.spinFrom + (d.spinTo + SPIN_OVERSHOOT - d.spinFrom) * spinEase(x / SPIN_SETTLE)
        : d.spinTo + SPIN_OVERSHOOT * (1 - correctEase((x - SPIN_SETTLE) / (1 - SPIN_SETTLE)));
    /* A re-triggered spin picks the lift up where it left it instead of dropping to the floor. */
    const lift = d.spinLiftFrom * (1 - Math.min(1, x * 4)) + spinLift(x);
    return { angle, lift, running: true, target: d.spinTo };
  }

  /* Clicking a mascot spins it. The hit test happens here in world space because the layer stays
     pointer-events: none - it covers the whole hero, and a live layer would swallow the hero's own
     links. Orthographic camera, so one screen pixel is one world unit. */
  assets.geometry.computeBoundingBox();
  const bounds = assets.geometry.boundingBox;
  function onPointerDown(event: PointerEvent) {
    if (paused || disposed || !bounds) return;
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = event.clientX - rect.left - rect.width / 2;
    const py = rect.height / 2 - (event.clientY - rect.top);
    for (const g of chars) {
      const d = dataOf(g);
      const halfW = ((bounds.max.x - bounds.min.x) / 2) * d.scale;
      const halfH = ((bounds.max.y - bounds.min.y) / 2) * d.scale;
      if (Math.abs(px - g.position.x) > halfW || Math.abs(py - g.position.y) > halfH) continue;
      const now = spinOf(d, t);
      d.spinStart = t;
      d.spinFrom = now.angle;
      d.spinLiftFrom = now.lift;
      /* Always finish on a whole turn, so the last frame is the resting rotation and the idle
         animation carries on from exactly where it was. */
      d.spinTo = Math.ceil((now.angle + SPIN_TURNS * TAU) / TAU) * TAU;
    }
  }
  document.addEventListener("pointerdown", onPointerDown);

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
      const spin = spinOf(d, t);
      /* While it spins the mascot holds its spot: only the station route's clock stops, so it does
         not travel to the next station, and it rejoins the route from that same point afterwards.
         The float keeps its live clock, so the bobbing carries on. */
      if (!spin.running) d.routeTime += dt;
      const rt = d.routeTime;
      const a = behavior(d, rt);
      const u = t + i * 2.3;
      const floatY = (Math.sin(u * 0.9) * 0.12 + Math.sin(u * 0.37 + 1.3) * 0.05) * 75;
      const floatX = Math.sin(u * 0.5 + 0.6) * 5;
      const floatRoll = Math.sin(u * 0.4 + 0.2) * 0.045;
      const floatYaw = Math.sin(u * 0.28 + 2.1) * 0.07;
      const radius = Math.hypot(d.x, d.y);
      const angle = d.x < 0 ? Math.PI - a.offset : a.offset;
      const arcX = Math.cos(angle) * radius;
      const arcY = Math.sin(angle) * radius;
      const travel = Math.sin(Math.PI * THREE.MathUtils.clamp((rt - a.start) / a.duration, 0, 1));
      const centerPitch = Math.atan2(arcY, Math.abs(arcX)) * 0.68;
      const centerYaw = d.side * 0.3 * Math.cos(a.offset);
      const centerLean = -d.side * a.offset * 0.2;
      /* The click spin is layered on top of the idle: it adds to the rotation the idle asked for,
         so the idle never stops and the spin's last frame is the resting pose again. */
      g.position.set(arcX + floatX, arcY + floatY + spin.lift, Math.sin(u * 0.6) * 3);
      g.rotation.set(
        centerPitch + Math.sin(u * 0.43) * 0.025,
        centerYaw + a.glance + floatYaw + spin.angle,
        centerLean + floatRoll + d.side * travel * 0.055,
      );
    });
    renderer.render(scene, camera);
    window.mascotsReady = true;
    window.mascotState = {
      time: t,
      positions: chars.map((g) => ({
        x: g.position.x,
        y: g.position.y,
        z: g.position.z,
        offset: dataOf(g).life.offset,
        route: dataOf(g).routeTime,
        station: dataOf(g).life.station,
      })),
      silhouetteParts: assets.outlineCount,
      spins: chars.map((g) => spinOf(dataOf(g), t)),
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
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', resize);
    assets.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
