import * as T from 'three'
import { drawing } from './material'
import { instance, mesh, put } from './geometry'
import { sites } from './path'
import { dataStream } from './stream'

function sampler(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function board() {
  const rand = sampler(24855)
  return drawing(2048, 2048, (c) => {
    c.translate(1024, 1024)
    c.scale(1, -1)
    for (let side = 0; side < 4; side++) {
      c.rotate(Math.PI / 2)
      for (let i = 0; i < 74; i++) {
        const start = (i - 37) * 11.4
        const x0 = 40 + rand() * 132 + Math.abs(start) * 0.45
        const pivot = 280 + Math.floor(i / 5) * 14 + Math.abs(start) * 0.46
        const turn = (i > 37 ? 1 : -1) * (36 + Math.floor(i / 6 + 1) * 15)
        const offset = start + turn
        const end = pivot + Math.abs(turn) + 75 + rand() * 416
        const intense = rand() > 0.77
        c.beginPath()
        c.moveTo(x0, start)
        c.lineTo(pivot, start)
        c.lineTo(pivot + Math.abs(turn), offset)
        c.lineTo(end, offset)
        const shade = c.createLinearGradient(x0, start, end, offset)
        const mid = 0.14 + rand() * 0.69
        shade.addColorStop(0, '#58369f')
        shade.addColorStop(mid - 0.1, '#6531b3')
        shade.addColorStop(mid, intense ? '#c0aaff' : '#8552e6')
        shade.addColorStop(mid + 0.1, '#662fb2')
        shade.addColorStop(1, '#381675')
        c.strokeStyle = shade
        c.globalAlpha = intense ? 0.9 : 0.13 + rand() * 0.36
        c.lineWidth = intense ? 1.7 : 0.7 + rand() * 0.94
        if (intense) {
          c.save()
          c.lineWidth = 7
          c.globalAlpha = 0.14
          c.stroke()
          c.restore()
        }
        c.stroke()
        c.fillStyle = intense ? '#e2d4ff' : '#ae75ff'
        c.beginPath()
        c.arc(x0, start, intense ? 3.22 : 1.96, 0, 2 * Math.PI)
        c.fill()
        if (intense) {
          c.beginPath()
          c.arc(end, offset, 3.64, 0, 2 * Math.PI)
          c.fill()
        }
      }
    }
  })
}

// A software WebGL driver often processes every instance, even the ones
// behind the eye. Keep a fixed source buffer and upload only visible ranges.
function visibleInstances(batch: T.InstancedMesh, poses: number[][]) {
  const matrices = batch.instanceMatrix.array.slice()
  const bounds = poses.map(
    ([x, y, z, w, h, d]) => new T.Sphere(new T.Vector3(x, y, z), Math.hypot(w, h, d) * 0.5),
  )
  batch.frustumCulled = false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return (eye: T.Vector3, frustum: T.Frustum) => {
    let size = 0
    const data = batch.instanceMatrix.array
    for (let i = 0; i < bounds.length; i++) {
      const sphere = bounds[i]
      if (
        eye.distanceToSquared(sphere.center) > (24 + sphere.radius) ** 2 ||
        !frustum.intersectsSphere(sphere)
      )
        continue
      const at = i * 16
      for (let j = 0; j < 16; j++) data[size++] = matrices[at + j]
    }
    batch.count = size / 16
    if (size) {
      batch.instanceMatrix.clearUpdateRanges()
      batch.instanceMatrix.addUpdateRange(0, size)
      batch.instanceMatrix.needsUpdate = true
    }
  }
}

// The board and all its component banks live in world space. In particular
// no surface is re-centred on the camera when the active caption changes.
export function environment(scene: T.Scene, isolated: boolean, software: boolean) {
  const clock = { value: 0 },
    power = { value: 0 },
    density = { value: 1 }
  if (isolated) return { clock, power, density, cull: undefined }
  scene.background = new T.Color(0x090911)
  scene.fog = new T.Fog(0x090911, 10.4, 24)
  const world = put(scene, new T.Group())
  const rand = sampler(753)
  const map = board()
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = software ? 1 : 2
  const floor = mesh(
    world,
    new T.PlaneGeometry(120, 110),
    new T.ShaderMaterial({
      uniforms: { clock, power, map: { value: map }, sites: { value: sites } },
      vertexShader: `
      varying vec3 pos;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
      fragmentShader: `
      uniform sampler2D map;
      uniform vec3 sites[9];
      uniform float clock,power;
      varying vec3 pos;
      void main(){
        vec2 cell=pos.xz;
        vec2 tile=cell/16.;
        vec4 pcb=texture2D(map,tile+.5);
        float nearest=1e4;
        for(int i=0;i<9;i++){
          vec2 delta=sites[i].xz-cell;
          nearest=min(nearest,dot(delta,delta));
        }
        vec2 f=abs(fract(cell*.55)-.5);
        vec2 width=fwidth(cell*.55);
        vec2 edges=1.-smoothstep(vec2(.0),max(vec2(.003),width*1.2),.5-f);
        float glow=exp(-nearest*.085);
        float pulse=pow(.5+.5*cos(length(fract(tile+.5)-.5)*65.-clock*1.7),7.);
        float screws=1.-smoothstep(.006,.019+width.x*.3,length(f-.5));
        vec3 color=vec3(.041,.04,.076)+glow*vec3(.081,.026,.16);
        color+=vec3(.102,.084,.18)*(.29*max(edges.x,edges.y)+screws);
        color+=pcb.rgb*pcb.a*(.46+.75*pulse+power*.27);
        color*=.57+.43*smoothstep(0.,1.32,nearest);
        float fog=smoothstep(9.,24.,distance(pos,cameraPosition));
        gl_FragColor=vec4(mix(color,vec3(.036,.035,.067),fog),1.);
      }`,
    }),
    17,
    -1.5,
    -5,
  )
  floor.rotation.x = -Math.PI / 2

  const cases: number[][] = [],
    lids: number[][] = [],
    pins: number[][] = [],
    leds: number[][] = [],
    stripes: number[][] = []
  // Repeated packages, copper pins and memory banks. Large banks leave the
  // central route clear. All five families are instanced, regardless of count.
  for (let i = -10; i <= 31; i++)
    for (let j = -24; j < 17; j++) {
      const x = i * 1.7 + rand() * 0.22,
        z = j * 1.7 + rand() * 0.22
      const near = Math.min(...sites.map((s) => Math.hypot(s.x - x, s.z - z)))
      if (near < 3.04 || rand() < 0.23) continue
      const outer = x < -6 || x > 39 || z < -26 || z > 21
      const tower = outer && rand() < 0.6
      const w = 0.38 + rand() * 1.04,
        d = 0.43 + rand() * 0.99
      const h = tower ? 1 + rand() ** 2 * 9 : 0.053 + rand() ** 3 * (near < 5 ? 0.37 : 1.26)
      const y = -1.5 + h
      cases.push([x, y - h / 2, z, w, h, d])
      lids.push([x, y + 0.01, z, w * 0.92, 0.025, d * 0.92])
      if (tower) {
        for (let r = 0; r < h - 0.34; r += 0.72) {
          if (rand() > 0.41) stripes.push([x, y - r - 0.12, z, w * 1.012, 0.014, d * 1.012])
        }
      } else if (rand() < 0.32) {
        for (let n = -2; n <= 2; n++)
          pins.push([x + n * w * 0.15, y - 0.042, z, w * 0.061, 0.043, d + 0.099])
      }
      if (rand() < 0.48)
        leds.push([x + w * 0.3, y + 0.031, z + d * 0.29, 0.079 + rand() * 0.22, 0.014, 0.032])
    }
  const block = new T.BoxGeometry()
  function metal(tint: number) {
    return new T.MeshPhongMaterial({ color: tint, shininess: 47, specular: 0x584977, flatShading: true })
  }
  const batches: ReturnType<typeof visibleInstances>[] = []
  function bank(material: T.Material, poses: number[][]) {
    const batch = instance(world, block, material, poses)
    if (software) batches.push(visibleInstances(batch, poses))
  }
  bank(metal(0x211f39), cases)
  bank(metal(0x393750), lids)
  bank(metal(0x8b75a2), pins)
  bank(new T.MeshBasicMaterial({ color: 0x9569f1 }), leds)
  bank(new T.MeshBasicMaterial({ color: 0x533196 }), stripes)
  const frustum = new T.Frustum()
  const matrix = new T.Matrix4()
  function cull(camera: T.PerspectiveCamera) {
    frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const filter of batches) filter(camera.position, frustum)
  }
  put(world, new T.HemisphereLight(0xab94ff, 0x644ace, 0.45))
  put(world, new T.DirectionalLight(0xb4a7ff, 1.29), -12, 7, 9)
  put(world, new T.DirectionalLight(0x9365ff, 1.33), 7, 3, -10)
  const coords = new Float32Array((software ? 1000 : 3800) * 3)
  for (let i = 0; i < coords.length; i += 3) {
    coords[i] = rand() * 66 - 15
    coords[i + 1] = rand() ** 2 * 17 - 1
    coords[i + 2] = rand() * 62 - 36
  }
  const stars = new T.BufferGeometry()
  stars.setAttribute('position', new T.BufferAttribute(coords, 3))
  const dust = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    uniforms: { clock, density },
    vertexShader: `
      uniform float clock,density;
      varying float strength;
      void main(){
        vec3 p=position;
        float phase=p.x*5.+p.z;
        p.y+=sin(phase+.51*clock)*.23;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float d=length(mv.xyz);
        gl_PointSize=clamp(density*(1.6+sin(phase)*1.2)*14./max(.1,-mv.z),1.,12.);
        strength=(1.-smoothstep(10.,22.,d))*(.38+.24*sin(phase+clock*.46));
      }`,
    fragmentShader: `
      varying float strength;
      void main(){float a=max(0.,1.-length(gl_PointCoord-.5)*2.);
      gl_FragColor=vec4(.76,.64,1.,a*a*strength);}`,
  })
  put(world, new T.Points(stars, dust))
  dataStream(world, clock, power, software)
  // A soft pool of light beneath each landmark.
  const halo = drawing(128, 128, (c) => {
    const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#e9ddff')
    gradient.addColorStop(0.27, '#8855ff8a')
    gradient.addColorStop(1, '#632cff00')
    c.fillStyle = gradient
    c.fillRect(0, 0, 128, 128)
  })
  const bloom = new T.MeshBasicMaterial({
    map: halo,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const plane = new T.PlaneGeometry(8.6, 8.6)
  for (const s of sites) {
    const glow = mesh(world, plane, bloom, s.x, -1.455, s.z)
    glow.rotation.x = -Math.PI / 2
  }
  return { clock, power, density, cull: software ? cull : undefined }
}
