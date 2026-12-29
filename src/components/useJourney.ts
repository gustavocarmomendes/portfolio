import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { layers } from '@/data/stack'
import { corporate, featured } from '@/data/projects'
import { milestones } from '@/data/profile'
import type { SceneState } from '@/graphics/types'
import { createTimeline, sectionsOnPage, windowed } from '@/graphics/route'
import { projectCount } from '@/graphics/tour'
import { stages } from '@/data/lab'
import { usePlayback } from './usePlayback'

export function useJourney(
  resume: boolean,
  change: (value: Partial<SceneState>) => void,
  work: boolean,
) {
  const timeline = useMemo(() => createTimeline(), [])
  const [current, setCurrent] = useState(0)
  const playback = usePlayback(timeline, change)
  const { pause } = playback
  const [preview, setPreview] = useState(-1)
  const gallerySize = useEffectEvent(() => (work ? corporate : featured).length)

  useEffect(() => {
    if (resume) return
    const tracks = sectionsOnPage()
    const wrapper = document.querySelector<HTMLElement>('.portfolio')!
    let previous = '',
      selected = 0
    const meter = wrapper.querySelector<HTMLElement>('.progress i')
    const captions = tracks.map((t) => t.frame)
    const memory = captions[2].querySelector<HTMLElement>('.memories')!
    function update() {
      const { current, from, next, progress, transition, whole, guided } = timeline.route
      if (meter) meter.style.transform = 'scaleX(' + (0.032 + 0.968 * whole) + ')'
      const departing = 1 - windowed(transition, 0.055, 0.365)
      const arriving = windowed(transition, 0.628, 0.94)
      for (let i = 0; i < tracks.length; i++) {
        const alpha = i === from ? departing : i === next ? arriving : 0
        const sheet = captions[i]
        if (alpha === 0 && sheet.hasAttribute('data-hidden')) continue
        sheet.toggleAttribute('data-hidden', alpha === 0)
        sheet.toggleAttribute('data-outgoing', alpha < 0.24)
        sheet.style.setProperty('--visibility', String(alpha))
        sheet.style.setProperty('--drift', (1 - alpha) * (i === from ? -28 : 28) + 'px')
      }
      const phase = current === from ? progress : 0
      const steps = [
        1,
        2,
        milestones.length,
        layers.length,
        guided ? projectCount : gallerySize(),
        guided ? stages.length : 1,
        1,
      ][current]
      const cursor = phase * (steps - 1)
      // Prevent repeated changes at a boundary if the next description wraps.
      const retain =
        previous.startsWith(current + '-') && current >= 3 && Math.abs(cursor - selected) < 0.57
      const at = retain ? selected : Math.round(cursor)
      if (current === 2) {
        // The caption travels with its landmark, including when scrubbing back.
        const fade = windowed(Math.abs(cursor - at), 0.24, 0.5)
        memory.style.setProperty('--caption', String(1 - fade))
        memory.style.setProperty('--offset', 20 * fade * Math.sign(at - cursor) + 'px')
      }
      const mark = current + '-' + at + (guided ? '-tour' : '')
      if (previous !== mark) {
        setCurrent(current)
        previous = mark
        selected = at
        if (current === 1) change({ exploded: at === 1 })
        if (current === 2) change({ milestone: at })
        if (current === 3) change({ technology: at, tool: 0 })
        if (current === 4) {
          if (guided) {
            const corporate = at >= featured.length
            change({ corporate, project: corporate ? at - featured.length : at })
          } else change({ project: at })
        }
        setPreview(guided && current === 5 ? at : -1)
      }
      tracks[current].frame.style.setProperty('--phase', String(phase))
    }
    function measure() {
      timeline.measure(tracks)
    }
    function scroll() {
      // Also catch a dragged scrollbar or assistive scroll commands.
      if (timeline.scroll()) pause()
    }
    const observer = new ResizeObserver(measure)
    tracks.forEach((t) => observer.observe(t.track))
    const unsubscribe = timeline.subscribe(update)
    measure()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      unsubscribe()
      observer.disconnect()
      timeline.dispose()
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
    }
  }, [resume, change, pause, timeline])

  return {
    ...playback,
    current,
    timeline,
    preview: playback.playing || playback.paused ? preview : -1,
    clearPreview: () => setPreview(-1),
  }
}
