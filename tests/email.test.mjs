import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'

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
