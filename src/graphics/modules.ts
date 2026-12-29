import * as T from 'three'
import { instance, mesh, plate, cylinder, put, roundedLine } from './geometry'
import { finish, light } from './material'
import type { Module3D } from './types'
import { gallery } from './gallery'
import { career } from './career'
import { corePose, lidFloor, platform } from './coreMotion'
import type { Model } from '@/data/profile'

function palette() {
  return {
    silver: finish(1, 0xabacc0),
    metal: finish(1, 0x514860),
    carbon: finish(3, 0x161321),
    glass: finish(2, 0x554497, 0.36),
    live: finish(4, 0x9452ff),
    white: finish(4, 0xe1caff),
    copper: finish(1, 0xb1774e),
  }
}
type Paint = ReturnType<typeof palette>
const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
const smooth = (x: number, y: number, dt: number) => T.MathUtils.damp(x, y, 6, dt)
const pin = (parent: T.Object3D, y: number, z = 0) => put(parent, new T.Object3D(), 0, y, z)

function core(): Module3D {
  const group = new T.Group()
  const { silver, metal, carbon, glass, live, white, copper } = palette()
  const top = put(group, new T.Group()),
    bottom = put(group, new T.Group())
  const carrier = put(group, new T.Group())
  plate(bottom, metal, 3.71, 0.185, 3.71, -0.69, 0.22, 0.045)
  plate(bottom, live, 3.62, 0.05, 3.62, -0.79, 0.18, 0.018)
  plate(bottom, carbon, 3.5, 0.13, 3.5, -0.874)
  plate(bottom, glass, 3.45, 0.18, 3.45, -0.53)
  plate(bottom, carbon, 2.58, 0.1, 2.58, -0.405)
  const pins: number[][] = [],
    lines: number[][] = []
  for (const sign of [-1, 1]) {
    for (let n = 0; n < 31; n++) {
      const k = (n - 15) * 0.1
      pins.push([k, -0.63, sign * 1.87, 0.052, 0.15, 0.118], [sign * 1.87, -0.63, k, 0.118, 0.15, 0.052])
      lines.push(
        [k, -0.431, sign * 1.45, 0.012, 0.014, 0.47],
        [sign * 1.45, -0.431, k, 0.47, 0.014, 0.012],
      )
    }
    for (const b of [-1, 1]) {
      cylinder(bottom, silver, 0.092, 0.075, 1.58 * sign, -0.42, 1.58 * b)
      cylinder(bottom, carbon, 0.048, 0.085, 1.58 * sign, -0.42, 1.58 * b, 6)
      cylinder(carrier, metal, 0.092, 0.845, 1.12 * sign, 0.047, 1.12 * b)
      cylinder(carrier, white, 0.102, 0.062, 1.12 * sign, 0.28, 1.12 * b)
    }
  }
  instance(bottom, new T.BoxGeometry(), copper, pins)
  instance(bottom, new T.BoxGeometry(), live, lines)
  plate(carrier, live, 2.52, 0.052, 2.52, -0.315, 0.162, 0.018)
  plate(carrier, glass, 2.69, 0.24, 2.69, -0.165, 0.194, 0.053)
  plate(carrier, metal, 2.34, 0.078, 2.34, -0.015)
  plate(carrier, live, 1.95, 0.064, 1.95, platform - 0.032)
  plate(top, metal, 2.86, 0.117, 2.86, lidFloor + 0.0585, 0.18, 0.038)
  plate(top, white, 2.74, 0.025, 2.74, 0.573, 0.13, 0.008)
  plate(top, carbon, 2.86, 0.086, 2.86, 0.635)
  plate(top, glass, 2.91, 0.136, 2.91, 0.716, 0.174, 0.04)
  roundedLine(top, live, 2.54, 2.54, 0.8, 0.213, 0.012)
  const tile = plate(top, carbon, 1.78, 0.095, 1.78, 0.832)
  const nucleus = put(group, new T.Group())
  const wires = mesh(
    nucleus,
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0xc4abff, wireframe: true, transparent: true, opacity: 0.7 }),
  )
  const heart = mesh(nucleus, new T.OctahedronGeometry(1), live)
  const halo = put(nucleus, light(0x9b5aff, 4.25, 0.82))
  const contacts: number[][] = []
  for (let i = 0; i < 16; i++)
    for (const s of [-1, 1]) {
      const off = i * 0.09 - 0.68
      contacts.push(
        [1.054 * s, 0.814, off, 0.224, 0.05, 0.043],
        [off, 0.814, 1.054 * s, 0.043, 0.05, 0.224],
      )
    }
  instance(top, new T.BoxGeometry(), silver, contacts)
  const wafer = plate(top, glass, 1.67, 0.102, 1.67, 0.931)
  return {
    group,
    frame(_state, time, _dt, { progress, approach }) {
      const pose = corePose(progress)
      const separation = pose.open
      group.rotation.set(0.028 + 0.09 * approach, 0.08 + time * 0.11 + separation * 0.18, 0)
      group.position.y = Math.sin(time) * 0.066
      group.scale.setScalar(1 - 0.067 * separation)
      top.position.y = pose.lid
      bottom.position.y = pose.bottom
      carrier.position.y = pose.carrier
      nucleus.visible = pose.radius > 0
      nucleus.position.y = pose.center
      nucleus.scale.setScalar(pose.radius)
      halo.material.opacity = 0.82 * pose.reveal
      heart.scale.setScalar(0.58 + 0.03 * Math.cos(time * 2))
      wires.rotation.set(time * 0.22, time * 0.31, -time * 0.16)
      heart.rotation.set(-time * 0.45, time * 0.6, 0.25)
      wafer.position.y = 0.931 + separation * 0.142
      tile.position.y = 0.832 + separation * 0.06
    },
  }
}

