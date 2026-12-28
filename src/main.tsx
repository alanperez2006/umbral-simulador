import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  BookOpen,
  ChartNoAxesColumnIncreasing as Level,
  Check,
  Square,
  SquareX,
  Clock3,
  FileText,
  Folder,
  GraduationCap,
  Hourglass,
  KeyRound,
  Layers,
  Lightbulb,
  RotateCcw,
  Search,
  Target,
  UserRound,
  X,
  CircleUserRound,
  CheckSquare,
  UsersRound,
} from 'lucide-react'
import { type Mode, type Entry, type Scene, type Outcome, resolveRoute, steps, title } from './case.ts'
import { emailSteps } from './email.ts'
const allSteps: Record<string, import('./case.ts').Step> = {...steps, ...emailSteps}
import '@fontsource/source-serif-4/latin-400.css'
import '@fontsource/source-serif-4/latin-600.css'
import '@fontsource/source-serif-4/latin-700.css'
import '@fontsource/source-serif-4/latin-600-italic.css'
import './style.css'

const photosByPath = import.meta.glob<string>(
  './archivo/{acceso,alcance,condiciones,control,correo,credencial,solicitud}.webp',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
)
const photo = (name: string) => photosByPath['./archivo/' + name + '.webp']

type Game = { mode: Mode; path: number[]; caseId?: 'acceso' | 'correo' }
type Session = { active?: Game; last?: Game; mode: Mode; open: boolean }
const storageKey = 'umbral.sesion.1'
const modes: Mode[] = ['Aprendizaje', 'Práctica']
function restore(): Session {
  try {
    const s: Session = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (s && modes.includes(s.mode) && typeof s.open === 'boolean') {
      for (const game of [s.active, s.last]) {
        if (
          game &&
          (!modes.includes(game.mode) ||
            !Array.isArray(game.path) ||
            (typeof resolveRoute(game.path, game.caseId).current === 'string') !== (game === s.active))
        )
          throw Error()
      }
      return s
    }
  } catch {
    /* Session storage can be unavailable or stale. */
  }
  return { mode: 'Aprendizaje', open: false }
}

function phasesFor(scene: Scene) {
  if (scene === 'mensaje') return ['Mensaje', 'Decisión', 'Respuesta']
  if (scene === 'pagina' || scene === 'datos') return ['Mensaje', 'Página', 'Respuesta']
  if (scene === 'confirmacion') return ['Mensaje', 'Verificación']
  return scene === 'seguimiento' ? ['Solicitud', 'Seguimiento'] : ['Solicitud', 'Alcance', 'Condiciones']
}

function SessionProgress({ game, open }: { game?: Game; open: () => void }) {
  const current = resolveRoute(game?.path ?? [], game?.caseId).current
  const percent =
    typeof current === 'string'
      ? Math.round((100 * (game?.path.length ?? 0)) / phasesFor(current).length)
      : 100
  return (
    <button
      className="session"
      onClick={open}
      aria-label={`Progreso del caso, ${percent} %. Abrir resumen de sesión`}
    >
      <span className="meter">
        <span>Progreso del caso</span>
        <span className="track">
          <span style={{ width: percent + '%' }} />
        </span>
        <span>{percent} %</span>
      </span>
      <CircleUserRound aria-hidden="true" />
    </button>
  )
}

const cases = [
  {
    name: title,
    image: 'acceso',
    category: 'Ciberseguridad',
    level: 'Media',
    time: 10,
    text: 'Operaciones solicita un acceso urgente. El perfil incluye permisos adicionales. ¿Cómo tramitas el pedido?',
    tags: 'Accesos · Privilegios · Vigencia',
  },
  {
    name: 'Una actualización pendiente',
    image: 'correo',
    category: 'Ciberseguridad',
    level: 'Baja',
    time: 8,
    text: 'Recibes un correo que aparenta ser de un proveedor y solicita actualizar credenciales. ¿Qué haces con el mensaje?',
    tags: 'Phishing · Ingeniería social · Fraude',
  },
  {
    name: 'Control omitido',
    image: 'control',
    category: 'Riesgo operacional',
    level: 'Alta',
    time: 12,
    text: 'Un control clave del proceso no se ejecutó en el plazo previsto. ¿Cómo evalúas el impacto y qué medidas tomas?',
    tags: 'Controles · Incumplimiento · Impacto',
  },
]
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

