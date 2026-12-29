import { useEffect, useRef } from 'react'
import type { SceneState, StageHandle } from '@/graphics/types'

import type { Timeline } from '@/graphics/route'
export function World({ state, timeline }: { state: SceneState; timeline: Timeline }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const handle = useRef<StageHandle | null>(null)
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
    handle.current?.update(state)
  }, [state])
  useEffect(() => {
    const node = canvas.current!
    let disposed = false
    function fallback() {
      document.body.classList.remove('webgl')
      document.body.classList.toggle('no-gl', !disposed)
      handle.current?.dispose()
      handle.current = null
    }
    async function setup() {
      try {
        if (!window.WebGL2RenderingContext) return fallback()
        const [{ start }] = await Promise.all([import('@/graphics/stage'), document.fonts.ready])
        if (disposed) return
        handle.current = start(node, latest.current, timeline, () => {
          document.body.classList.remove('no-gl')
          document.body.classList.add('webgl')
        })
      } catch {
        fallback()
      }
    }
    function lost(e: Event) {
      e.preventDefault()
      fallback()
    }
    node.addEventListener('webglcontextlost', lost)
    node.addEventListener('webglcontextrestored', setup)
    void setup()
    return () => {
      disposed = true
      node.removeEventListener('webglcontextlost', lost)
      node.removeEventListener('webglcontextrestored', setup)
      fallback()
    }
  }, [timeline])
  return <canvas className="webgl-stage" ref={canvas} aria-hidden="true" />
}
