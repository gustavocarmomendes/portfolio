import { Layers, MapPin } from 'lucide-react'
import type { SceneState } from '@/graphics/types'
import {
  about,
  asset,
  education,
  experience,
  person,
  sections,
  milestones,
  summary,
  t,
  type Locale,
} from '@/data/profile'
import { layers } from '@/data/stack'
import { corporate, featured } from '@/data/projects'
import { stages } from '@/data/lab'
import { Links } from './Controls'
import { ProjectIndex, Projects } from './Projects'
import { Lab } from './Lab'

export type ChapterProps = {
  i: number
  lang: Locale
  state: SceneState
  change: (update: Partial<SceneState>) => void
}
const headings = [
  t('', ''),
  t('Do design ao código', 'From design to code'),
  t('Trajetória', 'Career'),
  t('Tecnologias', 'Tech stack'),
  t('Projetos', 'Projects'),
  t('Laboratório', 'Laboratory'),
]
function Stack({ lang, state, change }: ChapterProps) {
  const group = layers[state.technology]
  return (
    <>
      <div className="layers">
        {layers.map((l, i) => (
          <button
            key={l.title.pt}
            aria-pressed={i === state.technology}
            onClick={() => change({ technology: i, tool: 0 })}
          >
            <small>0{i + 1}</small>
            {l.title[lang]}
          </button>
        ))}
      </div>
      <div className="tools">
        {group.tools.map((tool, j) => (
          <button key={tool.name} aria-pressed={j === state.tool} onClick={() => change({ tool: j })}>
            {tool.name}
          </button>
        ))}
      </div>
      <div className="selection" aria-live="polite">
        <h3 key={group.tools[state.tool].name}>{group.tools[state.tool].name}</h3>
        <p>{group.tools[state.tool].use[lang]}</p>
      </div>
    </>
  )
}

