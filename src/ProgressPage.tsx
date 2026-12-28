import { useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coins,
  Download,
  FolderOpen,
  KeyRound,
  Mail,
  SlidersHorizontal,
  Target,
  Upload,
  X,
} from 'lucide-react'
import { resolveRoute, type CaseId } from './case.ts'
import { cases, caseInfo, photo } from './catalog.ts'
import {
  countCases,
  modes,
  parseBackup,
  serialize,
  type Progress,
  type Session,
  type Attempt,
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
const topics = {
  acceso: { icon: KeyRound, title: 'Gestión de accesos' },
  correo: { icon: Mail, title: 'Señales de alerta' },
  control: { icon: Coins, title: 'Control y conciliación' },
}
const dateFormat = new Intl.DateTimeFormat('es-PE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const number = (i: number) => String(i).padStart(2, '0')
const attempts = (n: number) => (n === 1 ? '1 intento' : n + ' intentos')
function outcome(game: Attempt) {
  const { current } = resolveRoute(game.path, game.caseId)
  if (typeof current === 'string') throw Error('Intento sin terminar')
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

function Photograph({ id }: { id: CaseId }) {
  return (
    <span className={'record-photo ' + id} aria-hidden="true">
      <img src={photo(id)} alt="" />
    </span>
  )
}

export function ProgressPage({ temporary, session, overall, home, resume, start, view, load }: Props) {
  const { results, active } = session
  const [filters, setFilters] = useState(false)
  const [caseFilter, filterCase] = useState('')
  const [modeFilter, filterMode] = useState('')
  const [limit, setLimit] = useState(4)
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
            Consulta el estado de tus expedientes, revisa tus decisiones y repasa las lecciones de cada
            caso.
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
                <Target />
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
              setLimit(4)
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
                    <Photograph id={c.image} />
                    <b>Caso {c.number}</b>
                    <strong>{c.name}</strong>
                    <span className="stamp">{state}</span>
                    <small>
                      {c.current
                        ? active?.mode
                        : c.n
                          ? attempts(c.n) + ' · ' + results[c.latest].mode
                          : 'Abrir expediente'}{' '}
                      <ArrowRight />
                    </small>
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
              aria-expanded={filters}
              aria-controls="history-filters"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal />
              Filtros{caseFilter || modeFilter ? ' · ' + records.length : ''}
            </button>
          </div>
          <p className="intro">
            Revisa tus intentos más recientes y descubre cómo cambió el resultado de tus decisiones.
          </p>
          <div id="history-filters" hidden={!filters}>
            <select
              aria-label="Filtrar por expediente"
              value={caseFilter}
              onChange={(e) => {
                filterCase(e.target.value)
                setLimit(4)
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
                setLimit(4)
              }}
            >
              <option value="">Ambos modos</option>
              {modes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="history-papers" aria-live="polite">
            {active &&
              (!caseFilter || caseFilter === active.caseId) &&
              (!modeFilter || modeFilter === active.mode) && (
                <article className="record ongoing">
                  <Photograph id={active.caseId} />
                  <div className="record-copy">
                    <h3>
                      <span>Caso {caseInfo(active.caseId).number}</span> {caseInfo(active.caseId).name}
                    </h3>
                    <p>En curso · {active.mode}</p>
                    <div>
                      <Clock3 />
                      {active.path.length
                        ? 'Retoma el caso en la decisión ' + (active.path.length + 1) + '.'
                        : 'Toma tu primera decisión.'}
                    </div>
                  </div>
                  <button className="outline" onClick={resume}>
                    Continuar <ArrowRight />
                  </button>
                </article>
              )}
            {records.slice(0, limit).map(({ r, index, order }) => {
              const c = caseInfo(r.caseId)
              return (
                <article className="record completed" key={index}>
                  <Photograph id={r.caseId} />
                  <div className="record-copy">
                    <h3>
                      <span>Caso {c.number}</span> {c.name}
                    </h3>
                    <p>
                      Intento {order} · {r.mode}
                    </p>
                    <div>
                      <CheckCircle2 />
                      {outcome(r).title}
                    </div>
                  </div>
                  <div className="record-link">
                    <span>
                      <CalendarDays />
                      {r.finishedAt ? dateFormat.format(r.finishedAt) : 'Sesión anterior'}
                    </span>
                    <button className="outline" onClick={() => view(index)}>
                      Ver resultado <ArrowRight />
                    </button>
                  </div>
                  <small aria-hidden="true">
                    REG. D-{String(results.length - index).padStart(4, '0')}
                  </small>
                </article>
              )
            })}
            {!records.length && (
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
            <button className="outline more" onClick={() => setLimit(limit + 4)}>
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
              {grouped
                .filter((c) => c.n)
                .map((c) => {
                  const { icon: Icon, title } = topics[c.image]
                  return (
                    <button key={c.image} onClick={() => view(c.latest)} className="learning">
                      <Icon />
                      <b>{c.number}</b>
                      <span>
                        <strong>{title}</strong>
                        {outcome(results[c.latest]).lesson}
                      </span>
                    </button>
                  )
                })}
              {!done && (
                <div className="learning first">
                  <KeyRound />
                  <span>
                    <strong>Un lugar para repasar</strong>Al completar cada caso, podrás volver a su
                    última lección y consultar las decisiones que tomaste.
                  </span>
                </div>
              )}
              <span className="folio" aria-hidden="true">
                REG.　 0147-B
                <br />
                FOLIO　{number(done)}
                <br />
                ARCH.　 UMB
              </span>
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
