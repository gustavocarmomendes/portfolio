import { ArrowRight, ArrowUpRight, ExternalLink, X } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { asset, github, type Locale, person } from '@/data/profile'
import { corporate, featured } from '@/data/projects'
import type { ChapterProps } from './Chapters'

type Repository = {
  name: string
  language?: string
  homepage?: string
  updated_at: string
  fork: boolean
  archived: boolean
}

function useRepos() {
  const [repos, setRepos] = useState<Repository[]>([])
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const response = await fetch(
          'https://api.github.com/users/' + person.github + '/repos?per_page=100&sort=updated',
          {
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6200)]),
          },
        )
        if (!response.ok) return
        const result: Repository[] = await response.json()
        if (!controller.signal.aborted && Array.isArray(result))
          setRepos(result.filter((r) => !r.fork && !r.archived))
      } catch {
        /* Spotlight entries include offline copies of all essential information. */
      }
    }
    void load()
    return () => controller.abort()
  }, [])
  return repos
}

function ProjectDetail({
  index,
  lang,
  close,
  repo,
}: {
  index: number
  lang: Locale
  close: () => void
  repo?: Repository
}) {
  const dlg = useRef<HTMLDialogElement>(null)
  const project = featured[index]
  const demo = project.demo || repo?.homepage
  const pt = lang === 'pt'
  useEffect(() => {
    const dialog = dlg.current!
    dialog.showModal()
    return () => {
      dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={dlg}
      className="project-modal"
      aria-labelledby="project-name"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dlg.current) close()
      }}
    >
      <article>
        <button className="close" aria-label={pt ? 'Fechar' : 'Close'} onClick={close}>
          <X size={20} />
        </button>
        <div className="preview">
          <Image
            width={850}
            height={560}
            alt={pt ? 'Tela de ' + project.title.pt : 'Screenshot of ' + project.title.en}
            src={asset('projects/' + project.image)}
          />
        </div>
        <div className="story">
          <p className="kicker">
            <i />
            {pt ? 'Projeto pessoal' : 'Personal project'} / 0{index + 1}
          </p>
          <h3 id="project-name">{project.title[lang]}</h3>
          <p>{project.description[lang]}</p>
          {(
            [
              ['problem', pt ? 'Problema' : 'Problem'],
              ['solution', pt ? 'Solução' : 'Solution'],
              ['decision', pt ? 'Decisão técnica' : 'Technical decision'],
            ] as const
          ).map(([field, title]) => (
            <div key={field}>
              <h4>{title}</h4>
              <p>{project[field][lang]}</p>
            </div>
          ))}
          <div className="tools">
            {project.stack.map((tool) => (
              <span key={tool}>{tool}</span>
            ))}
          </div>
          <div className="story-links">
            <a className="text-link" href={github + '/' + project.repo} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
            {demo?.startsWith('https://') && (
              <a className="text-link" href={demo} target="_blank" rel="noreferrer">
                Demo <ExternalLink />
              </a>
            )}
          </div>
          {repo?.updated_at && (
            <small>
              {pt ? 'Atualização no GitHub' : 'Updated on GitHub'} ·{' '}
              {new Date(repo.updated_at).toLocaleDateString(pt ? 'pt-BR' : 'en-US')}
            </small>
          )}
        </div>
      </article>
    </dialog>
  )
}

export function Projects({ lang, state, change }: ChapterProps) {
  const repos = useRepos()
  const pt = lang === 'pt'
  const work = state.corporate
  const entries = work ? corporate : featured
  const index = state.project
  const selected = entries[index]
  const extra = repos.filter(
    (r) =>
      !featured.some((p) => p.repo === r.name) && r.name !== person.github && r.name !== 'portfolio',
  )
  const [more, setMore] = useState(false)

  return (
    <>
      <div className="switch">
        {[false, true].map((isWork) => (
          <button
            key={String(isWork)}
            aria-pressed={isWork === work}
            onClick={() => {
              setMore(false)
              change({ corporate: isWork, project: 0, expanded: false })
            }}
          >
            {isWork ? (pt ? 'Corporativos' : 'Enterprise') : pt ? 'Pessoais' : 'Personal'}
          </button>
        ))}
      </div>
      <div className="project-list">
        {entries.map((entry, i) => (
          <button
            key={entry.title.pt}
            aria-pressed={index === i}
            onClick={() => change({ project: i, expanded: !work && index === i })}
          >
            <small>0{i + 1}</small>
            {entry.title[lang]}
            <ArrowRight size={19} />
          </button>
        ))}
      </div>
      <div className="selection" aria-live="polite">
        <p key={selected.title.pt}>{selected.description[lang]}</p>
        {work ? (
          <>
            <div className="flow">
              {corporate[index].flow.map((item, i) => (
                <span key={i}>
                  {i > 0 && <ArrowRight size={15} />}
                  {item[lang]}
                </span>
              ))}
            </div>
            <small>
              {pt
                ? 'Fluxo ilustrativo. Os detalhes internos são confidenciais.'
                : 'Illustrative flow. Internal details are confidential.'}
            </small>
          </>
        ) : (
          <>
            <button className="text-link" onClick={() => change({ expanded: true })}>
              {pt ? 'Ver detalhes' : 'View details'} <ArrowUpRight />
            </button>
            {extra.length > 0 ? (
              <button className="text-link more" aria-expanded={more} onClick={() => setMore(!more)}>
                {more ? (pt ? 'Ocultar' : 'Hide') : pt ? 'Outros repositórios' : 'Other repositories'}
              </button>
            ) : (
              <a
                className="text-link more"
                href={github + '?tab=repositories'}
                target="_blank"
                rel="noreferrer"
              >
                GitHub <ArrowUpRight />
              </a>
            )}
          </>
        )}
      </div>
      {!work && more && (
        <div className="repos">
          {extra.map((r) => (
            <a
              key={r.name}
              href={github + '/' + encodeURIComponent(r.name)}
              target="_blank"
              rel="noreferrer"
            >
              {r.name} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      )}
      {!work && state.expanded && (
        <ProjectDetail
          lang={lang}
          index={index}
          close={() => change({ expanded: false })}
          repo={repos.find((r) => r.name === featured[index].repo)}
        />
      )}
    </>
  )
}

export function ProjectIndex({ lang }: { lang: Locale }) {
  const [selected, setSelected] = useState(-1)
  return (
    <>
      {featured.map((entry, i) => (
        <button className="cv-project" key={entry.repo} onClick={() => setSelected(i)}>
          <span>
            {entry.title[lang]} <ArrowUpRight size={16} />
          </span>
          <span>{entry.description[lang]}</span>
        </button>
      ))}
      {selected >= 0 && <ProjectDetail index={selected} lang={lang} close={() => setSelected(-1)} />}
    </>
  )
}
