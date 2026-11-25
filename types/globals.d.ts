export {};

declare global {
  interface Window {
    /** Set after the wave renders its first frame. Used by tests. */
    waveReady?: boolean;
    mascotsReady?: boolean;
    workMascotReady?: boolean;
    mascotState?: unknown;
  }
}
