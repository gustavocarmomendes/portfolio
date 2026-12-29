import { ChevronDown, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { scenarios, stages, trace } from '@/data/lab'
import type { ChapterProps } from './Chapters'

export function Lab({ lang, state, change }: ChapterProps) {
  const pt = lang === 'pt'
  const [choice, setChoice] = useState(0)
  const [running, setRunning] = useState(false)
  const [invoice, setInvoice] = useState(1)
  const [saved, setSaved] = useState(false)
  const [logs, setLogs] = useState(false)
  const [history, setHistory] = useState<number[]>([])
  const step = state.step
  const timer = useRef<number | undefined>(undefined)
  const selected = state.demo ? 0 : choice
  const scenario = scenarios[selected]
  const entries = state.demo ? trace(0).slice(0, step + 1) : history
  const busy = state.demo ? step !== stages.length - 1 : running

  useEffect(() => () => window.clearTimeout(timer.current), [])
  function reset(next: number) {
    clearTimeout(timer.current)
    setRunning(false)
    setHistory([])
    setChoice(next)
    change({ step: -1, error: false })
    if (next === 0 && saved) setInvoice((i) => i + 1)
    setSaved(next === 1)
  }
  function run(next = choice) {
    if (running) return
    setRunning(true)
    setChoice(next)
    const path = trace(next)
    const config = scenarios[next]
    const duration = 910
    function advance(index: number) {
      const stage = path[index]
      const error = config.failAt >= 0 && stage >= config.failAt
      setHistory(path.slice(0, index + 1))
      change({ step: stage, error })
      if (index + 1 < path.length) {
        timer.current = window.setTimeout(() => advance(index + 1), duration)
      } else {
        if (!error) setSaved(true)
        setRunning(false)
      }
    }
    advance(0)
  }
  const done = step === 5
  const duplicate = done && (state.demo || saved)
  const hint =
    selected === 1
      ? pt
        ? 'A nota de exemplo já está no banco. Tente lançá-la de novo.'
        : 'This sample invoice already exists. Try sending it again.'
      : pt
        ? 'Envie uma nota fictícia e veja o que acontece depois do clique.'
        : 'Send a sample invoice and see what happens after the click.'
  return (
    <div className="lab">
      <p className="subtle">
        {pt ? 'Simulação didática · Dados fictícios' : 'Educational simulation · Fictional data'}
      </p>
      <label className="scenario">
        <span>{pt ? 'Cenário' : 'Scenario'}</span>
        <select value={selected} onChange={(e) => reset(+e.target.value)} disabled={busy}>
          {scenarios.map((s, i) => (
            <option key={i} value={i}>
              {s.title[lang]}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </label>
      <div className="lab-bar">
        <button className="primary" onClick={() => run(duplicate ? 1 : choice)} disabled={busy}>
          <Play size={17} />
          {busy
            ? pt
              ? 'Processando…'
              : 'Processing…'
            : duplicate
              ? pt
                ? 'Reenviar nota'
                : 'Resend invoice'
              : pt
                ? 'Lançar nota'
                : 'Send invoice'}
        </button>
        <button className="secondary" onClick={() => reset(0)}>
          <RotateCcw />
          {busy ? (pt ? 'Cancelar' : 'Cancel') : pt ? 'Nova nota' : 'New invoice'}
        </button>
      </div>
      <div
        className="result"
        data-error={state.error}
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        <div>
          NF-{String(invoice).padStart(3, '0')} <b>/</b>{' '}
          {done
            ? 'HTTP ' + scenario.status
            : step < 0
              ? pt
                ? 'Aguardando'
                : 'Ready'
              : step + 1 + '/6 · ' + stages[step].name[lang]}
        </div>
        <p>{step < 0 ? hint : state.error ? scenario.text[lang] : stages[step].text[lang]}</p>
      </div>
      <button className="text-link" onClick={() => setLogs(!logs)} aria-expanded={logs}>
        {pt ? 'Detalhes técnicos' : 'Technical details'} <ChevronDown />
      </button>
      {logs && (
        <div className="logs">
          {!entries.length && <code>POST /api/invoices · NF-{String(invoice).padStart(3, '0')}</code>}
          {entries.map((i) => (
            <code key={i}>
              {i + 1}.{' '}
              {i === scenario.failAt
                ? scenario.log
                : i === 5
                  ? 'HTTP ' + scenario.status
                  : stages[i].log}
            </code>
          ))}
        </div>
      )}
    </div>
  )
}
