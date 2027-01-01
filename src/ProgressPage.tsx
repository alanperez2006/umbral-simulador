import { useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  FolderOpen,
  KeyRound,
  Mail,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react'
import { type CaseId } from './case.ts'
import { cases, caseInfo } from './catalog.ts'
import {
  countCases,
  modes,
  parseBackup,
  resolveGame,
  serialize,
  type Progress,
  type Session,
  type Attempt,
  type Game,
} from './progress.ts'

type Props = {
  temporary: boolean
  session: Session
  overall: number
  resume: () => void
  home: () => void
  start: (id: CaseId) => void
  view: (index: number) => void
  load: (progress: Progress) => void
}
function CoinStacks() {
  return (
    <svg viewBox="0 0 36 30" fill="none" stroke="currentColor" aria-hidden="true">
      <ellipse cx="24" cy="6" rx="9.5" ry="3.5" />
      <path d="M14.5 6v6M33.5 6v13c0 2.3-6 3.8-12 3.5M14.5 10c0 4.8 19 4.8 19 0M20 17c6.5 1 13.5-.5 13.5-3M21 20c6.5 1 12.5-.6 12.5-3" />
      <ellipse cx="11" cy="15" rx="9.5" ry="3.5" />
      <path d="M1.5 15v9c0 5 19 5 19 0v-9M1.5 19.5c0 5 19 5 19 0" />
    </svg>
  )
}
function Bullseye() {
  return (
    <svg
      viewBox="0 0 26 26"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22.4 8.8A10.5 10.5 0 1 1 16.4 3M18 12a5.6 5.6 0 1 1-5.2-5.2M12.4 12.5l9-9m-2 2 .4-3L22 .6l.4 2.5 2.5.3-2 2.2z" />
      <circle cx="12.4" cy="12.5" r="1.35" />
    </svg>
  )
}
const topics = {
  acceso: {
    icon: KeyRound,
    title: 'Gestión de accesos',
    name: 'Un acceso para ayer',
    serial: '000743',
    intro: 'Revisa quién autoriza el acceso, qué permisos se solicitan y durante cuánto tiempo.',
  },
  correo: {
    icon: Mail,
    title: 'Señales de alerta',
    name: 'Correo sospechoso',
    serial: '000744',
    intro: 'Identifica qué señales del mensaje te ayudan a comprobar su origen.',
  },
  control: {
    icon: CoinStacks,
    title: 'Control y conciliación',
    name: 'Control de pagos',
    serial: '000745',
    intro: 'Revisa qué evidencia permite saber si se completó el control de pagos.',
  },
  muelle: {
    icon: CalendarDays,
    title: 'Continuidad operativa',
    name: 'Turnos en papel',
    serial: '000746',
    intro: 'Distingue qué acredita una copia de recepción y qué permite asignar un turno.',
  },
} satisfies Record<
  CaseId,
  {
    icon: typeof KeyRound | typeof CoinStacks
    title: string
    name: string
    serial: string
    intro: string
  }
>
const dateFormat = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })
const hourFormat = new Intl.DateTimeFormat('es-PE', { hour: 'numeric', minute: '2-digit', hour12: true })
function recordDate(time: number) {
  const day = new Date(time)
  const now = new Date()
  const label = day.toDateString()
  if (label === now.toDateString()) return 'Hoy, ' + hourFormat.format(day)
  now.setDate(now.getDate() - 1)
  if (label === now.toDateString()) return 'Ayer, ' + hourFormat.format(day)
  return dateFormat.format(day)
}
const number = (i: number) => String(i).padStart(2, '0')
const attempts = (n: number) => (n === 1 ? '1 intento' : n + ' intentos')
function outcome(game: Attempt) {
  const { current } = resolveGame(game)
  if (typeof current !== 'object') throw Error('Intento sin terminar')
  return current
}
function Backups({ session, load }: Pick<Props, 'session' | 'load'>) {
  const file = useRef<HTMLInputElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [candidate, confirm] = useState<Progress>()
  const [notice, notify] = useState('')
  function download() {
    const href = URL.createObjectURL(new Blob([serialize(session)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = href
    a.download = 'UMBRAL-progreso-' + new Date().toISOString().slice(0, 10) + '.json'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(href), 30000)
    notify('Copia preparada. Guarda el archivo para recuperar tu progreso.')
  }
  async function read(source: File) {
    try {
      const progress = parseBackup(await source.text())
      confirm(progress)
      notify('')
      dialog.current?.showModal()
    } catch {
      notify('Copia inválida o incompatible. Tu progreso sigue intacto.')
    }
  }
  return (
    <div className="backups">
      <button className="outline" onClick={download}>
        <Download />
        Exportar progreso
      </button>
      <button className="outline" onClick={() => file.current?.click()}>
        <Upload />
        Importar progreso
      </button>
      <input
        hidden
        ref={file}
        type="file"
        accept=".json,application/json"
        aria-label="Copia de progreso"
        onChange={(e) => {
          const source = e.target.files?.[0]
          e.target.value = ''
          if (source) void read(source)
        }}
      />
      <p role="status">{notice}</p>
      <dialog ref={dialog} aria-labelledby="import-title">
        <div className="modal">
          <button className="close" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
            <X />
          </button>
          <span className="eyebrow ruled">Archivo UMBRAL</span>
          <h2 id="import-title">Importar progreso</h2>
          {candidate && (
            <>
              <p>
                La copia contiene {attempts(candidate.results.length)} y{' '}
                {candidate.active ? 'una partida en curso' : 'ninguna partida en curso'}.
              </p>
              <p>
                Se reemplazarán el historial y la partida de este navegador. Puedes cancelar y exportar
                primero tu progreso actual.
              </p>
              <button className="outline" onClick={() => dialog.current?.close()}>
                Cancelar
              </button>
              <button
                className="wine"
                onClick={() => {
                  dialog.current?.close()
                  load(candidate)
                  notify('Progreso importado.')
                }}
              >
                Reemplazar mi progreso
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}

function RecordSheet({
  game,
  order,
  serial,
  onOpen,
}: {
  game: Attempt | Game
  order: number
  serial: number
  onOpen: () => void
}) {
  const done = 'finishedAt' in game
  const timestamp = done ? game.finishedAt : game.updatedAt
  const id = game.caseId
  const item = topics[id]
  const { entries } = resolveGame(game)
  const summary = done
    ? entries.at(-1)!.choice.recap
    : game.path.length
      ? 'Aún tienes decisiones por tomar. Retoma el caso en la decisión ' + (game.path.length + 1) + '.'
      : 'Aún tienes pendiente tu primera decisión.'
  return (
    <article className={done ? 'record completed' : 'record ongoing'}>
      <span className={'record-photo ' + id} aria-hidden="true" />
      <div className="record-copy">
        <h3>
          <span>Caso {caseInfo(id).number}</span> · {item.name}
        </h3>
        <p>
          Intento {order} · <b>{done ? 'Completado' : 'En progreso'}</b> · {game.mode}
        </p>
        <div title={done ? outcome(game).title : undefined}>
          {done ? <CheckCircle2 /> : <Clock3 />}
          <span>{summary}</span>
        </div>
      </div>
      <div className="record-link">
        <span>
          <CalendarDays />
          {timestamp ? (
            <time
              dateTime={new Date(timestamp).toISOString()}
              title={new Date(timestamp).toLocaleString('es-PE')}
            >
              {recordDate(timestamp)}
            </time>
          ) : (
            'Sesión anterior'
          )}
        </span>
        <button className="outline" onClick={onOpen}>
          {done ? 'Ver resultado' : 'Continuar'} <ArrowRight />
        </button>
      </div>
      <small aria-hidden="true">
        <span>EXP. {item.serial}</span>
        <span>REG. D-{String(serial).padStart(4, '0')}</span>
      </small>
    </article>
  )
}

export function ProgressPage({ temporary, session, overall, home, resume, start, view, load }: Props) {
  const { results, active } = session
  const [filters, setFilters] = useState(false)
  const [caseFilter, filterCase] = useState('')
  const [modeFilter, filterMode] = useState('')
  const [extra, setExtra] = useState(0)
  const showActive =
    active &&
    (!caseFilter || caseFilter === active.caseId) &&
    (!modeFilter || modeFilter === active.mode)
  const limit = (showActive ? 2 : 3) + extra
  const done = countCases(session)
  const grouped = cases.map((c) => {
    const latest = results.findIndex((r) => r.caseId === c.image)
    const n = results.filter((r) => r.caseId === c.image).length
    return { ...caseInfo(c.image), latest, n, current: active?.caseId === c.image }
  })
  const numbers = new Map(grouped.map((c) => [c.image, c.n]))
  const records = results
    .map((r, index) => {
      const order = numbers.get(r.caseId)!
      numbers.set(r.caseId, order - 1)
      return { r, index, order }
    })
    .filter(
      ({ r }) => (!caseFilter || r.caseId === caseFilter) && (!modeFilter || r.mode === modeFilter),
    )
  const next = grouped.find((c) => !c.n)
  return (
    <div className="progress-page">
      <section className="progress-top">
        <div className="progress-cover">
          <div className="archive-art" aria-hidden="true" />
          <div className="crumb">
            <button onClick={home}>Archivo</button> / <b>Mi progreso</b>
          </div>
          <h1>Tu archivo de aprendizaje</h1>
          <p className="intro">
            Aquí encuentras el estado de tus expedientes, el historial de tus decisiones y las lecciones
            que has incorporado.
          </p>
        </div>
        <div className="progress-summary">
          <div className="folder-shell">
            <div className="score-sheet">
              <div>
                <FolderOpen />
                <strong>
                  {done} de {cases.length}
                </strong>
                expedientes
              </div>
              <div>
                <span className="ring" style={{ '--percent': overall + '%' } as CSSProperties}>
                  <strong>{overall} %</strong>
                </span>
              </div>
              <div>
                <Bullseye />
                <strong>{results.length}</strong>
                {results.length === 1 ? 'intento' : 'intentos'}
              </div>
              <button className="wine" onClick={active ? resume : next ? () => start(next.image) : home}>
                {active
                  ? 'Continuar caso'
                  : next
                    ? done
                      ? 'Siguiente caso'
                      : 'Empezar caso'
                    : 'Volver al archivo'}
                <ArrowRight />
              </button>
            </div>
          </div>
          <Backups
            session={session}
            load={(data) => {
              filterCase('')
              filterMode('')
              setExtra(0)
              load(data)
            }}
          />
        </div>
      </section>
      <div className="progress-columns">
        <section className="personal-cases">
          <h2 className="ruled">Tus expedientes</h2>
          <div className="case-drawers">
            {grouped.map((c) => {
              const state = c.current ? 'En curso' : c.n ? 'Completado' : 'Pendiente'
              const label = c.current ? 'Continuar' : c.n ? 'Ver resultado' : 'Abrir expediente'
              return (
                <button
                  key={c.image}
                  data-case={c.image}
                  className="folder-shell drawer"
                  aria-label={label + ' · ' + c.name + ' · ' + state + ' · ' + attempts(c.n)}
                  onClick={c.current ? resume : c.n ? () => view(c.latest) : () => start(c.image)}
                >
                  <span className="tab-no">EXP. {c.number}</span>
                  <span className="drawer-sheet">
                    <span className={'record-photo ' + c.image} aria-hidden="true" />
                    <b>Caso {c.number}</b>
                    <strong>{topics[c.image].name}</strong>
                    <span className="stamp">{state}</span>
                    <small>N.° {topics[c.image].serial}</small>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
        <section className="history">
          <div className="history-title">
            <h2 className="ruled">Historial de decisiones</h2>
            <button
              className="outline"
              aria-label="Filtros"
              aria-expanded={filters}
              aria-controls="history-filters"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal />
              Filtros{caseFilter || modeFilter ? ' · ' + (records.length + (showActive ? 1 : 0)) : ''}
            </button>
          </div>
          <p className="intro">
            Registro de tus decisiones más recientes. Revisa los resultados, refuerza aprendizajes y
            vuelve a intentarlo si lo necesitas.
          </p>
          <div id="history-filters" hidden={!filters}>
            <select
              aria-label="Filtrar por expediente"
              value={caseFilter}
              onChange={(e) => {
                filterCase(e.target.value)
                setExtra(0)
              }}
            >
              <option value="">Todos los expedientes</option>
              {grouped.map((c) => (
                <option key={c.image} value={c.image}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar por modo"
              value={modeFilter}
              onChange={(e) => {
                filterMode(e.target.value)
                setExtra(0)
              }}
            >
              <option value="">Ambos modos</option>
              {modes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="history-papers" aria-live="polite">
            {showActive && (
              <RecordSheet
                game={active}
                order={1 + results.filter((r) => r.caseId === active.caseId).length}
                serial={results.length + 1}
                onOpen={resume}
              />
            )}
            {records.slice(0, limit).map(({ r, index, order }) => (
              <RecordSheet
                key={index}
                game={r}
                order={order}
                serial={results.length - index}
                onOpen={() => view(index)}
              />
            ))}
            {!records.length && !showActive && (
              <div className="paper-note">
                {caseFilter || modeFilter ? (
                  <>
                    <p>Ningún intento terminado coincide con los filtros.</p>
                    <button
                      className="outline"
                      onClick={() => {
                        filterCase('')
                        filterMode('')
                      }}
                    >
                      Quitar filtros
                    </button>
                  </>
                ) : (
                  <>
                    <h3>Tu primer registro</h3>
                    <p>
                      Cuando termines un expediente, aquí encontrarás la fecha, el modo y el resultado de
                      cada intento.
                    </p>
                    {!active && (
                      <button className="outline" onClick={home}>
                        Explorar casos <ArrowRight />
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
          {records.length > limit && (
            <button className="outline more" onClick={() => setExtra(extra + 3)}>
              Ver más intentos
            </button>
          )}
        </section>
        <section className="learnings">
          <h2 className="ruled">Lecciones de tu recorrido</h2>
          <div className="lesson-pages folder-shell">
            <div className="learning-sheet">
              <span className="stamp" aria-hidden="true">
                Lecciones
                <br />
                del caso
              </span>
              {grouped.map((c) => {
                const { icon: Icon, title, intro } = topics[c.image]
                const hasResult = c.latest >= 0
                const note = hasResult ? outcome(results[c.latest]).lesson : intro
                return (
                  <button
                    key={c.image}
                    className="learning"
                    title={
                      hasResult
                        ? 'Ver el último resultado'
                        : c.current
                          ? 'Continuar caso'
                          : 'Abrir expediente'
                    }
                    onClick={
                      hasResult ? () => view(c.latest) : c.current ? resume : () => start(c.image)
                    }
                  >
                    <Icon />
                    <b>{c.number}</b>
                    <span>
                      <strong>{title}</strong>
                      {note}
                    </span>
                  </button>
                )
              })}
              <span className="folio" aria-hidden="true" />
            </div>
          </div>
        </section>
      </div>
      {!temporary && (
        <p className="local-note">
          Tu progreso se guarda en este navegador. Exporta una copia para llevarlo a otro dispositivo.
        </p>
      )}
    </div>
  )
}
