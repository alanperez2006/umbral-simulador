import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { caseSteps, title as accessTitle } from '../src/case.ts'
import { resolveInvestigation } from '../src/investigaciones/index.ts'
import { investigationPaths } from './check-routes.mjs'

const ids = Object.keys(caseSteps)
const caseTitles = {
  acceso: accessTitle,
  muelle: 'El último turno del muelle',
  correo: 'Una actualización pendiente',
  control: 'El control que no llegó al cierre',
}
const url = new URL('../dist-offline/index.html', import.meta.url).href
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })

async function checkLayout(page) {
  const overflow = await page.evaluate(() => {
    const items = document.querySelectorAll(
      'header button, .file button, .steps li, .action, .option, .intro, .facts li, .controls button, .entry p, .entry summary, .evidence summary, .headingResult, .help summary, details[open] p, .score-sheet button, .record button, .drawer-sheet strong, .learning, .backups button, .progress-page h1',
    )
    return [...items]
      .filter((el) => {
        const box = el.getBoundingClientRect()
        return (
          el.clientWidth &&
          (el.scrollWidth > el.clientWidth + 3 || box.left < -1 || box.right > innerWidth + 1)
        )
      })
      .map((el) => el.textContent.slice(0, 60))
  })
  assert.deepEqual(overflow, [], 'Texto o controles fuera de pantalla: ' + overflow.join(', '))
}

async function checkRoute(page, id, mode, key, title, inspectEvidence) {
  const { entries, current } = resolveInvestigation(Array.from(key, Number), id)
  const card = page.locator('.file[data-photo="' + id + '"]')
  const name = caseTitles[id]
  const number = await card.locator('.ruled').textContent()
  await card.locator('button').click()
  assert.equal(await page.locator('h1').innerText(), name)
  assert.equal(await page.locator('.badge').innerText(), mode)
  for (const [i, { step, choice }] of entries.entries()) {
    const phases = page.locator('.steps li')
    assert.equal(await phases.count(), 5)
    assert.equal(await page.locator('.steps [aria-current]').textContent(), String(i + 1) + step.phase)
    assert.equal(
      await page.locator('.meter > span:last-child').innerText(),
      Math.round((100 * i) / (await phases.count())) + ' %',
    )
    assert.equal(await page.locator('.crumb b').textContent(), number)
    assert.equal(await page.locator('.message .intro').textContent(), step.message)
    const facts = await page.locator('.facts li').allTextContents()
    if (id === 'muelle' && key === '12012') {
      const states = ['Fuera de línea', 'Talonario único', 'Una reserva con dos firmas', 'Reintentos en pausa', 'Cruce por guía']
      assert.ok(facts.some((fact) => fact.includes(states[i])), states[i])
    }
    assert.equal(facts.length, step.facts.length)
    for (const [index, [label, value]] of step.facts.entries()) {
      assert.ok(facts[index].includes(label) && facts[index].includes(value), label)
    }
    const docs = page.locator('.evidence details')
    assert.equal(await docs.count(), step.evidence.length)
    if (inspectEvidence) {
      for (const [index, doc] of step.evidence.entries()) {
        await docs.nth(index).locator('summary').click()
        assert.equal(await docs.nth(index).locator('p').innerText(), doc.text)
      }
      await checkLayout(page)
    }
    assert.equal(await page.locator('main input,main a').count(), 0)
    assert.equal(await page.locator('.option').count(), step.choices.length)
    const help = page.locator('.help:visible')
    if (mode === 'Aprendizaje') {
      assert.equal(await help.count(), 1)
      assert.equal(await help.locator('details[open]').count(), 0)
      for (const [n, text] of (inspectEvidence ? [step.hint, step.concept.join('')] : []).entries()) {
        const summary = help.locator('summary').nth(n)
        await summary.click()
        assert.equal(await help.locator('details[open] p').textContent(), text)
        await checkLayout(page)
        await summary.click()
      }
    } else assert.equal(await page.locator('.help').count(), 0)
    await checkLayout(page)
    const option = page.locator('.option').nth(Number(key[i]))
    assert.ok((await option.locator('.action').textContent()).endsWith(choice.action))
    await option.click()
  }
  assert.equal(await page.locator('.headingResult h3').innerText(), number + ': ' + name)
  assert.equal(await page.locator('.headingResult p').textContent(), title + ' · ' + mode)
  assert.equal(await page.locator('.meter > span:last-child').innerText(), '100 %')
  assert.deepEqual(
    await page.locator('.entry p:not(.impact)').allTextContents(),
    entries.map((e) => e.choice.recap),
  )
  if (inspectEvidence) {
    const disclosures = page.locator('.entry details')
    assert.equal(await disclosures.count(), entries.length)
    for (const row of await disclosures.all()) {
      assert.ok(await row.locator('.impact').isHidden())
      await row.locator('summary').click()
      assert.ok(await row.locator('.impact').isVisible())
    }
  }
  assert.deepEqual(await page.locator('.entry .impact').allTextContents(), entries.map((e) => e.choice.impact))
  assert.deepEqual(await page.locator('.analysis .intro').allTextContents(), [
    current.considered,
    current.review,
  ])
  assert.equal(await page.locator('.lesson p').textContent(), current.lesson)
  await checkLayout(page)
  await page.getByRole('button', { name: 'Volver al archivo' }).click()
}

