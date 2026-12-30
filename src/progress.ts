import { caseSteps, resolveRoute, type CaseId, type Mode } from './case.ts'

import { investigationEdition, resolveInvestigation } from './investigaciones/index.ts'

export type Game = {
  mode: Mode
  path: number[]
  caseId: CaseId
  updatedAt?: number
  edition?: typeof investigationEdition
}

export function resolveGame({ edition, path, caseId }: Pick<Game, 'edition' | 'path' | 'caseId'>) {
  return edition === investigationEdition
    ? resolveInvestigation(path, caseId)
    : resolveRoute(path, caseId)
}
export type Attempt = Game & { finishedAt: number | null }
export type Progress = { active?: Game; results: Attempt[]; mode: Mode }
export type Session = Progress & { page: 'catalog' | 'game' | 'progress'; viewing?: number }
export const storageKey = 'umbral.progreso.2'
export const legacyKey = 'umbral.sesion.1'
export const modes: Mode[] = ['Aprendizaje', 'Práctica']
const schema = 'umbral-progreso-2'

export function serialize({ mode, active, results }: Progress) {
  return JSON.stringify({ schema, mode, active, results })
}

function validDate(value: number) {
  return Number.isSafeInteger(value) && value > 0 && Number.isFinite(new Date(value).getTime())
}

function validate(data: Progress, legacy = false): Progress {
  if (!data || !modes.includes(data.mode) || !Array.isArray(data.results))
    throw Error('Progreso inválido')
  function read(game: Game, active: boolean): Game {
    const { mode, path, edition, caseId = legacy ? 'acceso' : undefined } = game
    if (
      !caseId ||
      typeof caseId !== 'string' ||
      !Object.hasOwn(caseSteps, caseId) ||
      !modes.includes(mode) ||
      !Array.isArray(path) ||
      (edition !== undefined && edition !== investigationEdition) ||
      (typeof resolveGame({ path, caseId, edition }).current !== 'object') !== active
    )
      throw Error('Recorrido inválido')
    const restored = { mode, path, caseId, ...(edition ? { edition } : {}) }
    if (active && game.updatedAt !== undefined) {
      if (!validDate(game.updatedAt)) throw Error('Fecha inválida')
      return { ...restored, updatedAt: game.updatedAt }
    }
    return restored
  }
  const active = data.active === undefined ? undefined : read(data.active, true)
  const results = data.results.map((item) => {
    const finishedAt = legacy ? null : item.finishedAt
    if (finishedAt !== null && !validDate(finishedAt)) throw Error('Fecha inválida')
    return { ...read(item, false), finishedAt }
  })
  return { mode: data.mode, active, results }
}

export function parseBackup(raw: string) {
  const data = JSON.parse(raw)
  if (data?.schema !== schema) throw Error('Formato desconocido')
  return validate(data)
}

export function migrate(raw: string): Session {
  const old = JSON.parse(raw)
  const data = validate({ ...old, results: old.results ?? (old.last ? [old.last] : []) }, true)
  const index = data.results.findIndex((r) => r.caseId === old.viewing)
  return {
    ...data,
    page: old.open && (data.active || data.results.length) ? 'game' : 'catalog',
    viewing: index >= 0 ? index : undefined,
  }
}

export function restore(): Session {
  const initial: Session = { page: 'catalog', mode: 'Aprendizaje', results: [] }
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const data = parseBackup(raw)
      const saved = { ...data, page: 'catalog' as const }
      try {
        const view = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null')
        if (view?.page === 'progress') return { ...data, page: 'progress' }
        if (view?.page === 'game' && (data.active || data.results.length)) {
          const i = view.viewing
          return {
            ...data,
            page: 'game',
            viewing: Number.isInteger(i) && data.results[i] ? i : undefined,
          }
        }
      } catch {
        /* La vista de la pestaña es opcional. */
      }
      return saved
    }
  } catch {
    /* Sin almacenamiento persistente, aún se puede jugar. */
  }
  try {
    const legacy = sessionStorage.getItem(legacyKey)
    if (legacy) return migrate(legacy)
  } catch {
    /* Sesión anterior no disponible. */
  }
  return initial
}

export function decide(session: Session, index: number, finishedAt: number): Session {
  if (!session.active || session.viewing !== undefined) return session
  const active = { ...session.active, path: [...session.active.path, index] }
  if (typeof resolveGame(active).current !== 'object')
    return { ...session, active: { ...active, updatedAt: finishedAt } }
  return {
    ...session,
    active: undefined,
    results: [
      {
        caseId: active.caseId,
        mode: active.mode,
        path: active.path,
        ...(active.edition ? { edition: active.edition } : {}),
        finishedAt,
      },
      ...session.results,
    ],
  }
}

export function countCases(data: Progress) {
  return new Set(data.results.map((r) => r.caseId)).size
}
