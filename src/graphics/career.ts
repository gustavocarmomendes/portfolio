import * as T from 'three'
import { cylinder, instance, mesh, plate, put, roundedLine, strip } from './geometry'
import { drawing, finish, light } from './material'
import { lerp, windowed } from './route'
import { stations } from './path'
import type { Module3D } from './types'

const vec = (x: number, y: number, z: number) => new T.Vector3(x, y, z)
function inks() {
  return {
    graphite: finish(3, 0x1c1d2c),
    dark: finish(3, 0x0a0a14),
    metal: finish(1, 0x666578),
    rim: finish(1, 0xb3afbd),
    glass: finish(2, 0x826dcd, 0.42),
    signal: finish(4, 0x924cff),
    white: finish(4, 0xe1caff),
    brass: finish(1, 0xffb852),
    gold: finish(3, 0xffba48),
  }
}
type Inks = ReturnType<typeof inks>
type Animate = (t: number, attention: number, still: boolean) => void

function display(
  parent: T.Group,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const map = drawing(900, Math.round((900 * h) / w), paint)
  map.colorSpace = T.SRGBColorSpace
  return mesh(
    parent,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: true }),
    x,
    y,
    z,
  )
}

function laptop(parent: T.Group, p: Inks): Animate {
  const body = put(parent, new T.Group(), 0, 0.12, 0.07)
  body.rotation.y = -0.17
  plate(body, p.metal, 3.56, 0.116, 1.97, 0, 0.136, 0.038)
  plate(body, p.graphite, 3.47, 0.047, 1.88, 0.065, 0.122, 0.016)
  plate(body, p.metal, 1.12, 0.027, 0.47, 0.093, 0.079, 0.011, 0, 0.67)
  const keys: number[][] = []
  for (let row = 0; row < 5; row++)
    for (let column = 0; column < 14; column++) {
      if (row === 4 && column > 3 && column < 10) continue
      keys.push([(column - 6.5) * 0.223, 0.117, row * 0.214 - 0.644, 0.192, 0.058, 0.176])
    }
  keys.push([-0.11, 0.117, 0.21, 1.31, 0.058, 0.176])
  instance(body, new T.BoxGeometry(), p.dark, keys)
  plate(body, p.signal, 3.184, 0.012, 1.134, 0.098, 0.05, 0.004, 0, -0.21)
  const hinge = put(body, new T.Group(), 0, 0.083, -0.86)
  plate(hinge, p.rim, 3.55, 2.215, 0.098, 1.1, 0.045, 0.021)
  plate(hinge, p.dark, 3.512, 2.185, 0.08, 1.1, 0.036, 0.016, 0, 0.041)
  display(hinge, 3.31, 1.956, 0, 1.134, 0.085, (c) => {
    c.fillStyle = '#101020'
    c.fillRect(0, 0, 900, 550)
    c.fillStyle = '#282438'
    c.fillRect(0, 0, 900, 60)
    for (const [i, color] of ['#ff9985', '#ffcd89', '#99efc5'].entries()) {
      c.fillStyle = color
      c.beginPath()
      c.arc(35 + 30 * i, 30, 8, 0, 2 * Math.PI)
      c.fill()
    }
    c.font = '23px "IBM Plex Mono", monospace'
    c.fillStyle = '#d7cafa'
    c.fillText('Atleta.java', 349, 38)
    const lines = [
      ['public class ', 'Atleta'],
      ['{', ''],
      ['  private String ', 'nome;'],
      ['  private double ', 'altura;'],
      ['', ''],
      ['  public boolean ', 'alturaValida()'],
      ['  {', ''],
      ['    return ', 'altura > 0;'],
      ['  }', ''],
      ['}', ''],
    ]
    lines.forEach(([left, right], i) => {
      const y = 109 + i * 41
      c.font = '22px "IBM Plex Mono", monospace'
      c.fillStyle = '#797294'
      c.fillText(String(i + 1).padStart(2, ' '), 23, y)
      c.font = '28px "IBM Plex Mono", monospace'
      c.fillStyle = '#c393ff'
      c.fillText(left, 95, y)
      c.fillStyle = '#c2ebff'
      c.fillText(right, 95 + c.measureText(left).width, y)
    })
    for (let i = 0; i < 15; i++) {
      c.fillStyle = i % 3 ? '#533c84' : '#7f5abd'
      c.fillRect(770, 92 + i * 10, 34 + ((i * 31) % 77), 5)
    }
  })
  // The editor's validation line is typed one character at a time.
  const mask = mesh(
    hinge,
    new T.PlaneGeometry(1, 0.121),
    new T.MeshBasicMaterial({ color: 0x101020 }),
    0,
    0.692,
    0.09,
  )
  const cursor = mesh(hinge, new T.PlaneGeometry(0.014, 0.104), p.white, 0, 0.692, 0.094)
  let started = -1
  const glow = put(hinge, light(0x682bff, 2.8, 0.23), 0, 0.46, 0.17)
  return (time, a, still) => {
    hinge.rotation.x = lerp(1.43, -0.235, a)
    if (a < 0.45) started = -1
    else if (started < 0) started = time
    const seconds = time - started
    const typed = still || started < 0 ? 18 : Math.min(18, Math.floor(seconds * 9))
    cursor.position.x = -1.061 + typed * 0.0618
    cursor.visible = still || typed < 18 || Math.sin(time * 5.2) > -0.1
    mask.visible = typed < 18
    mask.scale.x = 0.1 - cursor.position.x
    mask.position.x = 0.1 - 0.5 * mask.scale.x
    glow.material.opacity = 0.13 + a * 0.1
  }
}

