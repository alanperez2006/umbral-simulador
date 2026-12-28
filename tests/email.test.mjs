import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'
import { emailSteps } from '../src/email.ts'
import { checkRoutes } from './check-routes.mjs'

test('Correo: cada acción lleva al análisis previsto', () => {
  checkRoutes('correo', emailSteps, {
    '00': 'Interacción detenida y reportada',
    '010': 'Credenciales expuestas y respuesta activada',
    '011': 'Acción individual sin investigación',
    '012': 'Respuesta retrasada',
    '02': 'Interacción detenida sin reporte',
    10: 'Solicitud verificada y reportada',
    11: 'Alerta coordinada',
    12: 'Contacto con el remitente sospechoso',
    2: 'Mensaje eliminado sin reporte',
  })
})

test('Correo: las rutas de consulta y exposición mantienen historias diferentes', () => {
  assert.deepEqual(
    resolveRoute([1, 0], 'correo').entries.map((e) => e.scene),
    ['mensaje', 'confirmacion'],
  )
  const report = resolveRoute([0, 1, 0], 'correo')
  assert.deepEqual(
    report.entries.map((e) => e.scene),
    ['mensaje', 'pagina', 'datos'],
  )
  assert.match(report.entries[2].step.hint, /Nunca incluyas tu contraseña/)
  assert.match(report.current.review, /portal oficial/)
  assert.match(resolveRoute([0, 0], 'correo').current.considered, /no ingresaste credenciales/)
})
