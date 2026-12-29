import * as T from 'three'
import { environment } from './environment'
import { studio } from './material'
import { makeKey } from './key'
import type { Module3D, SceneState, StageHandle } from './types'
import { makeModule } from './modules'

import { sections } from '@/data/profile'
import { clamp, ease, windowed, sectionsOnPage, shots, type Timeline } from './route'
import { mounts, cameraRail } from './path'
function release(scene: T.Scene) {
  const disposed = new Set<{ dispose: () => void }>()
  scene.traverse((obj) => {
    if (obj instanceof T.InstancedMesh) disposed.add(obj)
    if (!(
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Points ||
      obj instanceof T.Sprite
    ))
      return
    if (obj.geometry) disposed.add(obj.geometry)
    for (const m of [obj.material].flat()) {
      disposed.add(m)
      if (m.map) disposed.add(m.map)
      if (m.uniforms)
        for (const u of Object.values(m.uniforms) as { value: unknown }[]) {
          if (u.value instanceof T.Texture) disposed.add(u.value)
        }
    }
  })
  disposed.forEach((o) => o.dispose())
}

export function start(
  canvas: HTMLCanvasElement,
  initial: SceneState,
  timeline: Timeline,
  ready: () => void,
): StageHandle {
  // scripts/stills.mjs uses a transparent canvas for the offline WebP images.
  const isolated = document.documentElement.hasAttribute('data-stills')
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    alpha: isolated,
  })
  const gl = renderer.getContext()
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    !isolated &&
    !!info &&
    /swiftshader|llvmpipe|softpipe|basic render driver|\bwarp\b/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    )
  const camera = new T.PerspectiveCamera(44, 1, 0.04, 38)
  const place = cameraRail(camera)
  const scene = new T.Scene()
  const world = environment(scene, isolated, software)
  const tracks = sectionsOnPage()
  const labels = tracks.map(({ anchor }) => anchor.getElementsByClassName('projected'))
  const key = makeKey()
  const anchors = mounts.map((position) => {
    const root = new T.Group()
    root.position.copy(position)
    scene.add(root)
    return root
  })
  anchors[0].add(key.group)
  const models = new Map<number, Module3D>()
  const pointer = new T.Vector2(),
    follow = new T.Vector2(),
    screen = new T.Vector3()
  let state = initial
  let width = 1,
    height = 1,
    quality = 1,
    dpr = 1
  let last = 0,
    born = 0,
    time = 0,
    pressAt = -5000,
    active = -1,
    id = 0
  let wake = 0,
    frames = 0,
    slow = 0,
    shown = false,
    disposed = false
  function renderSoon() {
    if (!id && !document.hidden && !disposed) id = requestAnimationFrame(draw)
    wake = performance.now() + 850
  }
  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    const scale = Math.min(
      devicePixelRatio,
      width <= 850 ? 1.6 : 1.4,
      Math.sqrt((software ? 224000 : 2700000) / (width * height)),
    )
    dpr = scale * quality
    renderer.setDrawingBufferSize(width, height, dpr)
    world.density.value = dpr
    renderSoon()
  }
  function move(e: PointerEvent) {
    if (isolated || e.pointerType !== 'mouse') return
    pointer.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2)
    renderSoon()
  }
  function load(i: number) {
    const cached = models.get(i)
    if (cached) return cached
    const model = makeModule(sections[i].model)
    models.set(i, model)
    anchors[i].add(model.group)
    return model
  }
  // Build ahead of the camera, off the scrolling path. Shared shader variants
  // compile once. Only the first visible landmarks are required on first paint.
  let next = 1,
    timer = 0
  function prepare() {
    if (disposed || next >= anchors.length) return
    if (!models.has(next)) {
      const model = load(next)
      model.group.traverse((child) => {
        if (!(child instanceof T.Mesh || child instanceof T.Sprite)) return
        for (const material of [child.material].flat()) {
          const texture = material.map ?? material.uniforms?.label?.value
          if (texture instanceof T.Texture) renderer.initTexture(texture)
        }
      })
      void renderer.compileAsync(model.group, camera, scene).catch(() => {})
    }
    next++
    timer = window.setTimeout(prepare, 95)
  }
  function updateKey(shot: number, now: number) {
    const opening = windowed(shot, 0.15, 0.51) * (1 - windowed(shot, 0.76, 1.28))
    const plunge = windowed(shot, 0, 0.14) * (1 - windowed(shot, 0.14, 0.32))
    const age = (now - pressAt) / 1000
    const hit =
      age < 0 || age > 1 || isolated
        ? 0
        : clamp(age < 0.19 ? ease(age / 0.19) : Math.exp(-7 * (age - 0.19)) * Math.cos(9 * (age - 0.19)))
    const press = Math.max(hit, plunge)
    const settle = isolated ? 0 : (1 - windowed(shot, 0, 0.25)) * (1 - windowed(now - born, 0, 1500))
    const hover = Math.sin(time * 1.17)
    key.group.rotation.set(
      0.03 + follow.y * 0.016,
      0.075 + 0.071 * Math.sin(time * 0.48) + follow.x * 0.064 - settle * 0.3,
      -0.04,
    )
    key.group.position.y = 0.086 * hover + 0.04 * press
    key.cap.position.y = 0.32 - 0.77 * press + opening * 2.35 + settle * 0.83 + hover * 0.038
    key.base.position.y = -0.27 - opening * 1.45 - settle * 0.61
    key.springs.position.y = -0.904 - opening * 1.45 - settle * 0.61
    key.springs.scale.y = 1.98 - press * 1.27 + hover * 0.064
    key.coils.forEach((coil, i) => {
      coil.position.x = (i - 1) * opening * 0.72
      coil.position.y = -opening * (i === 1 ? 0.75 : 0.115)
      coil.rotation.z = (i - 1) * opening * 0.37
    })
    key.flash.material.opacity = 0.7 * press + 0.29 * opening
    studio.ignition.value = 0.62 * press
    world.power.value = press + opening * 0.4
  }
  function mark(i: number, model: Module3D, opacity: number) {
    if (!model.targets) return
    model.group.updateWorldMatrix(true, true)
    model.targets.forEach((target, j) => {
      const marker = labels[i][j] as HTMLElement | undefined
      if (!marker) return
      target.getWorldPosition(screen).project(camera)
      marker.hidden =
        target.parent?.parent?.visible === false ||
        opacity < 0.04 ||
        screen.z > 1 ||
        Math.abs(screen.x) > 1.02
      if (marker.hidden) return
      marker.style.transform =
        'translate3d(' +
        (((1 + screen.x) * width) / 2).toFixed(2) +
        'px,' +
        (((1 - screen.y) * height) / 2).toFixed(2) +
        'px,0) translate(-50%,-50%)'
    })
  }

  function draw(now: number) {
    id = 0
    if (disposed || document.hidden) return
    const moving = now < wake
    const elapsed = now - last
    if (!moving && elapsed < 32 && !isolated) {
      id = requestAnimationFrame(draw)
      return
    }
    const dt = Math.min(0.067, elapsed / 1000)
    if (!born) born = now
    last = now
    if (!isolated) time += dt
    const route = timeline.route
    const { current, from, transition } = route
    const shot = isolated ? [0, 1, 3 + state.milestone, 7.5, 9.5, 11.5, 13][current] : route.shot
    if (current !== active) {
      if (active >= 0) tracks[active].anchor.removeAttribute('data-active-model')
      active = current
      tracks[active].anchor.setAttribute('data-active-model', '')
    }
    if (!isolated) follow.lerp(pointer, 1 - Math.exp(-dt * 4))
    place(shot, width, height, follow)
    if (isolated) camera.clearViewOffset()
    world.cull?.(camera)
    studio.lightShift.value.copy(follow)
    world.clock.value = time
    updateKey(shot, now)
    // Spatial culling only beyond the far end of the fog. No chapter switch
    // can retire a mesh in the field of view or move the surrounding world.
    for (let i = 0; i < anchors.length; i++) {
      const distance = camera.position.distanceToSquared(mounts[i])
      const near = i === 2 ? shot >= 0.1 && shot < 11 : distance < 28 ** 2
      const anchor = anchors[i]
      anchor.visible = isolated ? i === current : near
      if (!anchor.visible || i === 0) continue
      if (!models.has(i) && Math.abs(i - current) > 1 && i !== current) {
        if (distance > 17 ** 2 || i === 2) continue
      }
      const model = load(i)
      const progress = i < from ? 1 : i === from ? route.progress : 0
      model.frame(state, time, isolated ? 1 : dt, {
        progress,
        approach: isolated ? 0 : 1 - windowed(shot, shots[i] - 0.88, shots[i]),
        isolated,
        eye: camera.position,
      })
      if (!isolated && i === current)
        mark(
          i,
          model,
          current === from ? 1 - windowed(transition, 0.06, 0.32) : windowed(transition, 0.7, 0.94),
        )
    }
    renderer.render(scene, camera)
    if (!shown) {
      shown = true
      ready()
      timer = window.setTimeout(prepare, 38)
    }
    if (!isolated && moving && now - born > 950 && elapsed < 600) {
      if (elapsed > 30) slow++
      if (++frames >= 18) {
        if (slow >= 11 && quality > (software ? 0.9 : 0.64)) {
          quality *= 0.85
          resize()
        }
        slow = frames = 0
      }
    }
    if (!isolated && (!state.expanded || moving) && !id) id = requestAnimationFrame(draw)
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const unsubscribe = timeline.subscribe(renderSoon)
  document.addEventListener('visibilitychange', renderSoon)
  window.addEventListener('pointermove', move, { passive: true })
  resize()
  return {
    update(data) {
      if (data.pressed > state.pressed) pressAt = performance.now()
      state = data
      renderSoon()
    },
    dispose() {
      disposed = true
      unsubscribe()
      clearTimeout(timer)
      observer.disconnect()
      cancelAnimationFrame(id)
      document.removeEventListener('visibilitychange', renderSoon)
      window.removeEventListener('pointermove', move)
      release(scene)
      renderer.dispose()
    },
  }
}