function graduation(parent: T.Group, p: Inks): Animate {
  const head = put(parent, new T.Group(), 0, 1.3, 0)
  const cloth = finish(3, 0x26223e)
  mesh(head, new T.CylinderGeometry(0.83, 0.91, 0.79, 64), cloth, 0, -0.32)
  for (const y of [-0.69, -0.62]) {
    const trim = mesh(head, new T.TorusGeometry(0.908, 0.016, 8, 70), p.brass, 0, y)
    trim.rotation.x = Math.PI / 2
  }
  const board = put(head, new T.Group())
  board.rotation.y = 0.74
  plate(board, cloth, 2.91, 0.147, 2.91, 0.1, 0.06, 0.039)
  roundedLine(board, p.brass, 2.916, 2.916, 0.105, 0.061, 0.011)
  cylinder(head, p.brass, 0.131, 0.083, 0, 0.193, 0)
  strip(
    head,
    p.gold,
    [vec(0, 0.219, 0), vec(0.36, 0.209, 0.12), vec(1.42, 0.204, 0.5), vec(1.52, 0.17, 0.53)],
    0.026,
    false,
    42,
  )
  const cord = put(head, new T.Group(), 1.52, 0.17, 0.53)
  cylinder(cord, p.gold, 0.023, 0.74, 0, -0.36, 0)
  cylinder(cord, p.brass, 0.088, 0.138, 0, -0.746, 0)
  mesh(cord, new T.CylinderGeometry(0.064, 0.15, 0.49, 24), p.gold, 0, -1.064)
  const degree = put(parent, new T.Group(), -0.29, 0.308, 1.035)
  degree.rotation.z = Math.PI / 2
  degree.rotation.y = 0.25
  const paper = finish(3, 0xffedcd)
  cylinder(degree, paper, 0.244, 2.25, 0, 0, 0, 64)
  cylinder(degree, p.brass, 0.256, 0.33, 0, 0, 0, 48)
  cylinder(degree, p.signal, 0.263, 0.25, 0, 0, 0, 48)
  for (const end of [-1, 1]) {
    cylinder(degree, p.gold, 0.246, 0.031, 0, end * 0.99, 0, 48)
    cylinder(degree, p.dark, 0.18, 0.016, 0, end * 1.123, 0, 48)
  }
  return (t, a) => {
    head.position.y = 0.7 + a * 0.74 + Math.sin(t * 1.35) * 0.078
    head.rotation.set(
      0.071 + 0.08 * Math.sin(t * 0.65),
      0.29 * (1 - a) + 0.235 * Math.sin(t * 0.45),
      -0.138,
    )
    cord.rotation.z = 0.14 * Math.sin(t * 1.64) + 0.18
    degree.position.z = 0.41 + a * 0.72
  }
}

function server(parent: T.Group, p: Inks): Animate {
  const racks: T.Group[] = []
  for (let i = 0; i < 3; i++) {
    const shelf = put(parent, new T.Group(), 0, 0.274 + 0.404 * i)
    plate(shelf, p.metal, 3.08, 0.347, 1.77, 0, 0.104, 0.044)
    plate(shelf, p.dark, 3.012, 0.269, 0.142, 0, 0.062, 0.026, 0, 0.868)
    const vents: number[][] = []
    for (let j = 0; j < 31; j++) vents.push([-0.74 + j * 0.067, 0, 0.946, 0.028, 0.178, 0.018])
    instance(shelf, new T.BoxGeometry(), p.graphite, vents)
    for (let j = 0; j < 3; j++)
      plate(
        shelf,
        j === 0 ? p.white : p.signal,
        0.073,
        0.072,
        0.035,
        0,
        0.011,
        0.009,
        -1.303 + 0.14 * j,
        0.95,
      )
    racks.push(shelf)
  }
  const chip = put(parent, new T.Group(), 0, 2.04, 0)
  plate(chip, p.signal, 1.47, 1.47, 0.34, 0, 0.14, 0.038)
  plate(chip, p.metal, 1.522, 1.522, 0.279, 0, 0.128, 0.046)
  plate(chip, p.dark, 1.424, 1.424, 0.116, 0, 0.056, 0.023, 0, 0.155)
  plate(chip, p.glass, 1.472, 1.472, 0.126, 0, 0.052, 0.022, 0, 0.18)
  display(chip, 1.27, 1.27, 0, 0, 0.249, (c) => {
    c.fillStyle = '#e7dcff'
    c.font = '620 505px "Inter Variable", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.shadowBlur = 65
    c.shadowColor = '#9f66ff'
    c.fillText('C#', 450, 480)
  })
  put(chip, light(0x8536ff, 3.9, 0.62), 0, 0, -0.28)
  return (time, a) => {
    racks.forEach((shelf, i) => {
      shelf.position.x = (i % 2 ? 1 : -1) * (1 - a) * 0.57
      shelf.position.y = 0.278 + i * (0.379 + a * 0.083)
    })
    chip.rotation.set(-0.14, 0.18 + 0.35 * Math.sin(time * 0.77), -0.133)
    chip.position.y = 1.34 + a * 0.921 + 0.09 * Math.sin(time * 1.53)
    parent.rotation.y = -0.18
  }
}

