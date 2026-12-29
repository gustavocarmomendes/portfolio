import { useCallback, useEffect, useRef, useState } from 'react'
import { milestones, sections } from '@/data/profile'
import { ease, lerp, type Timeline } from '@/graphics/route'
import { resumeTime, tourDuration, tourPosition } from '@/graphics/tour'
import type { SceneState } from '@/graphics/types'

function arrive(index: number) {
  const id = sections[index].id
  history.replaceState(null, '', '#' + id)
  document.getElementById(id)?.focus({ preventScroll: true })
}

export function usePlayback(timeline: Timeline, change: (value: Partial<SceneState>) => void) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle')
  const elapsed = useRef<number | null>(null)
  const frame = useRef(0)

  const cancel = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
  }, [])
  const stop = useCallback(() => {
    cancel()
    elapsed.current = null
    setStatus('idle')
  }, [cancel])
  const pause = useCallback(() => {
    cancel()
    if (elapsed.current !== null) setStatus('paused')
  }, [cancel])

  // Only one driver can own the document. A new destination can interrupt a
  // trip at the currently rendered pose, even before the first trip finishes.
  const animate = useCallback(
    (duration: number, draw: (seconds: number) => void, done: () => void) => {
      cancel()
      let last = performance.now()
      let seconds = 0
      function tick(now: number) {
        seconds = Math.min(duration, seconds + Math.max(0, Math.min(64, now - last)) / 1000)
        last = now
        draw(seconds)
        if (seconds < duration) frame.current = requestAnimationFrame(tick)
        else {
          frame.current = 0
          done()
        }
      }
      frame.current = requestAnimationFrame(tick)
    },
    [cancel],
  )

  const play = useCallback(() => {
    if (status === 'playing') return pause()
    timeline.takeControl()
    const start = resumeTime(timeline, elapsed.current ?? 0)
    if (elapsed.current === null) {
      change({ pressed: performance.now() })
      history.replaceState(null, '', '#inicio')
    }
    elapsed.current = start
    setStatus('playing')
    animate(
      tourDuration - start,
      (seconds) => {
        elapsed.current = start + seconds
        timeline.drive(tourPosition(timeline, elapsed.current), true)
      },
      () => {
        arrive(6)
        stop()
      },
    )
  }, [status, pause, timeline, change, animate, stop])

  const travel = useCallback(
    (index: number, phase = 0, enter = false) => {
      pause()
      timeline.takeControl()
      const from = timeline.position
      const distance = Math.abs(timeline.offset(index, phase) - from) / innerHeight
      const duration = enter ? 1.81 : 0.49 + 0.44 * Math.sqrt(distance) + 0.18 * distance
      const delay = enter ? 0.25 : 0
      if (enter) change({ pressed: performance.now() })
      animate(
        duration + delay,
        (seconds) => {
          const fraction = ease((seconds - delay) / duration)
          timeline.drive(lerp(from, timeline.offset(index, phase), fraction))
        },
        () => arrive(index),
      )
    },
    [timeline, change, pause, animate],
  )

  const go = useCallback((index: number) => travel(index), [travel])
  const enter = useCallback(() => travel(1, 0, true), [travel])
  const jump = useCallback((index: number) => travel(2, index / (milestones.length - 1)), [travel])
  const toggleCore = useCallback((open: boolean) => travel(1, open ? 1 : 0), [travel])

  useEffect(() => {
    if (status === 'playing' && document.activeElement?.matches('#inicio button:focus-visible'))
      document.querySelector<HTMLButtonElement>('.playing button')?.focus({ preventScroll: true })
  }, [status])

  useEffect(() => {
    function interrupt(e: PointerEvent) {
      if (e.target instanceof Element && e.target.closest('[data-playback]')) return
      pause()
    }
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') return stop()
      if (e.key === ' ' && e.target instanceof Element && e.target.closest('button')) return
      if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)) pause()
    }
    window.addEventListener('pointerdown', interrupt, { passive: true })
    window.addEventListener('wheel', pause, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      cancel()
      window.removeEventListener('pointerdown', interrupt)
      window.removeEventListener('wheel', pause)
      window.removeEventListener('keydown', key)
    }
  }, [cancel, pause, stop])
  return {
    playing: status === 'playing',
    paused: status === 'paused',
    play,
    stop,
    pause,
    go,
    enter,
    jump,
    toggleCore,
  }
}
