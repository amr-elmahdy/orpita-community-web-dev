export {};

declare global {
  interface Window {
    /** Set after the wave renders its first frame. Used by tests. */
    waveReady?: boolean;
    mascotsReady?: boolean;
    workMascotReady?: boolean;
    cardMascotReady?: boolean;
    /** Average milliseconds the card mascot's render call takes, measured over its first 120 frames. */
    cardMascotCost?: number;
    mascotState?: unknown;
  }
}
