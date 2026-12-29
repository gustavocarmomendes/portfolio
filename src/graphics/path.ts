import * as T from 'three'
import { clamp, lerp, windowed } from './route'

export const at = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
export const keyCenter = at(0, 2.7, 0)
export const cpu = at(0, 0.52, -11)
export const stations = [at(7, -1.04, -20), at(17, -1.04, -23), at(26, -1.04, -18), at(35, -1.04, -13)]
export const stack = at(25, 0.14, -2)
export const racks = at(19, 0.73, 10)
export const invoice = at(7, 0.18, 14)
export const sites = [keyCenter, cpu, ...stations, stack, racks, invoice]
export const mounts = [keyCenter, cpu, at(0, 0, 0), stack, racks, invoice]

// A closed travelling shot. Keys specify world-space eye / subject / optical
// composition, independently of DOM boxes. The rear of Enter is the next vista.
type Pose = [number, T.Vector3, T.Vector3, number, number, number, number]
const p = (t: number, eye: T.Vector3, aim: T.Vector3, x = 0.5, y = 0.42, fov = 45, roll = 0): Pose => [
  t,
  eye,
  aim,
  x,
  y,
  fov,
  roll,
]
const above = (i: number, h = 1.16) => stations[i].clone().add(at(0, h, 0))
const poses: Pose[] = [
  p(0, at(-4.58, 8.92, 7.83), keyCenter, 0.5, 0.502, 48),
  p(0.27, at(-1.65, 4.65, 5.14), at(-0.23, 2.73, 0), 0.5, 0.492, 46, -0.025),
  p(0.52, at(-0.07, 2.75, 1.06), at(0, 2.43, -3.3), 0.5, 0.5, 54, -0.043),
  p(0.72, at(0.58, 3.23, -1.58), at(0.02, 1.23, -8.5), 0.484, 0.49, 51, -0.017),
  p(1, at(2.76, 5.02, -4.52), cpu, 0.456, 0.51, 49),
  p(1.48, at(-0.7, 2.85, -4.07), cpu, 0.45, 0.508, 51, 0.024),
  p(2, at(-4.28, 2.48, -5.29), cpu, 0.447, 0.501, 51, -0.018),
  p(2.36, at(-2.35, 5.58, -8.83), at(2, 0.38, -12.7), 0.47, 0.51, 51, -0.047),
  p(2.68, at(1.57, 4.09, -12.15), at(5.5, 0.17, -17.79), 0.51, 0.478, 51, -0.025),
  p(3, at(4.87, 3.16, -11.41), above(0), 0.5, 0.398, 41),
  p(3.5, at(9.76, 2.03, -14.96), at(12, -0.34, -21.43), 0.5, 0.436, 50, 0.036),
  p(4, at(14.71, 5.66, -16.22), above(1, 0.93), 0.5, 0.398, 42, 0.003),
  p(4.5, at(22.76, 6.22, -15.6), at(21.71, -0.4, -20.4), 0.5, 0.438, 52, -0.059),
  p(5, at(27.86, 2.36, -9.16), above(2, 1.28), 0.5, 0.395, 41, 0.005),
  p(5.49, at(33.52, 2.57, -8.67), at(30.3, -0.45, -15.73), 0.5, 0.443, 48, 0.04),
  p(6, at(37.42, 4.92, -5.74), above(3, 1.04), 0.5, 0.396, 42),
  p(6.49, at(33.33, 6.64, -3.27), at(29.73, -0.74, -7.86), 0.5, 0.484, 52, 0.058),
  p(7, at(27.72, 9.82, 3.77), stack, 0.5, 0.382, 43),
  p(7.52, at(25.02, 10.07, 2.37), stack, 0.5, 0.39, 44, -0.024),
  p(8, at(22.21, 8.51, 4.57), stack, 0.5, 0.388, 44),
  p(8.46, at(17.9, 8.21, 10.19), at(18.4, 0.66, 6.7), 0.5, 0.47, 52, 0.055),
  p(9, at(21.83, 2.54, 20.32), racks, 0.5, 0.412, 43),
  p(9.52, at(18.97, 1.96, 19.64), racks, 0.5, 0.417, 43, -0.019),
  p(10, at(15.62, 3.38, 19.4), racks, 0.5, 0.412, 43),
  p(10.48, at(12, 3.61, 17.5), at(13, 0.03, 10.89), 0.5, 0.484, 53, -0.058),
  p(11, at(9.54, 8.8, 20.54), invoice, 0.497, 0.4, 45),
  p(11.5, at(6.95, 9.77, 18.2), invoice, 0.5, 0.405, 43),
  p(12, at(4.32, 8.91, 20.26), invoice, 0.5, 0.4, 45, 0.016),
  p(12.48, at(-1.14, 4.38, 14.14), at(1.87, 1.04, 6.15), 0.516, 0.476, 50, -0.046),
  p(12.79, at(-5.46, 4.56, 6.32), keyCenter, 0.5, 0.49, 47, -0.018),
  p(13, at(-4.58, 8.92, 7.83), keyCenter, 0.5, 0.474, 49),
]

