import * as T from 'three'
import { drawing, finish, light } from './material'
import { cylinder, instance, mesh, plate, put, roundedLine, shell } from './geometry'

function keyLabel() {
  return drawing(1536, 810, (c) => {
    c.font = '500 231px "Inter Variable", Arial, sans-serif'
    c.letterSpacing = '-10px'
    c.textBaseline = 'middle'
    c.fillStyle = '#f9f7ff'
    c.strokeStyle = '#f9f7ff'
    c.lineWidth = 30
    c.lineCap = c.lineJoin = 'round'
    const print = () => {
      c.fillText('Enter', 325, 425)
      c.beginPath()
      c.moveTo(1200, 334)
      c.lineTo(1200, 429)
      c.quadraticCurveTo(1200, 450, 1179, 450)
      c.lineTo(979, 450)
      c.moveTo(1038, 389)
      c.lineTo(977, 450)
      c.lineTo(1038, 511)
      c.stroke()
    }
    c.shadowColor = '#b498ff'
    c.shadowBlur = 52
    print()
    c.shadowBlur = 11
    print()
  })
}

function markings() {
  const map = drawing(1536, 130, (c) => {
    c.fillStyle = '#cac5e7'
    c.font = '400 28px "IBM Plex Mono", monospace'
    c.letterSpacing = '3px'
    c.fillText('GCM  /  KEY-01', 47, 78)
    for (let i = 0; i < 52; i++) {
      c.fillRect(1222 + i * 4, 49, i % 5 === 2 ? 4 : i % 3 === 0 ? 2 : 1, 33)
    }
    c.fillStyle = '#dfd8ff'
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.moveTo(1030 + 26 * i, 82)
      c.lineTo(1047 + 26 * i, 49)
      c.lineTo(1062 + 26 * i, 49)
      c.lineTo(1045 + 26 * i, 82)
      c.fill()
    }
  })
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