function Catalog({
  session,
  select,
  start,
  resume,
}: {
  session: Session
  select: (m: Mode) => void
  start: (id: 'acceso' | 'correo') => void
  resume: () => void
}) {
  const [filter, setFilter] = useState(0)
  const [query, setQuery] = useState('')
  const filters = ['Todos los casos', 'Ciberseguridad', 'Riesgo operacional', 'Completados']
  const matches = cases.filter((c) =>
    normalize([c.name, c.text, c.category, c.tags].join(' ')).includes(normalize(query.trim())),
  )
  const groups = [
    matches,
    ...filters.slice(1, 3).map((f) => matches.filter((c) => c.category === f)),
    matches.filter((c) => session.last && c.image === (session.last.caseId ?? 'acceso')),
  ]
  const continuing = (id: string) => session.active?.mode === session.mode && (session.active.caseId ?? 'acceso') === id
  return (
    <>
      <section className="hero portada">
        <div className="eyebrow ruled">Simulador de decisiones</div>
        <h1>Cada decisión deja huella</h1>
        <p className="intro">
          Abre un expediente de ciberseguridad o riesgo operacional. Analiza las evidencias, toma
          decisiones y descubre sus consecuencias en casos ficticios.
        </p>
        <div className="modes">
          {modes.map((m, i) => (
            <button key={m} aria-pressed={session.mode === m} onClick={() => select(m)}>
              {i ? <Target /> : <GraduationCap />}
              {m}
            </button>
          ))}
          <p aria-live="polite">
            <strong>Elige un modo</strong>
            {session.mode === 'Aprendizaje'
              ? 'Consulta pistas y conceptos clave mientras decides.'
              : 'Decide sin ayudas y revisa tu análisis al final.'}
          </p>
        </div>
      </section>
      <section className="catalog" aria-label="Archivo de decisiones">
        <div className="catalogTitle">
          <h2>Archivo de decisiones</h2>
          <span className="eyebrow">Casos para analizar, decidir y aprender</span>
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label="Buscar en el archivo"
              placeholder="Buscar en el archivo…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
        <div className="tabs">
          {filters.map((f, i) => (
            <button key={f} aria-pressed={filter === i} onClick={() => setFilter(i)}>
              {i === 3 ? <Check /> : <Folder />}
              {f} ({groups[i].length})
            </button>
          ))}
        </div>
        <div className="stack files" aria-live="polite">
          {groups[filter].map((c) => (
            <article className="sheet file" key={c.name} data-photo={c.image}>
              <div className="rowline eyebrow">
                <span className="ruled">Caso 0{cases.indexOf(c) + 1}</span>
                <span className="label">{c.category}</span>
              </div>
              <div className="summary">
                <span className="print">
                  <img className="photo" src={photo(c.image)} alt="" />
                </span>
                <h3>{c.name}</h3>
                <p>{c.text}</p>
                <span className="stamp">{c.tags}</span>
              </div>
              <div className="info">
                <span>
                  <Level />
                  <span>
                    <small>Dificultad: </small>
                    {c.level}
                  </span>
                </span>
                <span>
                  <Clock3 />
                  <span>
                    <small>Duración: ~ </small>
                    {c.time} min
                  </span>
                </span>
                {c !== cases[2] ? (
                  <button className="wine" onClick={() => continuing(c.image) ? resume() : start(c.image as 'acceso' | 'correo')}>
                    {continuing(c.image) ? 'Continuar' : session.last && (session.last.caseId ?? 'acceso') === c.image ? 'Repetir caso' : 'Abrir caso'}
                    <ArrowRight />
                  </button>
                ) : (
                  <span className="soon">Próximamente</span>
                )}
              </div>
            </article>
          ))}
          {!groups[filter].length && (
            <div className="empty">
              <h3>
                {filter === 3 && !session.last
                  ? 'Aún no has completado el caso en esta sesión.'
                  : 'No se encontraron expedientes.'}
              </h3>
              <button
                className="outline"
                onClick={() => {
                  setFilter(0)
                  setQuery('')
                }}
              >
                Ver todos los casos
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function CaseHeader({ mode, home, result, caseId }: { mode: Mode; home: () => void; result?: Outcome; caseId?: string }) {
  const isEmail = caseId === 'correo'
  const caseTitle = isEmail ? 'Una actualización pendiente' : title
  const number = isEmail ? '02' : '01'
  return (
    <section className={'hero ' + (result ? 'cierre' : 'caso')}>
      <div className="crumb">
        <button onClick={home}>
          {!result && <Folder />}
          Archivo
        </button>{' '}
        /{' '}
        {result ? (
          <>
            Caso {number} / <b>Resultado</b>
          </>
        ) : (
          <b>Caso {number}</b>
        )}
      </div>
      <h1>{result ? 'Análisis de tus decisiones' : caseTitle}</h1>
      {result ? (
        <div className="headingResult">
          <div>
            <h3>Caso {number}: {caseTitle}</h3>
            <p>
              {result.title} · {mode}
            </p>
          </div>
          <span className="stamp">Caso completado</span>
        </div>
      ) : (
        <>
          <p className="intro">{isEmail ? 'Un mensaje del proveedor' : 'Solicitud de acceso temporal'}</p>
          <div className="meta">
            <span className="badge">
              {mode === 'Aprendizaje' ? <GraduationCap /> : <Target />}
              {mode}
            </span>
            <span>
              <Level />
              <span>
                <small>Dificultad: </small>{isEmail ? 'Baja' : 'Media'}
              </span>
            </span>
            <span>
              <Clock3 />
              <span>
                <small>Duración: ~ </small>{isEmail ? 8 : 10} min
              </span>
            </span>
            <span>
              <Folder />
              <span>
                <small>Tema: </small>Ciberseguridad
              </span>
            </span>
          </div>
        </>
      )}
    </section>
  )
}

function Help({ scene }: { scene: Scene }) {
  const step = allSteps[scene]
  return (
    <div className="help">
      <h2 className="eyebrow">Aprendizaje (opcional)</h2>
      <details>
        <summary>
          <Lightbulb />
          <span>
            Ver pista<small>Una orientación para analizar el caso.</small>
          </span>{' '}
          <ArrowRight />
        </summary>
        <p>{step.hint}</p>
      </details>
      <details>
        <summary>
          <BookOpen />
          <span>
            Conceptos clave<small>Revisa los conceptos relacionados.</small>
          </span>{' '}
          <ArrowRight />
        </summary>
        <p>
          <b>{step.concept[0]}</b>
          {step.concept[1]}
        </p>
      </details>
    </div>
  )
}

function Dossier({ scene, mode, choose }: { scene: Scene; mode: Mode; choose: (i: number) => void }) {
  const step = allSteps[scene]
  const phases = phasesFor(scene)
  const photos = {
    solicitud: 'credencial',
    alcance: 'solicitud',
    seguimiento: 'acceso',
    limitado: 'condiciones',
    amplio: 'alcance',
    mensaje:'correo', pagina:'correo', datos:'correo', confirmacion:'solicitud',
  }
  return (
    <div className="dossier">
      <ol className="steps">
        {phases.map((phase, i) => (
          <li key={phase} aria-current={phase === step.phase ? 'step' : undefined}>
            <span>{i + 1}</span>
            {phase}
          </li>
        ))}
      </ol>
      <section className="stack document">
        <div className="sheet">
          <div className="rowline eyebrow">
            <span className="label">{step.source}</span>
            <span className="ruled">Caso {['mensaje','pagina','datos','confirmacion'].includes(scene) ? '02' : '01'}</span>
          </div>
          <div className="message">
            <img className="photo" alt="" src={photo(photos[scene])} />
            <div>
              <p className="intro">{step.message}</p>
              <p className="fact">
                <UsersRound />
                {scene === 'solicitud' ? (
                  <span>
                    <b>Perfil solicitado:</b> Operaciones completo
                    <br />
                    <b>Alcance:</b> {step.fact}
                  </span>
                ) : (
                  step.fact
                )}
              </p>
            </div>
          </div>
          {mode === 'Aprendizaje' && <Help scene={scene} />}
          <div className="rowline decision">
            <span className="eyebrow">Tu decisión</span>
            <em>{step.question}</em>
          </div>
          <div className="options">
            {step.choices.map((choice, i) => {
              const Icon =
                scene === 'solicitud' ? [CheckSquare, Square, SquareX][i] : [FileText, Clock3, Layers][i]
              return (
                <button key={choice.action} className="option" onClick={() => choose(i)}>
                  <span className="action">
                    <span className="icon">
                      <Icon />
                      {scene === 'solicitud' && i === 1 && <b aria-hidden="true">?</b>}
                    </span>
                    {choice.action}
                  </span>
                  <span className="detail">{choice.detail}</span>
                  <span className="wine">
                    Elegir esta decisión <ArrowRight />
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </section>
      <aside className="stack">
        <div className="sheet">
          <h2 className="eyebrow">Dossier del caso</h2>
          {['mensaje','pagina','datos','confirmacion'].includes(scene) ? <ul className="facts"><li><FileText/><span><b>Asunto</b> Actualización pendiente</span></li><li><UserRound/><span><b>Remitente</b> Soporte de cuentas</span></li><li><Clock3/><span><b>Plazo solicitado</b> Antes de las 12:00 p. m.</span></li><li><Folder/><span><b>Servicio</b> Portal de facturas</span></li><li><KeyRound/><span><b>Entorno</b> Simulación ficticia</span></li></ul> : <ul className="facts">
            <li>
              <UserRound />
              <span>
                <b>Solicitante</b> Jefatura de Operaciones
              </span>
            </li>
            <li>
              <FileText />
              <span>
                <b>Usuaria</b> Andrea · Operaciones
              </span>
            </li>
            <li>
              <Hourglass />
              <span>
                <b>Vigencia solicitada</b> Tres días
              </span>
            </li>
            <li>
              <Folder />
              <span>
                <b>Sistema</b> Gestión de clientes
              </span>
            </li>
            <li>
              <KeyRound />
              <span>
                <b>Autorización</b> {scene === 'limitado' ? 'Solo consulta aprobada' : 'Pendiente'}
              </span>
            </li>
          </ul>
          }
          {mode === 'Aprendizaje' && <Help scene={scene} />}
        </div>
      </aside>
    </div>
  )
}

function Results({
  entries,
  result,
  replay,
  home,
}: {
  entries: Entry[]
  result: Outcome
  replay: () => void
  home: () => void
}) {
  return (
    <div className="results">
      <section className="stack">
        <div className="sheet">
          <div className="recap-title">
            <h2>Tu recorrido</h2>
            <span className="eyebrow">Las decisiones que tomaste, en orden</span>
          </div>
          {entries.map(({ step, choice }, i) => (
            <div className="entry" key={choice.action}>
              <img src={photo(['solicitud', 'alcance', 'condiciones'][i])} className="photo" alt="" />
              <div>
                <span>0{i + 1}</span>
                <h3>{step.phase}</h3>
                <p>{choice.recap}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="analysis">
        <h2 className="ruled">Lo que consideraste</h2>
        <p className="intro">{result.considered}</p>
        <h2 className="ruled">Aspectos por revisar</h2>
        <p className="intro">{result.review}</p>
        <div className="stack lesson">
          <div className="sheet">
            <h3>Lección del caso</h3>
            <p>{result.lesson}</p>
          </div>
        </div>
        <div className="controls">
          <button className="wine" onClick={replay}>
            <RotateCcw />
            Repetir caso
          </button>
          <button className="outline" onClick={home}>
            <Folder />
            Volver al archivo
          </button>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [session, set] = useState(restore)
  const [panel, setPanel] = useState<'guide' | 'progress' | 'restart'>()
  const [showingLast, showResult] = useState(false)
  const [pendingCase, setPendingCase] = useState<'acceso' | 'correo'>('acceso')
  const dialog = useRef<HTMLDialogElement>(null)

  const game = showingLast ? session.last : session.open ? (session.active ?? session.last) : undefined
  const route = resolveRoute(game?.path ?? [], game?.caseId)
  const result = typeof route.current === 'string' ? undefined : route.current
  const page = game ? (result ? 'Resultado' : game.caseId === 'correo' ? 'Una actualización pendiente' : title) : 'Archivo de decisiones'
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(session))
    } catch {
      /* Continue in memory. */
    }
  }, [session])
  useEffect(() => {
    document.title = 'UMBRAL · ' + page
    document.querySelector('main')?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [page, game])
  useEffect(() => {
    if (panel) dialog.current?.showModal()
    else dialog.current?.close()
  }, [panel])
  function home() {
    showResult(false)
    setPanel(undefined)
    set({ ...session, open: false })
  }
  function resume() {
    showResult(false)
    setPanel(undefined)
    set({ ...session, open: true, mode: session.active!.mode })
  }
  function begin(mode: Mode, caseId: 'acceso' | 'correo' = pendingCase) {
    showResult(false)
    setPanel(undefined)
    set({ ...session, active: { mode, path: [], caseId }, mode, open: true })
  }
  function requestStart(mode: Mode, caseId: 'acceso' | 'correo') {
    setPendingCase(caseId)
    if (session.active) {
      set({ ...session, mode })
      setPanel('restart')
    } else begin(mode, caseId)
  }
  function choose(index: number) {
    if (!game) return
    const next = { ...game, path: [...game.path, index] }
    if (typeof resolveRoute(next.path, next.caseId).current === 'string') set({ ...session, active: next })
    else set({ ...session, active: undefined, last: next })
  }
  return (
    <div className="app">
      <header>
        <button className="logo" onClick={home} aria-label="UMBRAL, ir al archivo">
          <i />
          UMBRAL
        </button>
        <nav>
          <button onClick={home} className="selected">
            Casos
          </button>
          <button onClick={() => setPanel('guide')}>Cómo funciona</button>
          <button onClick={() => setPanel('progress')}>Mi progreso</button>
        </nav>
        <SessionProgress
          game={game ?? session.active ?? session.last}
          open={() => setPanel('progress')}
        />
      </header>
      <main tabIndex={-1}>
        {!game ? (
          <Catalog
            session={session}
            start={(id) => requestStart(session.mode, id)}
            resume={resume}
            select={(mode) => set({ ...session, mode })}
          />
        ) : (
          <>
            <CaseHeader home={home} mode={game.mode} result={result} caseId={game.caseId} />
            {typeof route.current === 'string' ? (
              <Dossier key={route.current} scene={route.current} mode={game.mode} choose={choose} />
            ) : (
              <Results
                entries={route.entries}
                result={route.current}
                replay={() => requestStart(game.mode, game.caseId ?? 'acceso')}
                home={home}
              />
            )}
          </>
        )}
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onCancel={() => setPanel(undefined)}
        onClick={(e) => {
          if (e.target === dialog.current) setPanel(undefined)
        }}
      >
        <div className="modal">
          <button className="close" aria-label="Cerrar" onClick={() => setPanel(undefined)}>
            <X />
          </button>
          <span className="eyebrow ruled">Umbral</span>
          <h2 id="dialog-title">
            {panel === 'guide'
              ? 'Cómo funciona'
              : panel === 'restart'
                ? '¿Reiniciar el caso?'
                : 'Mi progreso'}
          </h2>
          {panel === 'guide' ? (
            <>
              <p>
                Elige un modo y abre el expediente. En <b>Aprendizaje</b> puedes consultar pistas y
                conceptos. En <b>Práctica</b> decides sin esas ayudas.
              </p>
              <p>
                Lee cada mensaje y elige una acción. Tu decisión cambia el siguiente paso y puede cerrar
                el caso antes de llegar a la tercera etapa.
              </p>
              <p>
                Al final podrás revisar tu recorrido y probar otra estrategia. Los casos y las
                organizaciones son ficticios.
              </p>
              <button className="wine" onClick={() => setPanel(undefined)}>
                Entendido <Check />
              </button>
            </>
          ) : panel === 'restart' ? (
            <>
              <p>
                Tienes un recorrido en {session.active?.mode}. Si empiezas en {session.mode}, se
                reemplazará la partida en curso.
              </p>
              <button className="wine" onClick={() => begin(session.mode)}>
                Empezar de nuevo
              </button>
              <button className="outline" onClick={resume}>
                Continuar partida
              </button>
            </>
          ) : (
            <>
              <p>
                Esta pestaña conserva tu partida y tu último resultado durante la sesión. La barra indica
                cuántas decisiones llevas de las previstas en tu recorrido.
              </p>
              {session.active && (
                <button className="wine" onClick={resume}>
                  Continuar en {session.active.mode}
                  <ArrowRight />
                </button>
              )}
              {session.last && (
                <button
                  className="outline"
                  onClick={() => {
                    setPanel(undefined)
                    showResult(true)
                  }}
                >
                  Ver último resultado
                  <ArrowRight />
                </button>
              )}
              {!session.last && !session.active && <p>Abre «{title}» para empezar.</p>}
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
