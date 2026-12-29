import test from 'node:test'
import assert from 'node:assert/strict'
import { countCases, decide, migrate, parseBackup, serialize } from '../src/progress.ts'

const old = { last: { mode: 'Aprendizaje', path: [2] }, mode: 'Práctica', open: true }
test('Recupera una sesión antigua y conserva dos intentos sin duplicar el avance', () => {
  const previous = migrate(JSON.stringify(old))
  const active = { mode: 'Práctica', path: [1, 1], caseId: 'acceso' }
  const next = decide({ ...previous, active }, 0, Date.now())
  assert.equal(countCases(next), 1)
  assert.equal(next.results.length, 2)
  assert.equal(next.results[1].finishedAt, null)
  assert.deepEqual(
    next.results.map((a) => a.path),
    [[1, 1, 0], [2]],
  )
  assert.deepEqual(parseBackup(serialize(next)).results, next.results)
})
test('Rechaza copias con rutas incompletas, expedientes desconocidos y partidas ya terminadas', () => {
  const data = JSON.parse(serialize(migrate(JSON.stringify(old))))
  for (const change of [
    { caseId: 'otro' },
    { mode: 'x' },
    { path: [] },
    { path: [2, 0] },
    { path: [-1] },
    { finishedAt: 0 },
  ]) {
    assert.throws(() =>
      parseBackup(JSON.stringify({ ...data, results: [{ ...data.results[0], ...change }] })),
    )
  }
  assert.throws(() => parseBackup(JSON.stringify({ ...data, active: data.results[0] })))
  assert.throws(() => parseBackup(JSON.stringify({ ...data, schema: 'otro' })))
})

test('Recupera la fecha de la última decisión sin inventar una fecha en sesiones previas', () => {
  const session = migrate(
    JSON.stringify({ ...old, active: { caseId: 'acceso', mode: 'Práctica', path: [] } }),
  )
  assert.equal(session.active.updatedAt, undefined)
  const updated = decide(session, 1, 123456)
  assert.equal(parseBackup(serialize(updated)).active.updatedAt, 123456)
  assert.throws(() =>
    parseBackup(serialize({ ...updated, active: { ...updated.active, updatedAt: -1 } })),
  )
})