export function makeKey() {
  const group = new T.Group()
  const cap = put(group, new T.Group())
  const base = put(group, new T.Group())
  const silver = finish(1, 0xb6aec5),
    dark = finish(3, 0x23212f),
    black = finish(3, 0x0d0b15)
  const chrome = finish(1, 0x514a68),
    glass = finish(2, 0x554585, 0.33)
  const violet = finish(4, 0x9b5aff),
    hot = finish(4, 0xf8eaff),
    dim = finish(4, 0x4b238f)
  const interior = finish(2, 0x472886, 0.57)
  const brass = finish(1, 0xd49658)
  // The tapered insert and its clear skirt move together, independently of the PCB.
  mesh(
    cap,
    shell([
      [4.29, 2.39, 0.255, 0.245],
      [4.32, 2.42, 0.28, 0.26],
      [4.32, 2.42, 0.36, 0.26],
      [4.09, 2.19, 0.93, 0.255],
      [4.05, 2.15, 0.984, 0.25],
      [4.0, 2.1, 1.005, 0.233],
      [3.95, 2.05, 1.01, 0.215],
      [3.94, 2.04, 1.01, 0.214],
    ]),
    finish(0, 0xffffff, 1, keyLabel()),
  )
  mesh(
    cap,
    shell(
      [
        [4.36, 2.46, 0.111, 0.27],
        [4.44, 2.54, 0.118, 0.29],
        [4.49, 2.59, 0.155, 0.314],
        [4.5, 2.6, 0.197, 0.32],
        [4.5, 2.6, 0.255, 0.32],
        [4.48, 2.58, 0.315, 0.31],
        [4.19, 2.29, 0.938, 0.27],
        [4.165, 2.265, 0.974, 0.273],
        [4.13, 2.23, 0.996, 0.27],
        [4.085, 2.185, 1.005, 0.26],
        [4.04, 2.14, 1.002, 0.248],
        [4.0, 2.1, 0.99, 0.234],
      ],
      false,
    ),
    glass,
  ).renderOrder = 2
  roundedLine(cap, silver, 4.09, 2.19, 1.01, 0.26, 0.014)
  roundedLine(cap, chrome, 4.48, 2.58, 0.175, 0.31, 0.023)
  roundedLine(cap, hot, 4.495, 2.595, 0.149, 0.309, 0.016)
  plate(cap, interior, 4.36, 0.17, 2.46, 0.195, 0.28, 0.026)
  plate(cap, violet, 4.345, 0.047, 2.445, 0.102, 0.26, 0.015)
  plate(cap, chrome, 4.23, 0.058, 2.33, 0.054, 0.25, 0.014)
  plate(cap, black, 4.08, 0.045, 2.18, 0.016, 0.245, 0.012)
  const imprint = mesh(cap, new T.PlaneGeometry(3.72, 0.314), markings(), 0, 0.55, 1.24)
  imprint.rotation.x = -0.23
  imprint.renderOrder = 4
  const stabilizers: number[][] = []
  for (const s of [-1, 1]) {
    for (let i = 0; i < 7; i++)
      stabilizers.push([2.19 * s, 0.49, -0.67 + i * 0.091, 0.025, 0.175, 0.029])
  }
  instance(cap, new T.BoxGeometry(), black, stabilizers)
  // The steel springs compress while their lower contacts stay seated.
  const springs = new T.Group()
  put(group, springs, 0, -0.634)
  const coils: T.Mesh[] = []
  for (const x of [-1.42, 0, 1.42]) {
    const large = x === 0
    const r = large ? 0.415 : 0.237
    cylinder(base, chrome, r + 0.108, 0.15, x, -0.609, 0)
    cylinder(base, hot, r + 0.068, 0.024, x, -0.514, 0)
    cylinder(base, black, r + 0.052, 0.068, x, -0.474, 0)
    cylinder(cap, silver, r + 0.038, 0.15, x, -0.062, 0)
    cylinder(cap, dim, r, 0.04, x, -0.155, 0)
    cylinder(cap, interior, r - 0.015, 0.47, x, -0.22, 0)
    cylinder(cap, violet, r * 0.63, 1.06, x, -0.52, 0)
    const coil = new T.CatmullRomCurve3(
      Array.from({ length: 161 }, (_, i) => {
        const a = i * Math.PI * 0.069
        return new T.Vector3(x + r * Math.cos(a), 0.064 + i * 0.0036, r * Math.sin(a))
      }),
    )
    coils.push(mesh(springs, new T.TubeGeometry(coil, 160, large ? 0.044 : 0.032, 7), silver))
    plate(base, glass, r * 2.56, 0.683, r * 2.5, -0.211, 0.103, 0.036, x)
    put(base, light(0x7824ff, large ? 2.68 : 1.38, 0.8), x, -0.125, r + 0.15)
  }
  // Layered contact carrier, gasket, circuit board and fasteners.
  plate(base, chrome, 4.25, 0.094, 2.35, -0.978, 0.234, 0.027)
  plate(base, black, 4.416, 0.106, 2.516, -0.9, 0.267, 0.027)
  plate(base, violet, 4.43, 0.046, 2.53, -0.841, 0.273, 0.014)
  roundedLine(base, hot, 4.426, 2.526, -0.833, 0.272, 0.009)
  plate(base, chrome, 4.49, 0.097, 2.59, -0.775, 0.307, 0.024)
  mesh(
    base,
    shell(
      [
        [4.49, 2.59, -0.785, 0.31],
        [4.52, 2.62, -0.755, 0.32],
        [4.52, 2.62, -0.612, 0.32],
        [4.49, 2.59, -0.59, 0.31],
        [4.36, 2.46, -0.59, 0.26],
      ],
      false,
    ),
    glass,
  )
  plate(base, dark, 4.315, 0.075, 2.415, -0.659, 0.255, 0.019)
  roundedLine(base, violet, 4.3, 2.4, -0.612, 0.25, 0.011)
  const chips: number[][] = [],
    contacts: number[][] = [],
    tracks: number[][] = []
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      cylinder(base, black, 0.13, 0.036, s * 1.91, -0.589, t * 0.958)
      cylinder(base, silver, 0.092, 0.032, s * 1.91, -0.554, t * 0.958, 16)
      cylinder(base, black, 0.051, 0.042, s * 1.91, -0.55, t * 0.958, 6)
      plate(base, chrome, 0.224, 0.76, 0.264, -0.216, 0.042, 0.019, s * 1.926, t * 0.56)
      plate(cap, glass, 0.292, 0.54, 0.292, -0.25, 0.055, 0.02, s * 1.926, t * 0.56)
      for (let i = 0; i < 8; i++) {
        tracks.push([s * (0.3 + i * 0.09), -0.612, t * 0.74, 0.009, 0.01, 0.57])
        contacts.push([s * (0.3 + i * 0.09), -0.597, t * 0.997, 0.047, 0.02, 0.086])
        chips.push([s * (0.2 + i * 0.187), -0.867, t * 1.275, 0.14, 0.099, 0.052])
      }
      for (let i = 0; i < 10; i++) {
        const x = s * (0.13 + i * 0.163)
        chips.push([x, -0.54, t * 0.851, 0.123, 0.11, 0.186])
        contacts.push([x, -0.536, t * 0.975, 0.073, 0.079, 0.058])
        contacts.push([s * 2.214, -0.747, t * (0.12 + i * 0.083), 0.083, 0.084, 0.057])
      }
    }
  }
  instance(base, new T.BoxGeometry(), dark, chips)
  instance(base, new T.BoxGeometry(), brass, contacts)
  instance(base, new T.BoxGeometry(), violet, tracks)
  for (const x of [-1.55, -0.73, 0.19, 0.93, 1.56]) {
    const led = put(cap, light(0x8d32ff, 1.65, 0.59), x, 0.09, 1.32)
    led.scale.y = 0.83
  }
  const edge = put(cap, light(0xb889ff, 1, 0.48), -1.98, 0.135, 1.24)
  edge.scale.y = 0.5
  const flash = put(base, light(0xa979ff, 6, 0), 0, -0.294, 1.44)
  return { group, cap, base, springs, coils, flash }
}
