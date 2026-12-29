import * as T from 'three'
import { corporate, featured } from '@/data/projects'
import { drawing, finish, light } from './material'
import { instance, mesh, plate, put } from './geometry'
import { ease } from './route'
import type { Module3D } from './types'

function badge(index: number, color: number, work: boolean) {
  const map = drawing(480, 620, (c) => {
    const hex = '#' + color.toString(16).padStart(6, '0')
    c.fillStyle = c.strokeStyle = hex
    c.lineWidth = 2
    c.fillRect(38, 35, 404, 3)
    c.font = '22px "IBM Plex Mono", monospace'
    c.fillText('MOD  /  0' + (index + 1), 40, 81)
    for (let i = 0; i < 41; i++) c.fillRect(290 + 3.6 * i, 54, i % 3 === 0 ? 3 : 1, 26)
    for (let x = 1; x < 15; x++) for (let y = 1; y < 15; y++) c.fillRect(8 + x * 31, 96 + y * 31, 2, 2)
    c.beginPath()
    c.roundRect(32, 108, 416, 324, 32)
    c.stroke()
    c.save()
    c.translate(240, 270)
    c.lineWidth = 8
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.shadowColor = hex
    c.shadowBlur = 23
    const icons = [
      'M96 0a96 96 0 1 0-192 0a96 96 0 1 0 192 0 M0 -62V0L45 26',
      'M-131 0 Q-43 -136 67 0 L131 -53 V53 L67 0 Q-43 136 -131 0 M-78 -6h3',
      'M96 0a96 96 0 1 0-192 0a96 96 0 1 0 192 0 M-96 0H96 M0 -96V96 M-60 -75 C-24 -46 -24 46 -60 75 M60 -75 C24 -46 24 46 60 75',
      'M-96 -50L0 -101L96 -50L0 0Z M-96 0L0 50L96 0 M-96 48L0 98L96 48',
      'M-74 -101H25L74 -52V101H-74Z M25 -101V-52H74 M-44 -17H42 M-44 17H42 M-44 51H0',
      'M-113 -39H105L54 -90 M105 39H-113L-62 90',
      'M-100 -86L-18 0L-100 86 M0 85H106',
    ]
    const symbol = work ? 3 + index : ['time', 'fish', 'basketball'].indexOf(featured[index].icon || '')
    if (symbol === 2) c.rotate(0.42)
    c.stroke(new Path2D(icons[symbol] || icons[3]))
    c.restore()
    c.fillRect(37, 570, 105, 3)
    c.fillRect(337, 570, 105, 3)
  })
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}
function cartridge(parent: T.Group, i: number, color: number, work = false) {
  const node = put(parent, new T.Group())
  const dark = finish(3, 0x181723),
    metal = finish(1, 0x79718b),
    glass = finish(2, 0x454068, 0.31)
  const active = finish(4, color)
  plate(node, metal, 1.775, 2.63, 0.427, 0, 0.099, 0.038)
  plate(node, dark, 1.83, 2.69, 0.34, 0, 0.091, 0.036)
  plate(node, active, 1.736, 2.595, 0.061, 0, 0.028, 0.016, 0, 0.22)
  const face = put(node, new T.Group())
  plate(face, dark, 1.686, 2.54, 0.126, 0, 0.056, 0.023, 0, 0.267)
  plate(face, glass, 1.702, 2.562, 0.116, 0, 0.05, 0.025, 0, 0.315)
  mesh(face, new T.PlaneGeometry(1.597, 2.42), badge(i, color, work), 0, 0, 0.388)
  const contacts = Array.from({ length: 17 }, (_, j) => [
    (j - 8) * 0.083,
    -1.42,
    0.045,
    0.057,
    0.18,
    0.05,
  ])
  instance(node, new T.BoxGeometry(), finish(1, 0xd9a259), contacts)
  const glow = put(node, light(color, 3.88, 0.33), 0, -1.27, 0.29)
  const target = put(face, new T.Object3D(), 0, -0.78, 0.404)
  return { node, glow, target, face }
}

export function gallery(): Module3D {
  const group = new T.Group()
  const racks = [put(group, new T.Group()), put(group, new T.Group())]
  const personal = featured.map((p, i) => cartridge(racks[0], i, p.color))
  const work = corporate.map((p, i) => cartridge(racks[1], i, p.color, true))
  let selected = -1
  let slide = 0
  return {
    group,
    targets: [],
    frame(state, time, dt, { approach, progress, isolated }) {
      const nodes = state.corporate ? work : personal
      const targetRack = Number(state.corporate)
      // Slide the two loaded racks past the camera as complete assemblies.
      // Switching back mid-travel reverses the same motion.
      if (selected === -1 || isolated) slide = targetRack
      else slide += T.MathUtils.clamp(targetRack - slide, -dt / 0.88, dt / 0.88)
      const shift = ease(slide)
      racks.forEach((rack, i) => {
        const offset = i - shift
        rack.visible = Math.abs(offset) < 1
        rack.position.set(7.8 * offset, 0, -4 * offset * offset)
        rack.rotation.y = -0.48 * offset
        rack.scale.setScalar(1 - offset * offset)
      })
      this.targets = nodes.map((n) => n.target)
      const damping = selected === targetRack ? 1 - Math.exp(-6 * dt) : 1
      selected = targetRack
      group.rotation.set(
        -0.125 + approach * 0.29,
        0.17 + (isolated ? 0 : 0.15 * Math.sin(progress * 6.28)) - 0.62 * approach,
        approach * 0.14,
      )
      group.position.z = T.MathUtils.lerp(group.position.z, state.expanded ? 3.4 : 0.5, damping)
      nodes.forEach(({ node, target, glow, face }, i) => {
        const count = nodes.length
        const distance = (i - state.project + count) % count
        const offset = distance > count / 2 ? distance - count : distance
        const active = offset === 0
        const far = Math.abs(offset) > 1
        node.visible = count <= 4 || !far
        const position = new T.Vector3(
          far ? 0.27 : offset * 1.852,
          (far ? 1.82 : -0.2) + Math.sin(time * 1.18 + i) * 0.049,
          active ? 0.72 : far ? -2.37 : -0.87,
        )
        node.position.lerp(position, damping)
        node.rotation.y = T.MathUtils.lerp(node.rotation.y, active ? -0.39 : -offset * 0.49, damping)
        node.rotation.z = T.MathUtils.lerp(node.rotation.z, active ? -0.099 : -offset * 0.139, damping)
        node.scale.setScalar(T.MathUtils.lerp(node.scale.x, active ? 1.19 : 0.86, damping))
        glow.material.opacity = active ? 0.42 : 0.16
        face.position.z = T.MathUtils.lerp(face.position.z, state.expanded && active ? 0.81 : 0, damping)
        target.position.y = far ? 0.69 : -0.78
      })
    },
  }
}
