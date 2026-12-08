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
    // Straight from the palette in styles/base/_colors.scss: indigo at the back, violet
    // through the middle, the most saturated violet at the front.
    colors: {
      low: new THREE.Color(0x41 / 255, 0x35 / 255, 0x8a / 255), // $c-indigo-700 #41358a
      mid1: new THREE.Color(0x4c / 255, 0x2f / 255, 0xb0 / 255), // $c-violet-650 #4c2fb0
      mid2: new THREE.Color(0x6d / 255, 0x4a / 255, 0xe0 / 255), // $c-violet-600 #6d4ae0
      mid3: new THREE.Color(0x7b / 255, 0x4d / 255, 0xff / 255), // $c-violet-550 #7b4dff
      high: new THREE.Color(0x9b / 255, 0x6b / 255, 0xff / 255), // $c-violet-475 #9b6bff
    },
  };
}
