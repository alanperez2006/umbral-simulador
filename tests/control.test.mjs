import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'
import { controlSteps } from '../src/control.ts'
import { checkRoutes } from './check-routes.mjs'

test('Control: las nueve rutas distinguen la omisión, la revisión y el impacto', () => {
  checkRoutes('control', controlSteps, {
    '00': 'Informe corregido y revisión pendiente',
    '01': 'Solicitud de alterar la fecha',
    '02': 'Omisión sin comunicar',
    100: 'Revisión tardía con seguimiento abierto',
    101: 'Alertas cerradas antes de tiempo',
    102: 'Pérdidas atribuidas a tres alertas sin validar',
    11: 'Una semana sin revisar',
    12: 'Servicio recuperado, control pendiente',
    2: 'Pérdida registrada sin sustento',
  })
})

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