/** Each channel carries its own packet. The same curve drives the optical
 * fibre and the moving signal, including around turns and changes in height. */
function channel(group: T.Group, points: T.Vector3[], color = 0x9e6bff, thickness = 0.014) {
  const curve = new T.CatmullRomCurve3(points)
  const track = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.74 })
  mesh(group, new T.TubeGeometry(curve, 56, thickness, 6), track)
  const dot = mesh(
    group,
    new T.SphereGeometry(0.057, 10, 8),
    new T.MeshBasicMaterial({ color: 0xf5eaff }),
  )
  put(dot, light(color, 0.91, 0.92))
  return (progress: number, active = true) => {
    dot.visible = active
    track.opacity = active ? 0.89 : 0.3
    if (active) dot.position.copy(curve.getPointAt(progress % 1))
  }
}

function station(parent: T.Group, p: Paint, kind: number, scale = 1) {
  const unit = put(parent, new T.Group())
  const { glass, metal, live, silver, carbon } = p
  plate(unit, metal, 1.36, 0.102, 1.36, 0)
  plate(unit, live, 1.26, 0.049, 1.26, 0.073, 0.12, 0.022)
  plate(unit, glass, 1.34, 0.12, 1.34, 0.15)
  if (kind === 0) {
    for (let i = 0; i < 3; i++) {
      plate(unit, carbon, 1.05, 0.202, 1.05, 0.34 + i * 0.24, 0.067, 0.024)
      plate(unit, silver, 0.371, 0.045, 0.056, 0.34 + i * 0.24, 0.014, 0.008, -0.203, 0.528)
      for (const x of [0.232, 0.36])
        plate(unit, live, 0.047, 0.047, 0.025, 0.34 + i * 0.24, 0.01, 0.007, x, 0.53)
    }
  } else if (kind === 1) {
    for (let i = 0; i < 3; i++) {
      plate(unit, i === 0 ? live : glass, 1.095, 0.865, 0.089, 0.68, 0.044, 0.018, 0, i * 0.27 - 0.27)
      plate(unit, silver, 1.12, 0.056, 0.092, 1.092, 0.019, 0.01, 0, i * 0.27 - 0.27)
    }
    plate(unit, carbon, 0.91, 0.64, 0.072, 0.65, 0.035, 0.013, 0, 0.302)
  } else if (kind === 2) {
    for (let i = 0; i < 3; i++) {
      cylinder(unit, metal, 0.521, 0.216, 0, 0.388 + 0.265 * i, 0, 48)
      cylinder(unit, live, 0.5, 0.055, 0, 0.278 + 0.265 * i, 0, 48)
    }
    cylinder(unit, glass, 0.525, 0.065, 0, 1.018, 0, 48)
  } else {
    for (const x of [-0.263, 0.263])
      for (const z of [-0.263, 0.263]) {
        plate(unit, glass, 0.492, 0.692, 0.492, 0.555, 0.06, 0.024, x, z)
        plate(unit, live, 0.25, 0.365, 0.25, 0.489, 0.04, 0.019, x, z)
      }
  }
  unit.scale.setScalar(scale)
  return unit
}

