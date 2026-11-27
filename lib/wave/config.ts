/** Settings for the hero wave scene, sized by the viewport width. */
import * as THREE from 'three';

export function createWaveConfig(viewportWidth: number) {
  return {
    width: viewportWidth < 700 ? 440 : 700,
    depth: 150,
    spacingX: 0.5,
    spacingZ: 1,
    camera: {
      position: [0, 15, 10] as const,
      lookAt: [0, 60, -200] as const,
      fov: 70,
      near: 0.1,
      far: 500,
    },
    wave: {
      amp1: 5.2,
      freq1: 0.06,
      speed1: 0.25,
      amp2: 3.55,
      freq2: 0.05,
      speed2: 0.4,
      amp3: 2.25,
      freq3: 0.05,
      speed3: 0.35,
      maxHeight: 5.3,
    },
    point: { baseSize: 0.2, sizeVariation: 0.1, scaleFactor: 500 },
    colors: {
      low: new THREE.Color(0.18, 0.04, 0.38),
      mid1: new THREE.Color(0.28, 0.08, 0.55),
      mid2: new THREE.Color(0.4, 0.18, 0.72),
      mid3: new THREE.Color(0.4, 0.29, 0.65),
      high: new THREE.Color(0.54, 0.43, 0.8),
    },
  };
}
