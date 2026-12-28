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
import {
  type Mode,
  type Entry,
  type Scene,
  type Outcome,
  type CaseId,
  resolveRoute,
  allSteps,
  steps,
  title,
} from './case.ts'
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

type Game = { mode: Mode; path: number[]; caseId: CaseId }
type Session = { active?: Game; results: Game[]; viewing?: CaseId; mode: Mode; open: boolean }
const storageKey = 'umbral.sesion.1'
const modes: Mode[] = ['Aprendizaje', 'Práctica']

function restore(): Session {
  try {
    // Earlier versions kept only the last result and omitted the first case's ID.
    const s: Session & { last?: Game } = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
    if (s && modes.includes(s.mode) && typeof s.open === 'boolean') {
      const results = s.results ?? (s.last ? [s.last] : [])
      const validate = (game: Game, active: boolean) => {
        game.caseId ??= 'acceso'
        if (
          !modes.includes(game.mode) ||
          !Array.isArray(game.path) ||
          (typeof resolveRoute(game.path, game.caseId).current === 'string') !== active
        )
          throw Error()
      }
      if (s.active) validate(s.active, true)
      results.forEach((game) => validate(game, false))
      return { active: s.active, results, viewing: s.viewing, open: s.open, mode: s.mode }
    }
  } catch {
    /* Session storage can be unavailable or stale. */
  }
  return { mode: 'Aprendizaje', open: false, results: [] }
}

