import * as T from 'three'

export function put<O extends T.Object3D>(parent: T.Object3D, object: O, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z)
  parent.add(object)
  return object
}
export function mesh(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  x = 0,
  y = 0,
  z = 0,
) {
  return put(parent, new T.Mesh(geometry, material), x, y, z)
}
export type Profile = [width: number, depth: number, height: number, corner: number][]
export function ring(w: number, d: number, y: number, r: number, segments = 12) {
  const points: T.Vector3[] = []
  for (let j = 0; j < 4; j++) {
    const cx = (j === 0 || j === 3 ? 1 : -1) * (w / 2 - r)
    const cz = (j < 2 ? 1 : -1) * (d / 2 - r)
    for (let i = 0; i <= segments; i++) {
      const a = ((j + i / segments) * Math.PI) / 2
      points.push(new T.Vector3(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r))
    }
  }
  return points
}

/** Lathe-like rectangular cross sections give a continuous molded bevel. */
export function shell(profile: Profile, cap = true, segments = 12) {
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = []
  const [width, depth] = profile[profile.length - 1]
  const count = 4 * (segments + 1)
  profile.forEach(([w, d, y, r], row) => {
    const points = ring(w, d, y, r, segments)
    for (let i = 0; i < count; i++) {
      const { x, z } = points[i]
      positions.push(x, y, z)
      uvs.push(0.5 + x / width, 0.5 - z / depth)
      if (row === 0) continue
      const a = row * count + i,
        b = row * count + ((i + 1) % count)
      indices.push(a - count, a, b, b, b - count, a - count)
    }
  })
  if (cap) {
    for (const end of [0, 1]) {
      const start = end ? count * (profile.length - 1) : 0
      const center = positions.length / 3
      positions.push(0, profile[end ? profile.length - 1 : 0][2], 0)
      uvs.push(0.5, 0.5)
      for (let i = 0; i < count; i++) {
        const a = start + i,
          b = start + ((i + 1) % count)
        if (end) indices.push(center, b, a)
        else indices.push(center, a, b)
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function plate(
  parent: T.Object3D,
  material: T.Material,
  w: number,
  h: number,
  d: number,
  y: number,
  r = 0.14,
  b = 0.025,
  x = 0,
  z = 0,
) {
  const bottom = -h / 2,
    top = h / 2
  const geo = shell(
    [
      [w - 2 * b, d - 2 * b, bottom, r - b],
      [w - b * 0.48, d - b * 0.48, bottom + b * 0.25, r - b * 0.24],
      [w, d, bottom + b, r],
      [w, d, top - b, r],
      [w - b * 0.48, d - b * 0.48, top - b * 0.25, r - b * 0.24],
      [w - 2 * b, d - 2 * b, top, r - b],
      [w - 2.1 * b, d - 2.1 * b, top, r - b * 1.05],
    ],
    true,
    6,
  )
  return mesh(parent, geo, material, x, y, z)
}
export function strip(
  parent: T.Object3D,
  mat: T.Material,
  points: T.Vector3[],
  radius = 0.01,
  closed = false,
  segments = points.length * 2,
) {
  const path = new T.CurvePath<T.Vector3>()
  for (let i = 1; i < points.length; i++) path.add(new T.LineCurve3(points[i - 1], points[i]))
  if (closed) path.add(new T.LineCurve3(points[points.length - 1], points[0]))
  return mesh(parent, new T.TubeGeometry(path, segments, radius, 6, closed), mat)
}
export function cylinder(
  parent: T.Object3D,
  mat: T.Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
  n = 32,
) {
  return mesh(parent, new T.CylinderGeometry(r, r, h, n), mat, x, y, z)
}
export function roundedLine(
  parent: T.Object3D,
  material: T.Material,
  w: number,
  d: number,
  y: number,
  r: number,
  thickness: number,
) {
  // Sweep a circular profile around the four corners. A straight edge needs
  // just its two endpoints, no matter how long the edge is.
  const profile: Profile = []
  for (let i = 0; i <= 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 2
    const offset = thickness * Math.cos(a)
    profile.push([w + 2 * offset, d + 2 * offset, y + thickness * Math.sin(a), r + offset])
  }
  return mesh(parent, shell(profile, false, 9), material)
}
export function instance(
  parent: T.Object3D,
  geometry: T.BufferGeometry,
  material: T.Material,
  poses: number[][],
) {
  const instanced = new T.InstancedMesh(geometry, material, poses.length)
  const o = new T.Object3D()
  poses.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0], i) => {
    o.position.set(x, y, z)
    o.scale.set(sx, sy, sz)
    o.rotation.y = ry
    o.updateMatrix()
    instanced.setMatrixAt(i, o.matrix)
  })
  return put(parent, instanced)
}
