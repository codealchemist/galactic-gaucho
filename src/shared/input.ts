export const buttons = { forward: 1, back: 2, left: 4, right: 8 }

// Angles are signed centidegrees. Times are integer milliseconds.
export interface Input {
  tick: number
  buttons: number
  yaw: number
  pitch: number
  renderTime: number
  fire?: { weapon: number; shotTime: number; spreadSeed: number }
}
