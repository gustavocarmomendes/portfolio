import * as T from 'three'
import { at, sites } from './path'
import { mesh, put } from './geometry'

/** One closed circuit crosses the board beneath the entire camera path.
 * A bundle of strands, light pulses and a travelling signal share its curve. */
export function dataStream(
  world: T.Group,
  clock: { value: number },
  power: { value: number },
  software: boolean,
) {
  const vertices: T.Vector3[] = []
  sites.forEach((s, i) => {
    const next = sites[(i + 1) % sites.length]
    vertices.push(at(s.x, -1.24, s.z))
    const half = s.clone().lerp(next, 0.5)
    half.y = -0.51 + 0.15 * Math.sin(i)
    if (i === 0) half.y = 0.35
    if (i === 3) half.z -= 0.96
    if (i === 8) {
      half.x -= 2.1
      half.y = 0.21
    }
    vertices.push(half)
  })
  const path = new T.CatmullRomCurve3(vertices, true)
  path.arcLengthDivisions = 1500
  const segments = software ? 300 : 720
  const strands = software ? 7 : 13
  const xyz = [],
    uv = [],
    index = []
  const point = new T.Vector3(),
    tangent = new T.Vector3()
  for (let j = 0; j < strands; j++)
    for (let k = 0; k <= segments; k++) {
      const u = k / segments
      path.getPointAt(u, point)
      path.getTangentAt(u, tangent)
      const side = j * (software ? 2 : 1) - 6
      const offset = side * (0.086 + 0.039 * Math.cos(u * 46.2)) + 0.072 * Math.sin(u * 94 + j * 0.6)
      const thick = side === 0 ? 0.026 : software ? 0.017 : j % 3 ? 0.007 : 0.014
      const height = point.y + Math.sin(side * 0.61 + u * 70) * 0.081
      const a = xyz.length / 3
      for (const w of [-thick, thick]) {
        xyz.push(point.x + tangent.z * (offset + w), height, point.z - tangent.x * (offset + w))
        uv.push(u, j)
      }
      if (k !== segments) index.push(a, a + 1, a + 2, a + 1, a + 2, a + 3)
    }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  mesh(
    world,
    geometry,
    new T.ShaderMaterial({
      uniforms: { clock, power },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 vUv;
      varying float fog;
      void main(){
        vUv=uv;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        fog=1.-smoothstep(9.,22.,length(mv.xyz));
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      varying vec2 vUv;
      varying float fog;
      uniform float clock,power;
      void main(){
        float stripe=fract(vUv.x*17.-clock*.95+vUv.y*.146);
        float bead=pow(stripe,14.);
        vec3 colour=mix(vec3(.32,.12,.87),vec3(.94,.76,1.),bead);
        float weight=(.54+bead+power*.32)*fog;
        gl_FragColor=vec4(colour,weight);
      }`,
    }),
  )
  const trace = new T.BufferGeometry()
  const samples = new Float32Array((software ? 840 : 2900) * 3)
  for (let i = 0; i < samples.length; i += 3) {
    path.getPointAt(i / samples.length, point)
    const offset = Math.sin(i * 3.97)
    samples[i] = point.x + offset * 0.73
    samples[i + 1] = point.y + 0.06 + 0.14 * Math.sin(i * 0.37)
    samples[i + 2] = point.z + 0.7 * Math.cos(i * 4.67)
  }
  trace.setAttribute('position', new T.BufferAttribute(samples, 3))
  put(
    world,
    new T.Points(
      trace,
      new T.ShaderMaterial({
        uniforms: { clock, power },
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        vertexShader: `
      uniform float clock,power;
      varying float alpha;
      void main(){
        vec3 p=position;
        float phase=p.x*.92+p.z*.84-clock*2.;
        p.y+=.15*sin(phase);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float pulse=pow(.5+.5*cos(phase),10.);
        gl_PointSize=clamp((1.5+pulse*6.+power*2.)*9./max(.1,-mv.z),1.,14.);
        alpha=(.2+.75*pulse)*(1.-smoothstep(10.,20.,length(mv.xyz)));
      }`,
        fragmentShader: `
      varying float alpha;
      void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(.72,.55,1.,alpha*a*a);}`,
      }),
    ),
  )
}
