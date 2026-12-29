import {
  ArrowUpRight,
  Box,
  Check,
  ChevronDown,
  Download,
  FileText,
  Mail,
  Menu,
  X,
  Pause,
  Play,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { asset, github, type Locale, person, sections } from '@/data/profile'

export function Logo() {
  return (
    <svg viewBox="0 0 73 36" aria-label="GM" className="logo" role="img">
      <path
        fill="currentColor"
        d="M11 2H37L33 9H15L8 22.5 10.5 27H22L25.5 20H16L19.3 14H36L26 34H6L0 23ZM40 2H47L49 18L64 2H72L63.5 34H55.5L60.6 15L47.6 29H43.5L41.5 15L32.4 34H24.5Z"
      />
    </svg>
  )
}
function Github() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .7a11.55 11.55 0 0 0-3.65 22.51c.58.1.79-.25.79-.55v-2.13c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.04-.72.08-.71.08-.71 1.16.08 1.77 1.2 1.77 1.2 1.04 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.57-.29-5.28-1.29-5.28-5.71 0-1.27.45-2.3 1.19-3.11-.12-.29-.52-1.48.11-3.07 0 0 .97-.31 3.18 1.18a11.2 11.2 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.78.11 3.07.74.81 1.19 1.84 1.19 3.11 0 4.44-2.71 5.41-5.29 5.7.42.36.79 1.06.79 2.14v3.18c0 .31.21.66.8.55A11.55 11.55 0 0 0 12 .7Z" />
    </svg>
  )
}
function Linkedin() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M3.5 1.5h17a2 2 0 0 1 2 2v17a2 2 0 0 1-2 2h-17a2 2 0 0 1-2-2v-17a2 2 0 0 1 2-2Zm3.1 6.3a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Zm-1.55 11.5h3.1V9.1h-3.1Zm5.05 0h3.12v-5c0-1.35.25-2.61 1.93-2.61 1.67 0 1.69 1.52 1.69 2.7v4.91h3.13v-5.54c0-2.72-.58-4.88-3.88-4.88-1.61 0-2.69.88-3.13 1.73V9.1H10.1Z"
      />
    </svg>
  )
}
export function Links({ lang, full = false }: { lang: Locale; full?: boolean }) {
  return (
    <div className="links">
      <a href={github} target="_blank" rel="noreferrer">
        <Github />
        GitHub
      </a>
      <a href={person.linkedin} target="_blank" rel="noreferrer">
        <Linkedin />
        LinkedIn
      </a>
      {full && person.email && (
        <a href={'mailto:' + person.email}>
          <Mail />
          {person.email}
        </a>
      )}
      {full &&
        person.extraLinks.map((l) => (
          <a key={l.url} href={l.url} target="_blank" rel="noreferrer">
            {l.label}
            <ArrowUpRight />
          </a>
        ))}
      <a className="download" href={asset(person.resume[lang])} download>
        <Download />
        {lang === 'pt' ? 'Baixar currículo' : 'Download CV'}
      </a>
    </div>
  )
}

type NavProps = {
  lang: Locale
  resume: boolean
  current: number
  changeMode: (to: boolean) => void
  go: (index: number) => void
}
export function Header({ lang, resume, current, changeMode, go }: NavProps) {
  const [open, setOpen] = useState(false)
  const pt = lang === 'pt'
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [open])
  return (
    <header
      className={'mast' + (open ? ' menu-open' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <a
        className="brand"
        aria-label={person.name + ' · ' + sections[0].label[lang]}
        href="#inicio"
        onClick={(e) => {
          e.preventDefault()
          go(0)
          setOpen(false)
        }}
      >
        <Logo />
      </a>
      <div className="modes" role="group" aria-label={pt ? 'Visualização' : 'View'}>
        {[false, true].map((cv) => (
          <button
            key={String(cv)}
            aria-pressed={cv === resume}
            onClick={() => {
              changeMode(cv)
              setOpen(false)
            }}
          >
            {cv ? <FileText /> : <Box />}
            {cv ? (pt ? 'Currículo' : 'Résumé') : pt ? 'Experiência' : 'Experience'}
          </button>
        ))}
      </div>
      {!resume && (
        <>
          <button
            ref={button}
            aria-label="Menu"
            className="menu"
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav id="nav" aria-label={pt ? 'Navegação principal' : 'Main navigation'}>
            {sections.map(({ id, label }, i) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={current === i ? 'location' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  setOpen(false)
                  go(i)
                }}
              >
                {label[lang]}
              </a>
            ))}
          </nav>
        </>
      )}
    </header>
  )
}

export function Footer({
  lang,
  swap,
  current,
  resume,
  go,
  player,
}: {
  player: {
    playing: boolean
    paused: boolean
    stop: () => void
    play: () => void
  }
  lang: Locale
  swap: (l: Locale) => void
  current: number
  resume: boolean
  go: (i: number) => void
}) {
  const pt = lang === 'pt'
  const [choices, setChoices] = useState(false)
  return (
    <footer className="dock">
      {!resume && (
        <>
          <div className="progress" aria-label={sections[current].label[lang]}>
            <span>0{current + 1}</span>
            <div>
              <i />
            </div>
            0{sections.length}
          </div>
          {player.playing || player.paused ? (
            <div data-playback className="playing">
              <button onClick={player.play}>
                {player.playing ? (
                  <Pause size={15} fill="currentColor" />
                ) : (
                  <Play size={15} fill="currentColor" />
                )}
                {player.playing ? (pt ? 'Pausar' : 'Pause') : pt ? 'Continuar' : 'Resume'}
              </button>
              <button onClick={player.stop} aria-label={pt ? 'Encerrar reprodução' : 'Stop playback'}>
                <X size={16} />
              </button>
            </div>
          ) : (
            <button className="scroll-hint" onClick={() => go((current + 1) % sections.length)}>
              <span className="mouse" />
              {current === 6
                ? pt
                  ? 'Voltar ao início'
                  : 'Back to top'
                : pt
                  ? 'Role para explorar'
                  : 'Scroll to explore'}
            </button>
          )}
        </>
      )}
      <div
        className="language"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setChoices(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setChoices(false)
        }}
      >
        <button
          aria-label={pt ? 'Idioma' : 'Language'}
          aria-expanded={choices}
          onClick={() => setChoices(!choices)}
        >
          {lang.toUpperCase()}
          <ChevronDown size={14} />
        </button>
        {choices && (
          <div>
            {(['pt', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => {
                  swap(l)
                  setChoices(false)
                }}
              >
                {l === 'pt' ? 'Português' : 'English'}
                {lang === l && <Check size={14} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </footer>
  )
}
