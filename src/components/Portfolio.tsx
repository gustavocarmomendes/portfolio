'use client'
import { useCallback, useEffect, useState } from 'react'
import { CodeXml, CornerDownLeft, Pause, Play, RotateCcw } from 'lucide-react'
import { asset, intro, type Locale, person, sections } from '@/data/profile'
import { Footer, Header, Links } from './Controls'
import { World } from './World'
import { useJourney } from './useJourney'
import { Chapter, Resume } from './Chapters'
import type { SceneState } from '@/graphics/types'

const names = person.name.split(' ')
const initial: SceneState = {
  technology: 0,
  tool: 0,
  project: 0,
  corporate: false,
  expanded: false,
  milestone: 0,
  step: -1,
  error: false,
  exploded: false,
  pressed: 0,
}
export function Portfolio() {
  const [lang, swap] = useState<Locale>('pt')
  const [resume, setResume] = useState(false)
  const [run, setRun] = useState(0)
  const [state, setState] = useState(initial)
  const change = useCallback(
    (update: Partial<SceneState>) => setState((old) => ({ ...old, ...update })),
    [],
  )
  const pt = lang === 'pt'
  const {
    current,
    playing,
    paused,
    stop,
    play,
    jump,
    toggleCore,
    enter,
    timeline,
    go,
    preview,
    clearPreview,
  } = useJourney(resume, change, state.corporate)

  useEffect(() => {
    function sync() {
      const params = new URLSearchParams(location.search)
      const cv = params.get('modo') === 'curriculo'
      setResume(cv)
      swap(params.get('lang') === 'en' ? 'en' : 'pt')
      if (!cv && location.hash)
        requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('popstate', sync)
    }
  }, [])
  useEffect(() => {
    document.documentElement.lang = pt ? 'pt-BR' : 'en'
  }, [pt])
  useEffect(() => {
    window.addEventListener('popstate', stop)
    return () => window.removeEventListener('popstate', stop)
  }, [stop])

  function changeMode(cv: boolean) {
    if (resume === cv) return
    stop()
    change({ step: -1, error: false, expanded: false })
    setResume(cv)
    const url = new URL(location.href)
    url.hash = ''
    if (cv) url.searchParams.set('modo', 'curriculo')
    else url.searchParams.delete('modo')
    history.pushState(null, '', url)
    window.scrollTo({ top: 0, behavior: 'instant' })
    requestAnimationFrame(() => document.querySelector('main')?.focus({ preventScroll: true }))
  }
  function switchLanguage(l: Locale) {
    const url = new URL(location.href)
    if (l === 'en') url.searchParams.set('lang', l)
    else url.searchParams.delete('lang')
    history.replaceState(null, '', url)
    swap(l)
  }
  // The automated example never submits the visitor's own Lab form.
  const display = preview < 0 ? state : { ...state, demo: true, step: preview, error: false }
  function interact(update: Partial<SceneState>) {
    if (update.step !== undefined) clearPreview()
    change(update)
  }
  function navigate(index: number) {
    if (resume) window.scrollTo({ top: 0, behavior: 'smooth' })
    else go(index)
  }
  useEffect(() => {
    if (resume || current !== 0) return
    function keydown(e: KeyboardEvent) {
      if (e.key !== 'Enter' || e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
        return
      if ((e.target as Element)?.closest('button,a,input,select,textarea,summary,[contenteditable]'))
        return
      e.preventDefault()
      enter()
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [resume, current, enter])

  return (
    <div className={resume ? 'portfolio resume-mode' : 'portfolio'} data-current={current}>
      <a className="skip" href="#conteudo">
        {pt ? 'Pular para o conteúdo' : 'Skip to content'}
      </a>
      <Header lang={lang} resume={resume} current={current} changeMode={changeMode} go={navigate} />
      {!resume && <World timeline={timeline} state={display} />}
      <main id="conteudo" tabIndex={-1}>
        {resume ? (
          <Resume lang={lang} />
        ) : (
          sections.map(({ id, label, model }, i) => (
            <section key={id} data-track={model} id={id} aria-label={label[lang]} tabIndex={-1}>
              <div className={'chapter scene-' + i}>
                {i === 0 || i === 6 ? (
                  <>
                    <div className="copy">
                      <p className="kicker">
                        <i />
                        {i === 0 ? person.role[lang] : label[lang]}
                      </p>
                      {i === 0 ? (
                        <>
                          <h1 className="signature" aria-label={person.name}>
                            <span>{names[0]}</span>{' '}
                            <span>
                              {names.at(-1)}
                              <em>.</em>
                            </span>
                          </h1>
                          <p className="intro">{intro[lang]}</p>
                          <div className="actions">
                            <button className="primary" data-playback onClick={play}>
                              {playing ? (
                                <Pause className="play-icon" fill="currentColor" />
                              ) : (
                                <Play className="play-icon" fill="currentColor" />
                              )}
                              {playing
                                ? pt
                                  ? 'Pausar história'
                                  : 'Pause story'
                                : paused
                                  ? pt
                                    ? 'Continuar história'
                                    : 'Resume story'
                                  : pt
                                    ? 'Assistir à história'
                                    : 'Play my story'}
                            </button>
                            <a
                              className="secondary"
                              href="#projetos"
                              onClick={(e) => {
                                e.preventDefault()
                                go(4)
                              }}
                            >
                              <CodeXml />
                              {pt ? 'Ver projetos' : 'View projects'}
                            </a>
                          </div>
                          <Links lang={lang} />
                        </>
                      ) : (
                        <>
                          <h2>
                            {pt ? 'Vamos conversar' : 'Get in touch'}
                            <em>{pt ? '?' : '.'}</em>
                          </h2>
                          <p className="role">
                            <b>{person.name}</b>
                            <span />
                            <b>{person.city[lang]}</b>
                          </p>
                          <Links lang={lang} full />
                          <button
                            className="secondary"
                            onClick={() => {
                              stop()
                              setRun((n) => n + 1)
                              setState(initial)
                              go(0)
                            }}
                          >
                            <RotateCcw />
                            {pt ? 'Reiniciar experiência' : 'Restart experience'}
                          </button>
                        </>
                      )}
                    </div>
                    <div data-stage={i} className="stage key-stage">
                      <div
                        className="fallback"
                        style={{ backgroundImage: 'url("' + asset('scenes/enter.webp') + '")' }}
                      />
                      <button
                        className="key-action"
                        onClick={() => (i === 0 ? enter() : go(0))}
                        aria-label={
                          i === 0
                            ? pt
                              ? 'Pressionar tecla Enter'
                              : 'Press Enter key'
                            : pt
                              ? 'Voltar ao início'
                              : 'Back to top'
                        }
                      >
                        {i === 0 && (
                          <span>
                            {pt ? 'Pressione' : 'Press'}{' '}
                            <kbd>
                              Enter <CornerDownLeft size={13} />
                            </kbd>
                          </span>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <Chapter
                    i={i}
                    lang={lang}
                    state={display}
                    change={interact}
                    run={run}
                    jump={jump}
                    toggleCore={toggleCore}
                  />
                )}
              </div>
            </section>
          ))
        )}
      </main>
      <Footer
        lang={lang}
        swap={switchLanguage}
        current={current}
        resume={resume}
        go={go}
        player={{ playing, paused, stop, play }}
      />
    </div>
  )
}
