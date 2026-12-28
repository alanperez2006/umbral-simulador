import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'

test('Control: las alertas siguen pendientes aunque la revisión ya se realizó', () => {
  const { current, entries } = resolveRoute([1, 0, 0], 'control')
  assert.deepEqual(
    entries.map((e) => e.scene),
    ['cierre', 'omision', 'hallazgos'],
  )
  assert.match(current.considered, /tres alertas siguen abiertas/)
  assert.match(current.considered, /impacto está por determinar/)
  assert.match(entries[2].choice.recap, /Tesorería/)
})

test('Una ruta de otro caso o con un identificador inválido no se interpreta como acceso', () => {
  assert.throws(() => resolveRoute([], 'desconocido'))
  assert.throws(() => resolveRoute([0, 1, 0], 'control'))
  assert.throws(() => resolveRoute([1, 0, 0], 'correo'))
  assert.equal(resolveRoute([]).current, 'solicitud')
})

test('Control: distingue evidencia ausente, omisión confirmada y revisión tardía', () => {
  const { entries } = resolveRoute([1, 0, 0], 'control')
  assert.match(entries[0].step.fact, /falta la constancia/)
  assert.match(entries[1].step.message, /no revisamos los pagos/)
  assert.match(entries[2].step.message, /5:40/)
  assert.match(resolveRoute([0, 0], 'control').current.lesson, /todavía debe realizarse/)
  assert.match(resolveRoute([2], 'control').current.considered, /aún se desconoce/)
})