function production(parent: T.Group, p: Inks): Animate {
  const disks: T.Group[] = []
  for (let i = 0; i < 3; i++) {
    const disk = put(parent, new T.Group())
    cylinder(disk, p.metal, 0.835, 0.359, 0, 0, 0, 64)
    cylinder(disk, p.signal, 0.8, 0.083, 0, -0.204, 0, 64)
    cylinder(disk, p.glass, 0.856, 0.277, 0, 0.005, 0, 64)
    for (const x of [-0.125, 0, 0.125])
      plate(disk, p.white, 0.061, 0.052, 0.04, 0, 0.014, 0.012, x, 0.844)
    disks.push(disk)
  }
  for (const sign of [-1, 1]) {
    const panel = put(parent, new T.Group(), 1.47 * sign, 1.63, 0.14)
    panel.rotation.y = -sign * 0.5
    plate(panel, p.glass, 1.21, 1.575, 0.117, 0, 0.055, 0.02)
    plate(panel, p.graphite, 1.117, 1.48, 0.055, 0, 0.02, 0.012, 0, 0.046)
    display(panel, 1, 1.35, 0, 0, 0.082, (c) => {
      c.fillStyle = '#e0cfff'
      c.font = '500 210px "IBM Plex Mono", monospace'
      c.fillText(sign === 1 ? 'ERP' : 'API', 97, 338)
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 3 === 0 ? '#9653ff' : '#696086'
        c.fillRect(112, 530 + i * 101, 290 + Math.cos(i * 4) * 143 + 202, 43)
      }
    })
    strip(
      panel,
      p.signal,
      [vec(0, -0.8, 0), vec(0, -1.43, 0), vec(-sign * 0.96, -1.43, -0.1)],
      0.019,
      false,
      48,
    )
  }
  const ring = mesh(parent, new T.TorusGeometry(1.63, 0.012, 6, 95), p.signal, 0, 0.51)
  ring.rotation.x = 1.3
  const packet = mesh(parent, new T.SphereGeometry(0.085, 18, 14), p.white)
  put(packet, light(0x9550ff, 1.65, 0.88))
  return (t, a) => {
    disks.forEach((disk, i) => {
      disk.position.y = 0.389 + i * (0.426 + 0.149 * a) + Math.sin(t * 1.77 + i * 0.5) * 0.063
      disk.rotation.y = Math.sin(t * 0.74 + i * 0.53) * 0.49
    })
    packet.position.set(
      1.63 * Math.cos(t * 1.72),
      0.51 + 0.436 * Math.sin(t * 1.72),
      1.571 * Math.sin(t * 1.72),
    )
    parent.rotation.y = 0.12 * Math.sin(0.73 * t)
  }
}

export function career(): Module3D {
  const group = new T.Group()
  const p = inks()
  const stops = [laptop, graduation, server, production].map((make, i) => {
    const station = put(group, new T.Group())
    station.position.copy(stations[i])
    const icon = put(station, new T.Group())
    const animate = make(icon, p)
    plate(station, p.graphite, 4.18, 0.145, 3.12, -0.301, 0.263, 0.041)
    plate(station, p.signal, 4.074, 0.064, 3.018, -0.203, 0.242, 0.019)
    plate(station, p.metal, 4.12, 0.11, 3.075, -0.128, 0.254, 0.031)
    plate(station, p.dark, 3.976, 0.092, 2.93, -0.029, 0.225, 0.026)
    roundedLine(station, p.signal, 3.858, 2.812, 0.025, 0.204, 0.01)
    const pins: number[][] = []
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 21; j++) pins.push([sign * 2.1, -0.17, (j - 10) * 0.114, 0.165, 0.079, 0.052])
    }
    instance(station, new T.BoxGeometry(), p.rim, pins)
    const shine = put(station, light(0x853aff, 4.6, 0.51), 0, -0.212, 1.526)
    shine.scale.y = 0.831
    return { station, animate, icon }
  })
  return {
    group,
    frame(state, t, dt, { progress, isolated, eye }) {
      const pos = isolated ? state.milestone : progress * 3
      stops.forEach(({ station, animate, icon }, i) => {
        station.visible = isolated
          ? state.milestone === i
          : eye.distanceToSquared(station.position) < 27 ** 2
        if (!station.visible) return
        const focus = 1 - windowed(Math.abs(i - pos), 0.13, 1)
        icon.position.y = 0.016 + Math.sin(t * 0.974 + i) * 0.019
        animate(t, focus, isolated)
      })
    },
  }
}
