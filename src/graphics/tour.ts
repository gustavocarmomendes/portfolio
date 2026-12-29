import { milestones } from '@/data/profile'
import { layers } from '@/data/stack'
import { corporate, featured } from '@/data/projects'
import { stages } from '@/data/lab'
import { lerp, windowed, type Timeline } from './route'

type Cue = { time: number; section: number; phase: number }
export const projectCount = featured.length + corporate.length

// Times are in seconds. During a hold, moving objects stay live in the scene.
function makeTour() {
  const cues: Cue[] = [{ time: 0, section: 0, phase: 0 }]
  function visit(section: number, phase: number, travel: number, hold: number) {
    const time = cues[cues.length - 1].time + travel
    cues.push({ time, section, phase })
    if (hold) cues.push({ time: time + hold, section, phase })
  }
  function gallery(section: number, count: number, travel: number, hold: number) {
    for (let i = 0; i < count; i++)
      visit(section, i / Math.max(1, count - 1), i === 0 ? 1.9 : travel, hold)
  }
  visit(0, 0, 0.34, 0)
  // The opening story spans both views of the core. Allow time to read
  // each memory while the camera is steady, before its caption fades.
  visit(1, 0, 1.81, 2.4)
  visit(1, 1, 9.2, 2.6)
  gallery(2, milestones.length, 1.7, 9.25)
  gallery(3, layers.length, 1.15, 5)
  gallery(4, projectCount, 0.95, 4.35)
  visit(5, 0, 1.9, 0.9)
  for (let i = 1; i < stages.length; i++)
    visit(5, i / (stages.length - 1), 1.25, i === stages.length - 1 ? 2.1 : 0)
  visit(6, 0, 2.2, 2.4)
  return cues
}

const cues = makeTour()
export const tourDuration = cues[cues.length - 1].time

export function tourPosition(timeline: Timeline, time: number) {
  const next = cues.findIndex((cue) => cue.time > time)
  if (next < 0) return timeline.offset(6)
  const a = cues[next - 1]
  const b = cues[next]
  return lerp(
    timeline.offset(a.section, a.phase),
    timeline.offset(b.section, b.phase),
    windowed(time, a.time, b.time),
  )
}

// Keep the exact reading time on pause. If the visitor scrolled, find the
// corresponding time on the eased path, including reverse seeks and resizes.
export function resumeTime(timeline: Timeline, paused: number) {
  const current = timeline.position
  if (Math.abs(tourPosition(timeline, paused) - current) < 1) return paused
  let low = 0
  let high = tourDuration
  for (let i = 0; i < 20; i++) {
    const mid = (high + low) / 2
    if (tourPosition(timeline, mid) < current - 0.5) low = mid
    else high = mid
  }
  return high
}