function graph(lab: boolean): Module3D {
  const group = new T.Group(),
    p = palette()
  const slots = lab
    ? [
        vec(-1.964, 0, -1.13),
        vec(-0.24, 0, -1.68),
        vec(1.59, 0, -1.33),
        vec(1.91, 0, 0.864),
        vec(0.22, 0, 1.59),
        vec(-1.65, 0, 1.39),
      ]
    : [vec(-1.47, 0, -0.97), vec(1.21, 0, -1.47), vec(1.61, 0, 0.92), vec(-1.2, 0, 1.44)]
  const selection = lab ? 0.79 : 1
  const nodes = slots.map((position, i) => {
    const node = station(group, p, lab ? [1, 3, 0, 3, 2, 1][i] : i, selection)
    node.position.copy(position)
    const glow = put(node, light(0x8746ff, 2.7, 0.65), 0, 0.356, 0)
    return { node, glow, target: pin(node, 0.78, 0.27) }
  })
  const paths = slots.slice(0, lab ? -1 : undefined).map((a, i) => {
    const b = slots[(i + 1) % slots.length]
    return channel(group, [
      a,
      a
        .clone()
        .lerp(b, 0.5)
        .add(vec(0, -0.1, -0.21)),
      b,
    ])
  })
  if (!lab) {
    const chip = plate(group, p.glass, 0.77, 0.22, 0.77, 0)
    put(chip, light(0xac57ff, 1.27, 0.82))
    for (const a of slots) paths.push(channel(group, [a, vec(0, 0, 0)]))
  }
  let focus = 0
  const error = new T.Color(0xff4c29)
  const normal = new T.Color(0x8947ff)
  return {
    group,
    targets: nodes.map((n) => n.target),
    frame(state, time, dt, { progress, approach, isolated }) {
      const preview = lab && state.step < 0 && !isolated ? Math.round(progress * 5) : -1
      const selected = lab ? Math.max(state.step, preview) : state.technology
      const destination = slots[selected]
      group.rotation.set(0.027 * Math.sin(time * 0.42), 0.135 + 0.043 * Math.sin(time * 0.3), 0)
      group.rotation.y += isolated ? 0 : (0.5 - progress) * 0.33 + approach * 0.23
      focus = smooth(focus, destination ? (lab ? 0.034 : 0.105) : 0, dt)
      group.position.x = smooth(group.position.x, destination ? -destination.x * focus * 1.68 : 0, dt)
      group.position.y = smooth(
        group.position.y,
        0.26 + (destination ? destination.z * focus : 0.02),
        dt,
      )
      group.position.z = focus * 5
      nodes.forEach(({ node, glow }, i) => {
        const active = i === selected
        node.rotation.y = approach * 0.8
        const k = smooth(node.scale.x, selection * (active ? 1.12 : 0.875), dt)
        node.scale.setScalar(k)
        node.position.y = smooth(
          node.position.y,
          (active ? 0.16 : -0.078) + 0.035 * Math.sin(time + i),
          dt,
        )
        glow.material.opacity = active ? 0.69 : 0.14
        glow.material.color.copy(lab && state.error && active ? error : normal)
      })
      paths.forEach((run, i) =>
        run(
          time * (lab ? 1.1 : 0.48) + 0.33 * i,
          !lab || (preview === 0 && i === 0) || (selected === i + 1 && !state.error),
        ),
      )
    },
  }
}

export function makeModule(model: Model): Module3D {
  if (model === 'core') return core()
  if (model === 'career') return career()
  if (model === 'projects') return gallery()
  return graph(model === 'lab')
}