// Cubic Hermite interpolation using the actual time intervals. Adjacent spans
// have exactly the same tangent even if they use different scroll distances.
function sample(t: number, out: number[]) {
  let i = 0
  while (i < poses.length - 2 && poses[i + 1][0] < t) i++
  const a = poses[Math.max(0, i - 1)],
    b = poses[i],
    c = poses[i + 1],
    d = poses[Math.min(poses.length - 1, i + 2)]
  const h = c[0] - b[0],
    u = clamp((t - b[0]) / h),
    u2 = u * u,
    u3 = u2 * u
  const curve = (v0: number, v1: number, v2: number, v3: number) => {
    const s1 = ((v2 - v0) * h) / (c[0] - a[0]),
      s2 = ((v3 - v1) * h) / (d[0] - b[0])
    return v1 + (v2 - v1) * (3 * u2 - 2 * u3) + (u3 - 2 * u2 + u) * s1 + (u3 - u2) * s2
  }
  for (const k of [1, 2] as const)
    for (let j = 0; j < 3; j++) {
      out[(k - 1) * 3 + j] = curve(
        a[k].getComponent(j),
        b[k].getComponent(j),
        c[k].getComponent(j),
        d[k].getComponent(j),
      )
    }
  for (const k of [3, 4, 5, 6] as const) out[k + 3] = curve(a[k], b[k], c[k], d[k])
}
export function cameraRail(camera: T.PerspectiveCamera) {
  const point = new T.Vector3()
  const params: number[] = []
  return (t: number, width: number, height: number, follow: T.Vector2) => {
    sample(t, params)
    const [x, y, z, ax, ay, az, cx, cy, angle, bank] = params
    const aspect = width / height
    const portrait = 1 - windowed(aspect, 0.74, 1.12)
    // Keep the top of the open processor below the title on short phones.
    const compact = portrait * (1 - windowed(height, 600, 760))
    const hero = 1 - windowed(t, 0, 0.49)
    const about = windowed(t, 0.72, 1) * (1 - windowed(t, 2, 2.48))
    const work = windowed(t, 6.4, 7) * (1 - windowed(t, 12, 12.45))
    const ending = windowed(t, 12.55, 13)
    const neck = 1 - windowed(t, 0.08, 0.34) * (1 - windowed(t, 0.66, 0.94))
    const px = lerp(cx, 0.5, portrait)
    const py = cy + portrait * (-0.037 * hero - 0.15 * about - 0.051 * work - 0.033 * ending)
    camera.fov =
      (2 *
        Math.atan(
          Math.tan((angle * Math.PI) / 360) *
            Math.max(1, (0.725 + 0.114 * work + (0.125 + 0.18 * compact) * about) / aspect),
        ) *
        180) /
      Math.PI
    camera.position.set(x + follow.x * 0.128 * neck, y + follow.y * 0.089 * neck, z)
    camera.lookAt(point.set(ax, ay, az))
    camera.rotateZ(bank + 0.005 * follow.x)
    camera.setViewOffset(width, height, width * (0.5 - px), height * (0.5 - py), width, height)
    camera.updateMatrixWorld()
  }
}
