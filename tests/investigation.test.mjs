import assert from 'node:assert/strict'
import test from 'node:test'
import { investigationEdition, investigations, resolveInvestigation } from '../src/investigaciones/index.ts'
import { decide, parseBackup, resolveGame, serialize } from '../src/progress.ts'
import { investigationPaths, openingFacts } from './check-routes.mjs'

for (const [id, definition] of Object.entries(investigations)) {
  test(id + ' · completa todas las combinaciones de cinco decisiones', () => {
    let visits = 0
    const titles = new Set()
    function visit(path) {
      const route = resolveInvestigation(path, id)
      assert.equal(route.entries.length, path.length)
      if (typeof route.current === 'object') {
        assert.equal(path.length, 5)
        for (const text of Object.values(route.current)) assert.ok(text.trim(), String(path))
        titles.add(route.current.title)
        visits++
        assert.throws(() => resolveInvestigation([...path, 0], id))
        return
      }
      const { step, phases, position } = route.investigation
      assert.equal(position, path.length)
      assert.equal(step.phase, phases[position])
      assert.equal(phases.length, definition.steps.length)
      assert.equal(step.facts.length, position === 0 ? 5 : 3)
      if (position === 0) assert.deepEqual(step.facts.slice(3), openingFacts[id])
      assert.ok(step.evidence.length >= 2)
      for (const doc of step.evidence) {
        assert.ok(doc.title.trim() && doc.source.trim())
        assert.ok(doc.text.trim())
      }
      assert.equal(new Set(step.choices.map((choice) => choice.action)).size, 3)
      assert.throws(() => resolveInvestigation([...path, -1], id))
      step.choices.forEach((choice, index) => {
        assert.ok(choice.detail.trim() && choice.impact.trim())
        visit([...path, index])
      })
    }
    visit([])
    assert.equal(visits, 243)
    assert.ok(titles.size >= 4)
    for (const [path, expected] of Object.entries(investigationPaths[id])) {
      assert.equal(resolveInvestigation(Array.from(path, Number), id).current.title, expected)
    }
  })
}

test('La estrategia modifica la evidencia y las medidas que quedan abiertas', () => {
  assert.match(resolveInvestigation([0, 1], 'acceso').investigation.step.evidence[0].text, /exportación generada/)
  assert.match(resolveInvestigation([0, 2], 'acceso').investigation.step.evidence[0].text, /No hay una descarga/)
  assert.match(resolveInvestigation([0, 1], 'correo').investigation.step.facts[0][1], /sesiones por verificar/)
  assert.match(resolveInvestigation([0, 0, 0, 1], 'correo').investigation.step.evidence[1].text, /instrucción anterior/)
  assert.match(resolveInvestigation([0, 0], 'control').investigation.step.message, /se pidió retener/)
  assert.match(resolveInvestigation([1, 2], 'control').investigation.step.message, /segunda instrucción/)
})

test('Una copia anterior conserva el guion y una nueva recuerda su edición al jugar y exportar', () => {
  const mode = 'Aprendizaje'
  const old = { mode, caseId: 'acceso', path: [2], finishedAt: 1 }
  const active = { mode, caseId: 'correo', edition: investigationEdition, path: [0, 1, 0, 0], updatedAt: 2 }
  const restored = parseBackup(serialize({ mode, active, results: [old] }))
  assert.deepEqual(restored.active, active)
  assert.deepEqual(restored.results, [old])
  assert.equal(resolveGame(old).current.title, 'Solicitud detenida sin evaluar alternativas')
  assert.equal(resolveGame(active).investigation.step.phase, 'Informe')
  const finished = decide({ ...restored, page: 'game' }, 0, 3)
  assert.equal(finished.active, undefined)
  assert.equal(finished.results[0].edition, investigationEdition)
  assert.deepEqual(parseBackup(serialize(finished)).results, finished.results)
  assert.throws(() => parseBackup(serialize({ ...restored, active: { ...active, edition: 'otro' } })))
})

test('Muelle · la cola, el pase y la reserva son evidencias distintas', () => {
  const step = (...path) => resolveInvestigation(path, 'muelle').investigation.step
  assert.match(step(1, 0).facts[0][1], /Solo firma/)
  assert.match(step(1, 2).facts[0][1], /dos firmas/)
  assert.match(step(1, 2, 1).evidence[0].text, /rechazada/)
  assert.match(step(1, 2, 2).evidence[0].text, /borró/)
  assert.match(step(1, 2, 0, 0).evidence[0].text, /dos filas.*en pausa/)
  assert.doesNotMatch(step(1, 2, 0, 1).evidence[0].text, /en pausa/)
  assert.match(step(1, 2, 0, 2).evidence[0].text, /Solo R8/)
  const active = { mode: 'Práctica', edition: investigationEdition, caseId: 'muelle', path: [1, 2, 0] }
  const data = { active, mode: active.mode, results: [] }
  assert.deepEqual(parseBackup(serialize(data)), data)
  assert.throws(() => parseBackup(serialize({ ...data, active: { ...active, edition: undefined } })))
})