async function checkArchiveArt(page) {
  const layout = await page.evaluate(() => {
    const folders = [...document.querySelectorAll('.drawer')].map((folder) => {
      const title = folder.querySelector('strong')
      const text = document.createRange()
      text.selectNodeContents(title)
      const image = folder.querySelector('.record-photo').getBoundingClientRect()
      const overlaps = [...text.getClientRects()].some(
        (line) =>
          line.top < image.bottom &&
          line.bottom > image.top &&
          line.right > image.left + image.width * 0.08 &&
          line.left < image.right - image.width * 0.08,
      )
      return { serial: folder.querySelector('small').textContent, overlaps }
    })
    const wrapped = [...document.querySelectorAll('.completed .outline')].some((button) => {
      const text = document.createRange()
      text.selectNodeContents(button.firstChild)
      return text.getClientRects().length > 1
    })
    return { folders, wrapped }
  })
  assert.deepEqual(
    layout.folders.filter((item) => item.overlaps),
    [],
    'El título invade la foto',
  )
  assert.equal(new Set(layout.folders.map((item) => item.serial)).size, ids.length)
  assert.equal(layout.wrapped, false, 'El texto de Ver resultado ocupa varias líneas')
  for (const record of await page.locator('.record').all()) {
    const serial = await record.locator('small span').first().innerText()
    assert.ok(
      layout.folders.some((item) => item.serial.endsWith(serial.slice(5))),
      serial,
    )
  }
}

async function checkSession(page) {
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.reload()
  await click('Completados (' + ids.length + ')')
  assert.equal(await page.locator('.file').count(), ids.length)
  await page.locator('.file[data-photo="control"] button').click()
  await page.locator('.option').nth(1).click()
  await page.reload()
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Cruce')
  await click('Mi progreso')
  await checkLayout(page)
  assert.equal(await page.locator('.learning').count(), ids.length)
  await checkArchiveArt(page)
  await click('Ver más intentos')
  assert.equal(await page.locator('.record').count(), 6)
  assert.equal(await page.locator('.ongoing time').count(), 1)
  assert.equal(await page.locator('.ongoing').count(), 1)
  assert.equal(await page.locator('.ring strong').textContent(), '100 %')
  const total = Object.values(investigationPaths).reduce((sum, routes) => sum + Object.keys(routes).length, 0) * 2
  assert.equal(
    await page.locator('.score-sheet>div').last().locator('strong').textContent(),
    String(total),
  )
  await page.locator('.drawer[data-case="acceso"]').click()
  await page.reload()
  assert.match(await page.locator('.headingResult h3').innerText(), /Un acceso para ayer/)
  await click('Repetir caso')
  await click('Continuar partida')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Cruce')
  await click('Casos')
  await page.getByRole('searchbox').fill('revision semanal')
  await click('Continuar')
  for (let i = 0; i < 4; i++) await page.locator('.option').first().click()
  await click('Repetir caso')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '1Cierre')
  await click('Casos')
  await page.locator('.file[data-photo="correo"] button').click()
  await click('Empezar nueva partida')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '1Correo')
  await page.evaluate(() => localStorage.removeItem('umbral.progreso.2'))
  await page.evaluate(() =>
    sessionStorage.setItem(
      'umbral.sesion.1',
      JSON.stringify({
        active: { caseId: 'correo', path: [1], mode: 'Práctica' },
        last: { path: [2], mode: 'Aprendizaje' },
        mode: 'Práctica',
        open: true,
      }),
    ),
  )
  await page.reload()
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Verificación')
  await page.locator('.option').first().click()
  await click('Volver al archivo')
  await click('Completados (2)')
  assert.equal(await page.locator('.file').count(), 2)
}

