import test from 'node:test'
import assert from 'node:assert/strict'
import { legacyCaseSteps as caseSteps, resolveRoute, steps } from '../src/case.ts'

import { checkRoutes, expected } from './check-routes.mjs'

test('Cada expediente original tiene una lista independiente de desenlaces esperados', () => {
  assert.deepEqual(Object.keys(caseSteps).sort(), Object.keys(expected).sort())
  const names = Object.values(caseSteps).flatMap((steps) => Object.keys(steps))
  assert.equal(new Set(names).size, names.length, 'Dos expedientes comparten un identificador de escena')
})

for (const [id, steps] of Object.entries(caseSteps)) {
  test(id + ' · todas las decisiones llevan al desenlace previsto', () => checkRoutes(id, steps))
}

test('Un permiso activo no demuestra que se haya utilizado', () => {
  assert.match(steps.seguimiento.hint, /se desconoce si Andrea lo usó/)
  assert.match(resolveRoute([0, 0]).current.review, /sin presuponer una exportación/)
})

test('Un alta inmediata lleva a seguimiento y conserva el desvío al escalar', () => {
  assert.equal(resolveRoute([0]).current, 'seguimiento')
  assert.equal(resolveRoute([0, 0]).current.title, 'Desviación detectada y escalada')
})

test('La excepción pendiente y el perfil autorizado tienen cierres distintos', () => {
  assert.equal(resolveRoute([1, 1, 0]).current.title, 'Excepción pendiente de autorización')
  assert.equal(resolveRoute([1, 0, 0]).current.title, 'Acceso limitado con seguimiento')
})

test('Se descartan decisiones inválidas o posteriores al cierre', () => {
  for (const invalid of [[2, 0], [-1], [1, 3], ['0'], [1, 0, 0, 0]])
    assert.throws(() => resolveRoute(invalid))
})
