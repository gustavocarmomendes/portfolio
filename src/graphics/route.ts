// One source of scroll distances for the camera, the text and the playhead.
// A chapter can be taller than the viewport. Read its overflow before pinning it.
export function sectionsOnPage() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-track]')).map((track) => ({
    track,
    frame: track.querySelector<HTMLElement>('.chapter')!,
    anchor: track.querySelector<HTMLElement>('[data-stage]')!,
  }))
}
export type Track = ReturnType<typeof sectionsOnPage>[number]
export const clamp = (value: number) => Math.max(0, Math.min(1, value))
export function ease(value: number) {
  const v = clamp(value)
  return v * v * (3 - 2 * v)
}
export function windowed(value: number, a: number, b: number) {
  return ease((value - a) / (b - a))
}
export const lerp = (from: number, to: number, f: number) => from + (to - from) * f

// Cache section boundaries. No layout measurement is needed while scrubbing.
export type Route = {
  current: number
  from: number
  next: number
  transition: number
  progress: number
  whole: number
  shot: number
  guided: boolean
}
export const shots = [0, 1, 3, 7, 9, 11, 13] as const
export function createTimeline() {
  let ranges: { start: number; hold: number; screen: number }[] = []
  let max = 0
  const route: Route = {
    current: 0,
    from: 0,
    next: 1,
    transition: 0,
    progress: 0,
    whole: 0,
    shot: 0,
    guided: false,
  }
  const events = new Set<() => void>()
  let height = 1
  let goal = 0,
    y = 0,
    velocity = 0,
    time = 0,
    id = 0
  function sample() {
    if (!ranges.length) return
    const last = ranges.length - 1
    const from = ranges.findLastIndex((r) => r.start <= y + 0.01)
    const i = Math.max(0, from)
    const { start, hold, screen } = ranges[i]
    const n = Math.min(i + 1, last)
    const t = i === last ? 0 : clamp((y - start - hold) / screen)
    const p = hold > 0 ? clamp((y - start) / hold) : 0
    route.current = t < 0.5 ? i : n
    route.from = i
    route.next = n
    route.transition = t
    route.progress = p
    route.whole = y / Math.max(1, max)
    route.shot = shots[i] + Math.max(0, shots[n] - shots[i] - 1) * p + t
    for (const update of events) update()
  }
  function tick(now: number) {
    id = 0
    // Critically damped response to wheel, touch and keyboard scrolling.
    route.guided = false
    const dt = time ? Math.min(0.045, (now - time) * 0.001) : 1 / 60
    time = now
    const k = 15
    const tail = Math.exp(-k * dt)
    // Follow small wheel ticks directly. For a burst or PageDown, advance
    // toward a nearer point so one input can't hurry past the entire key.
    // The proportional part lets the playhead catch up after a long swipe.
    const distance = goal - y
    const horizon = height * 0.22 + Math.abs(distance) * 0.29
    const target = y + Math.max(-horizon, Math.min(horizon, distance))
    const error = y - target
    const delta = (velocity + k * error) * dt
    velocity = (velocity - k * delta) * tail
    y = Math.max(0, Math.min(max, target + (error + delta) * tail))
    if (Math.abs(y - goal) < 0.18 && Math.abs(velocity) < 4) {
      y = goal
      velocity = 0
      time = 0
    } else id = requestAnimationFrame(tick)
    sample()
  }
  function scroll() {
    const next = Math.min(max, Math.max(0, scrollY))
    if (next === goal) return false
    goal = next
    if (!id) id = requestAnimationFrame(tick)
    return true
  }
  function measure(tracks: Track[]) {
    height = innerHeight
    const rects = tracks.map(({ track }) => track.getBoundingClientRect())
    ranges = rects.map((r, i) => {
      const screen = Math.min(height, tracks[i].frame.offsetHeight)
      return { start: Math.round(r.top + scrollY), hold: Math.max(0, r.height - screen), screen }
    })
    max = Math.max(0, document.documentElement.scrollHeight - height)
    // Mobile browser chrome can resize the viewport during a swipe.
    // Keep the damped playhead moving through these layout notifications.
    const tracking = id !== 0
    goal = Math.min(max, Math.max(0, scrollY))
    if (tracking) y = Math.min(y, max)
    else {
      y = goal
      velocity = 0
      time = 0
    }
    sample()
  }
  return {
    route,
    measure,
    scroll,
    get position() {
      return y
    },
    offset(index: number, phase = 0) {
      const range = ranges[index]
      return Math.min(max, range.start + range.hold * phase)
    },
    takeControl() {
      // A link can receive focus and be scrolled into view before its click.
      // Discard that pending event, keeping the visible camera pose as origin.
      cancelAnimationFrame(id)
      id = time = velocity = 0
      goal = Math.min(max, Math.max(0, scrollY))
      if (document.body.classList.contains('no-gl')) y = goal
    },
    // The player and menu already provide eased in-between frames. Send them
    // straight to the same sampler so the camera never trails the pause button.
    drive(position: number, guided = false) {
      const next = Math.min(max, Math.max(0, position))
      if (next === y && route.guided === guided && Math.abs(goal - y) < 0.5) return
      y = next
      if (Math.abs(scrollY - y) >= 0.5) window.scrollTo({ top: y, behavior: 'instant' })
      goal = scrollY
      route.guided = guided
      sample()
    },
    subscribe(fn: () => void) {
      events.add(fn)
      return () => {
        events.delete(fn)
      }
    },
    dispose() {
      cancelAnimationFrame(id)
      id = 0
      time = 0
      route.guided = false
    },
  }
}
export type Timeline = ReturnType<typeof createTimeline>
