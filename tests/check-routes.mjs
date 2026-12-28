import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'

export function checkRoutes(caseId, steps, expected) {
  const seen = new Set()
  const endings = {}
  function visit(path, history) {
    const { current, entries } = resolveRoute(path, caseId)
    assert.deepEqual(
      entries.map(({ choice }) => choice.recap),
      history,
    )
    if (typeof current !== 'string') {
      for (const key of ['title', 'considered', 'review', 'lesson']) assert.ok(current[key]?.trim())
      endings[path.join('')] = current.title
      assert.throws(() => resolveRoute([...path, 0], caseId))
      return
    }
    assert.ok(path.length < 3)
    seen.add(current)
    const step = steps[current]
    assert.ok(step.hint && step.concept[0] && step.concept[1] && step.question && step.message)
    assert.equal(step.choices.length, 3)
    step.choices.forEach((choice, index) => {
      assert.ok(choice.recap && choice.action && choice.detail)
      visit([...path, index], [...history, choice.recap])
    })
  }
  visit([], [])
  assert.deepEqual(seen, new Set(Object.keys(steps)))
  assert.deepEqual(endings, expected)
  assert.equal(new Set(Object.values(endings)).size, 9)
}
