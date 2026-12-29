import { windowed } from './route'

// All heights are local to the processor. The lid rests on the guide posts.
// The largest spinning part is a sphere contained entirely in the open gap.
export const lidFloor = 0.4495
export const platform = 0.074

export function corePose(progress: number) {
  const open = windowed(progress, 0.045, 0.94)
  const lid = 0.02 + 1.34 * open
  const carrier = -0.59 * open
  const bottom = -1.14 * open
  const floor = carrier + platform
  const gap = lid + lidFloor - floor
  const reveal = windowed(open, 0.04, 0.68)
  return {
    open,
    lid,
    carrier,
    bottom,
    reveal,
    center: floor + gap * 0.45,
    radius: gap * 0.36 * reveal,
  }
}