function phasesFor(scene: Scene) {
  if (scene === 'rectificacion') return ['Cierre', 'Corrección']
  if (scene === 'cierre' || scene === 'omision' || scene === 'hallazgos')
    return ['Cierre', 'Revisión', 'Impacto']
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
    subtitle: 'Solicitud de acceso temporal',
    image: 'acceso',
    category: 'Ciberseguridad',
    level: 'Media',
    time: 10,
    text: 'Operaciones solicita un acceso urgente. El perfil incluye permisos adicionales. ¿Cómo tramitas el pedido?',
    tags: 'Accesos · Privilegios · Vigencia',
  },
  {
    name: 'Una actualización pendiente',
    subtitle: 'Solicitud de actualización de credenciales',
    image: 'correo',
    category: 'Ciberseguridad',
    level: 'Baja',
    time: 8,
    text: 'Recibes un correo que aparenta ser de un proveedor y solicita actualizar credenciales. ¿Qué haces con el mensaje?',
    tags: 'Phishing · Ingeniería social · Fraude',
  },
  {
    name: 'El control que no llegó al cierre',
    subtitle: 'Revisión semanal de pagos',
    image: 'control',
    category: 'Riesgo operacional',
    level: 'Alta',
    time: 12,
    text: 'Falta la constancia de la revisión semanal de pagos. ¿Qué incluyes en el informe de cierre?',
    tags: 'Pagos · Evidencia · Impacto',
  },
] as const
function caseInfo(id: CaseId) {
  const index = cases.findIndex((c) => c.image === id)
  return { ...cases[index], number: String(index + 1).padStart(2, '0') }
}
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
  start: (id: CaseId) => void
  resume: () => void
}) {
  const [filter, setFilter] = useState(0)
  const [query, setQuery] = useState('')
  const filters = ['Todos los casos', 'Ciberseguridad', 'Riesgo operacional', 'Completados']
  const matches = cases.filter((c) =>
    normalize([c.name, c.subtitle, c.text, c.category, c.tags].join(' ')).includes(
      normalize(query.trim()),
    ),
  )
  const groups = [
    matches,
    ...filters.slice(1, 3).map((f) => matches.filter((c) => c.category === f)),
    matches.filter((c) => session.results.some((game) => game.caseId === c.image)),
  ]
  const continuing = (id: string) =>
    session.active?.mode === session.mode && session.active.caseId === id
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
                <span className="ruled">Caso {caseInfo(c.image).number}</span>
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
                <button
                  className="wine"
                  onClick={() => (continuing(c.image) ? resume() : start(c.image))}
                >
                  {continuing(c.image)
                    ? 'Continuar'
                    : groups[3].includes(c)
                      ? 'Repetir caso'
                      : 'Abrir caso'}
                  <ArrowRight />
                </button>
              </div>
            </article>
          ))}
          {!groups[filter].length && (
            <div className="empty">
              <h3>
                {filter === 3 && !session.results.length
                  ? 'Aún no has completado ningún caso en esta sesión.'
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

function CaseHeader({
  mode,
  home,
  result,
  caseId,
}: {
  mode: Mode
  home: () => void
  result?: Outcome
  caseId: CaseId
}) {
  const { name: caseTitle, number, category, level, time, subtitle } = caseInfo(caseId)
  return (
    <section className={'hero ' + (result ? 'cierre' : 'caso')} data-case={caseId}>
      {caseId !== 'acceso' && (
        <div className="exhibit" aria-hidden="true">
          <i />
        </div>
      )}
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
            <h3>
              Caso {number}: {caseTitle}
            </h3>
            <p>
              {result.title} · {mode}
            </p>
          </div>
          <span className="stamp">Caso completado</span>
        </div>
      ) : (
        <>
          <p className="intro">{subtitle}</p>
          <div className="meta">
            <span className="badge">
              {mode === 'Aprendizaje' ? <GraduationCap /> : <Target />}
              {mode}
            </span>
            <span>
              <Level />
              <span>
                <small>Dificultad: </small>
                {level}
              </span>
            </span>
            <span>
              <Clock3 />
              <span>
                <small>Duración: ~ </small>
                {time} min
              </span>
            </span>
            <span>
              <Folder />
              <span>
                <small>Tema: </small>
                {category}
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

const emailStatus: Partial<Record<Scene, string>> = {
  mensaje: 'Origen sin verificar',
  pagina: 'Enlace abierto sin ingresar datos',
  datos: 'Envío simulado de datos',
  confirmacion: 'Proveedor consultado y reporte recibido',
}
const photos: Record<Scene, string> = {
  solicitud: 'credencial',
  alcance: 'solicitud',
  seguimiento: 'acceso',
  limitado: 'condiciones',
  amplio: 'alcance',
  mensaje: 'correo',
  pagina: 'acceso',
  datos: 'credencial',
  confirmacion: 'solicitud',
  cierre: 'control',
  rectificacion: 'solicitud',
  omision: 'condiciones',
  hallazgos: 'alcance',
}

function Dossier({
  scene,
  mode,
  choose,
  caseId,
}: {
  scene: Scene
  mode: Mode
  choose: (i: number) => void
  caseId: CaseId
}) {
  const step = allSteps[scene]
  const phases = phasesFor(scene)
  const isControl = caseId === 'control'
  const FactIcon = isControl ? FileText : caseId === 'correo' ? KeyRound : UsersRound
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
            <span className="ruled">Caso {caseInfo(caseId).number}</span>
          </div>
          <div className="message">
            <img className="photo" alt="" src={photo(photos[scene])} />
            <div>
              <p className="intro">{step.message}</p>
              <p className="fact">
                <FactIcon />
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
          {isControl ? (
            <ul className="facts">
              <li>
                <UserRound />
                <span>
                  <b>Responsable</b> Operaciones
                </span>
              </li>
              <li>
                <Folder />
                <span>
                  <b>Control</b> Detección de pagos duplicados
                </span>
              </li>
              <li>
                <Clock3 />
                <span>
                  <b>Vencimiento</b> Viernes, 5:00 p. m.
                </span>
              </li>
              <li>
                <FileText />
                <span>
                  <b>Revisión</b>{' '}
                  {scene === 'cierre'
                    ? 'Sin constancia'
                    : scene === 'hallazgos'
                      ? 'Fuera de plazo, 5:40 p. m.'
                      : 'Omitida al cierre'}
                </span>
              </li>
              <li>
                <Hourglass />
                <span>
                  <b>Impacto</b> {scene === 'hallazgos' ? 'Tres alertas por validar' : 'Por determinar'}
                </span>
              </li>
            </ul>
          ) : caseId === 'correo' ? (
            <ul className="facts">
              <li>
                <FileText />
                <span>
                  <b>Asunto</b> Actualización pendiente de su cuenta
                </span>
              </li>
              <li>
                <UserRound />
                <span>
                  <b>Remitente visible</b> Soporte de cuentas
                </span>
              </li>
              <li>
                <Clock3 />
                <span>
                  <b>Plazo solicitado</b> Antes de las 12:00 p. m.
                </span>
              </li>
              <li>
                <Folder />
                <span>
                  <b>Servicio</b> Portal de facturas
                </span>
              </li>
              <li>
                <KeyRound />
                <span>
                  <b>Estado</b> {emailStatus[scene]}
                </span>
              </li>
            </ul>
          ) : (
            <ul className="facts">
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
                  <b>Autorización</b>{' '}
                  {scene === 'limitado'
                    ? 'Solo consulta aprobada'
                    : scene === 'seguimiento'
                      ? 'Perfil activo sin autorización'
                      : scene === 'amplio'
                        ? 'Excepción pendiente'
                        : 'Pendiente'}
                </span>
              </li>
            </ul>
          )}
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
          {entries.map(({ scene, step, choice }, i) => (
            <div className="entry" key={choice.action}>
              <img
                src={photo(scene in steps ? ['solicitud', 'alcance', 'condiciones'][i] : photos[scene])}
                className="photo"
                alt=""
              />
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
  const [pending, setPending] = useState<Pick<Game, 'caseId' | 'mode'>>()
  const dialog = useRef<HTMLDialogElement>(null)

  const viewedResult = session.results.find((result) => result.caseId === session.viewing)
  const game = session.open ? (viewedResult ?? session.active ?? session.results[0]) : undefined
  const route = resolveRoute(game?.path ?? [], game?.caseId)
  const result = typeof route.current === 'string' ? undefined : route.current
  const page = game ? (result ? 'Resultado' : caseInfo(game.caseId).name) : 'Archivo de decisiones'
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
    setPanel(undefined)
    set({ ...session, open: false, viewing: undefined })
  }
  function resume() {
    setPanel(undefined)
    set({ ...session, open: true, viewing: undefined, mode: session.active!.mode })
  }
  function begin(mode: Mode, caseId: CaseId) {
    setPanel(undefined)
    set({ ...session, active: { mode, path: [], caseId }, mode, open: true, viewing: undefined })
  }
  function requestStart(mode: Mode, caseId: CaseId) {
    if (session.active) {
      setPending({ caseId, mode })
      setPanel('restart')
    } else begin(mode, caseId)
  }
  function choose(index: number) {
    if (!game) return
    const next = { ...game, path: [...game.path, index] }
    if (typeof resolveRoute(next.path, next.caseId).current === 'string')
      set({ ...session, active: next })
    else
      set({
        ...session,
        active: undefined,
        results: [next, ...session.results.filter((r) => r.caseId !== next.caseId)],
      })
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
          game={game ?? session.active ?? session.results[0]}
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
              <Dossier
                caseId={game.caseId}
                key={route.current}
                scene={route.current}
                mode={game.mode}
                choose={choose}
              />
            ) : (
              <Results
                entries={route.entries}
                result={route.current}
                replay={() => requestStart(game.mode, game.caseId)}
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
                ? '¿Reemplazar la partida?'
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
          ) : panel === 'restart' && pending ? (
            <>
              <p>
                Tienes una partida de «{session.active && caseInfo(session.active.caseId).name}» en{' '}
                {session.active?.mode}. Si abres «{caseInfo(pending.caseId).name}» en {pending.mode},
                perderás el recorrido en curso.
              </p>
              <button className="wine" onClick={() => begin(pending.mode, pending.caseId)}>
                Empezar nueva partida
              </button>
              <button className="outline" onClick={resume}>
                Continuar partida
              </button>
            </>
          ) : (
            <>
              <p>
                Esta pestaña conserva una partida y el último resultado de cada caso durante la sesión.
                La barra indica cuántas decisiones llevas de las previstas en tu recorrido.
              </p>
              {session.active && (
                <button className="wine" onClick={resume}>
                  Continuar «{caseInfo(session.active.caseId).name}» · {session.active.mode}
                  <ArrowRight />
                </button>
              )}
              {session.results.length > 0 && <p>Resultados de la sesión</p>}
              {session.results.map((saved) => (
                <button
                  key={saved.caseId}
                  className="outline"
                  onClick={() => {
                    setPanel(undefined)
                    set({ ...session, open: true, viewing: saved.caseId })
                  }}
                >
                  {caseInfo(saved.caseId).name} · {saved.mode}
                  <ArrowRight />
                </button>
              ))}
              {!session.results.length && !session.active && (
                <p>Abre cualquier expediente para empezar.</p>
              )}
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