async function checkProgress(page) {
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await click('Mi progreso')
  assert.equal(await page.locator('.ring strong').innerText(), Math.round(200 / ids.length) + ' %')
  assert.equal(await page.locator('.record.completed').count(), 2)
  await click('Filtros')
  await page.getByLabel('Filtrar por expediente').selectOption('acceso')
  assert.equal(await page.locator('.record.completed').count(), 1)
  await page.getByLabel('Filtrar por modo').selectOption('Práctica')
  assert.equal(await page.locator('.record.completed').count(), 0)
  await click('Quitar filtros')
  await page.locator('.drawer[data-case="control"]').click()
  await page.locator('.option').nth(1).click()
  await click('Mi progreso')
  const [copy] = await Promise.all([page.waitForEvent('download'), click('Exportar progreso')])
  const file = await copy.path()
  const another = await page.context().newPage()
  await another.goto(url)
  await another.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  assert.equal(await another.locator('.record.completed').count(), 2)
  await another.getByRole('button', { name: 'Continuar caso', exact: true }).click()
  assert.equal(await another.locator('.steps [aria-current]').textContent(), '2Cruce')
  await click('Continuar caso')
  for (let i = 0; i < 4; i++) await page.locator('.option').first().click()
  await click('Mi progreso')
  assert.equal(await page.locator('.ring strong').innerText(), Math.round(300 / ids.length) + ' %')
  await another.locator('.record.completed').nth(2).waitFor()
  assert.equal(await another.locator('.ring strong').innerText(), Math.round(300 / ids.length) + ' %')
  await another.close()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({
    name: 'error.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await page.getByText(/Copia inválida/).waitFor()
  assert.equal(await page.locator('.record.completed').count(), 3)
  await input.setInputFiles(file)
  await click('Cancelar')
  assert.equal(await page.locator('.record.completed').count(), 3)
  await input.setInputFiles(file)
  await click('Reemplazar mi progreso')
  await page.reload()
  assert.equal(await page.locator('.record.completed').count(), 2)
  assert.equal(await page.locator('.ongoing').count(), 1)
  await page.locator('.record.completed').last().locator('button').click()
  assert.match(await page.locator('.headingResult p').textContent(), /Solicitud detenida/)
  await click('Volver a Mi progreso')
  await click('Continuar caso')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Cruce')
}

async function run(width) {
  const context = await browser.newContext({
    viewport: { width, height: 850 },
    offline: true,
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.goto(url)
  await page.waitForSelector('.file')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  await checkLayout(page)
  assert.equal(await page.locator('.record').count(), 0)
  assert.equal(await page.locator('.drawer .stamp').count(), ids.length)
  await page.getByRole('button', { name: 'Casos', exact: true }).click()
  assert.deepEqual(
    await page.locator('.file').evaluateAll((cards) => cards.map((c) => c.dataset.photo).sort()),
    [...ids].sort(),
  )
  assert.doesNotMatch(await page.locator('[data-photo="control"] .stamp').textContent(), /omitido/i)
  await checkLayout(page)
  const search = page.getByRole('searchbox')
  await search.fill('caida del sistema')
  assert.equal(await page.locator('.file').count(), 1)
  await page.getByRole('button', { name: 'Ciberseguridad (0)' }).click()
  assert.equal(await page.locator('.file').count(), 0)
  await page.getByRole('button', { name: 'Riesgo operacional (1)' }).click()
  assert.equal(await page.locator('.file .ruled').textContent(), 'Caso 04')
  await page.locator('.file button').click()
  await page.locator('.option').nth(1).click()
  await page.reload()
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Cupos')
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  const dock = page.locator('.drawer[data-case="muelle"]')
  assert.equal(await dock.locator('.stamp').textContent(), 'En curso')
  await dock.click()
  assert.match(await page.locator('.facts').textContent(), /Talonario único/)
  for (const i of [2, 0, 1, 2]) await page.locator('.option').nth(i).click()
  await page.getByRole('button', { name: 'Mi progreso', exact: true }).click()
  assert.equal(await dock.locator('.stamp').textContent(), 'Completado')
  assert.equal(await page.locator('.ring strong').textContent(), Math.round(100 / ids.length) + ' %')
  await dock.click()
  assert.match(await page.locator('.headingResult p').textContent(), /Tres viajes conciliados/)
  await page.evaluate(() => {
    localStorage.removeItem('umbral.progreso.2')
    sessionStorage.removeItem('umbral.progreso.2')
  })
  await page.reload()
  await page.locator('.tabs button').first().click()
  for (const mode of ['Aprendizaje', 'Práctica']) {
    await page.getByRole('button', { name: mode, exact: true }).click()
    for (const id of ids) {
      for (const [key, title] of Object.entries(investigationPaths[id])) {
        try {
          await checkRoute(page, id, mode, key, title, key === '00000')
        } catch (err) {
          throw new Error([width, mode, id, key].join(' / '), { cause: err })
        }
      }
      console.log(width, mode, id, Object.keys(investigationPaths[id]).length, 'rutas correctas')
    }
    assert.equal(
      await page.locator('.tabs button').last().innerText(),
      'Completados (' + ids.length + ')',
    )
  }
  await checkSession(page)
  await checkProgress(page)
  assert.deepEqual(errors, [])
  console.log(width, 'Sesión, filtros, reanudación y repetición correctos')
  await context.close()
}

try {
  await Promise.all([run(390), run(1440)])
} finally {
  await browser.close()
}
