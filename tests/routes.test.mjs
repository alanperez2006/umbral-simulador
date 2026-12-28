import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRoute, steps } from '../src/case.ts'

test('Todas las alternativas llegan a un cierre único en hasta tres decisiones', () => {
  const seen = new Set()
  const outcomes = new Set()
  const visit = (path) => {
    const { current, entries } = resolveRoute(path)
    assert.equal(entries.length, path.length)
    if (typeof current !== 'string') {
      for (const k of ['title', 'considered', 'review', 'lesson']) assert.ok(current[k]?.trim())
      assert.ok(!outcomes.has(current.title))
      outcomes.add(current.title)
      return
    }
    seen.add(current)
    assert.ok(path.length < 3)
    const step = steps[current]
    assert.ok(step.hint && step.concept[1])
    assert.ok(step.choices.length > 1)
    step.choices.forEach((choice, index) => {
      assert.ok(choice.recap)
      visit([...path, index])
    })
  }
  visit([])
  assert.deepEqual(seen, new Set(Object.keys(steps)))
  assert.equal(outcomes.size, 11)
})

test('Un alta inmediata lleva a seguimiento y conserva el desvío al escalar', () => {
  assert.equal(resolveRoute([0]).current, 'seguimiento')
  assert.equal(resolveRoute([0, 0]).current.title, 'Desviación detectada y escalada')
})

test('La excepción pendiente y el perfil autorizado tienen cierres distintos', () => {
  assert.equal(resolveRoute([1, 1, 0]).current.title, 'Excepción evaluada')
  assert.equal(resolveRoute([1, 0, 0]).current.title, 'Acceso limitado con seguimiento')
})

test('Se descartan decisiones inválidas o posteriores al cierre', () => {
  for (const invalid of [[2, 0], [-1], [1, 3], ['0'], [1, 0, 0, 0]])
    assert.throws(() => resolveRoute(invalid))
})