type JourneyProps = ChapterProps & { jump: (i: number) => void; toggleCore: (exploded: boolean) => void }
function Timeline({ lang, state, jump }: JourneyProps) {
  const index = state.milestone
  const active = milestones[index]
  return (
    <div className="timeline">
      <p className="kicker">
        <i />
        03 / {sections[2].label[lang]}
      </p>
      <div className="memories" aria-live="polite">
        <div className="memory">
          <time>{active.date[lang]}</time>
          <h2>
            {active.title[lang]}
            <em>{active.punctuation ?? '.'}</em>
          </h2>
          <p>{active.text[lang]}</p>
        </div>
      </div>
      <ol className="stops">
        {milestones.map((m, i) => (
          <li key={m.title.pt}>
            <button
              onClick={() => jump(i)}
              aria-label={m.title[lang]}
              aria-pressed={i === index}
              data-reached={i <= index}
            >
              {m.date[lang]}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

function Model({ i, lang, state, change, toggleCore }: JourneyProps) {
  const pt = lang === 'pt'
  const items = i === 3 ? layers : i === 4 ? (state.corporate ? corporate : featured) : []
  const selected = i === 3 ? state.technology : state.project
  const still =
    i === 1
      ? state.exploded
        ? 'core'
        : 1
      : i === 2
        ? 'career-' + state.milestone
        : i === 4 && state.corporate
          ? 'work'
          : i - 1
  const select = (j: number) =>
    change(
      i === 3
        ? { technology: j, tool: 0 }
        : { project: j, expanded: !state.corporate && selected === j },
    )
  return (
    <div data-stage={i} className="stage">
      <div
        className="fallback"
        style={{ backgroundImage: 'url("' + asset('scenes/' + still + '.webp') + '")' }}
      />
      {i === 1 && (
        <button
          className="core-hit"
          aria-label={pt ? 'Alternar montagem do núcleo' : 'Toggle core assembly'}
          aria-pressed={state.exploded}
          onClick={() => toggleCore(!state.exploded)}
        />
      )}
      {items.map((item, j) => (
        <button
          key={j}
          className="projected"
          data-node={j}
          aria-label={item.title[lang]}
          aria-pressed={selected === j}
          onClick={() => select(j)}
        >
          <span>0{j + 1}</span>
        </button>
      ))}
      {i === 5 && (
        <ol className="steps">
          {stages.map((s, j) => (
            <li
              key={j}
              className="projected"
              data-node={j}
              data-active={state.step === j}
              data-error={state.error && state.step === j}
            >
              <span>0{j + 1}</span>
              {s.name[lang]}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
export function Chapter(props: JourneyProps & { run: number }) {
  const { i, lang, state, toggleCore } = props
  const pt = lang === 'pt'
  return (
    <>
      <div className="copy panel">
        {i === 2 ? (
          <Timeline {...props} />
        ) : (
          <>
            <p className="kicker">
              <i />0{i + 1} /{' '}
              {i === 1
                ? sections[i].label[lang]
                : i === 3
                  ? pt
                    ? 'Como trabalho'
                    : 'How I work'
                  : i === 4
                    ? pt
                      ? 'Portfólio'
                      : 'Portfolio'
                    : pt
                      ? 'Simulação de API'
                      : 'API simulation'}
            </p>
            <h2>
              {headings[i][lang]}
              <em>.</em>
            </h2>
          </>
        )}
        {i === 1 && (
          <div className="narrative">
            {about.map((p) => (
              <p key={p.pt}>{p[lang]}</p>
            ))}
            <p className="place">
              <MapPin size={16} />
              {person.city[lang]}
            </p>
            <button
              className="secondary"
              aria-pressed={state.exploded}
              onClick={() => toggleCore(!state.exploded)}
            >
              <Layers />
              {state.exploded
                ? pt
                  ? 'Remontar núcleo'
                  : 'Reassemble core'
                : pt
                  ? 'Abrir núcleo'
                  : 'Open core'}
            </button>
          </div>
        )}
        {i === 3 && <Stack {...props} />}
        {i === 4 && <Projects key={props.run} {...props} />}
        {i === 5 && <Lab key={props.run} {...props} />}
      </div>
      <Model {...props} />
    </>
  )
}

export function Resume({ lang }: { lang: Locale }) {
  const pt = lang === 'pt'
  const { company, current, internship } = experience
  return (
    <article id="inicio" className="resume" tabIndex={-1}>
      <div className="cv-intro">
        <p className="kicker">
          <i />
          {person.role[lang]}
        </p>
        <h1>{person.name}</h1>
        <p className="place">
          <MapPin size={16} />
          {person.city[lang]}
        </p>
        <Links lang={lang} full />
      </div>
      <div className="cv-columns">
        <div>
          <section>
            <h2>{pt ? 'Perfil' : 'Profile'}</h2>
            <p>{summary[lang]}</p>
          </section>
          <section>
            <h2>{pt ? 'Experiência profissional' : 'Experience'}</h2>
            <div className="cv-row">
              <small>
                {company} · {current.date[lang]}
              </small>
              <h3>{current.title[lang]}</h3>
              <ul>
                {current.work.map((item) => (
                  <li key={item.pt}>{item[lang]}</li>
                ))}
              </ul>
            </div>
            <div className="cv-row">
              <small>
                {company} · {internship.date[lang]}
              </small>
              <h3>{internship.title[lang]}</h3>
              <p>{internship.achievement[lang]}</p>
            </div>
          </section>
          <section>
            <h2>{pt ? 'Sistemas corporativos' : 'Enterprise systems'}</h2>
            {corporate.map((c) => (
              <div key={c.title.pt}>
                <h3>{c.title[lang]}</h3>
                <p>{c.description[lang]}</p>
              </div>
            ))}
          </section>
        </div>
        <div>
          <section>
            <h2>{pt ? 'Competências' : 'Skills'}</h2>
            {layers.map((l) => (
              <div key={l.title.en}>
                <h3>{l.title[lang]}</h3>
                <p>{l.tools.map((tool) => tool.name).join(' · ')}</p>
              </div>
            ))}
          </section>
          <section>
            <h2>{pt ? 'Formação' : 'Education'}</h2>
            {education.map((item) => (
              <div key={item.school}>
                <h3>{item.course[lang]}</h3>
                <p>
                  {item.school} · {item.status[lang]}
                </p>
              </div>
            ))}
          </section>
          <section>
            <h2>{pt ? 'Projetos pessoais' : 'Personal projects'}</h2>
            <ProjectIndex lang={lang} />
          </section>
        </div>
      </div>
    </article>
  )
}
