import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { caseSteps, resolveRoute } from '../src/case.ts'
import { expected } from './check-routes.mjs'

const ids = Object.keys(caseSteps)
const url = new URL('../dist-offline/index.html', import.meta.url).href
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })

async function checkLayout(page) {
  const overflow = await page.evaluate(() => {
    const items = document.querySelectorAll(
      'header button, .file button, .steps li, .action, .option, .intro, .facts li, .controls button, .entry p, .headingResult, .help summary, details p',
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

const dossierStates = {
  solicitud: 'Pendiente',
  seguimiento: 'Perfil activo sin autorización',
  limitado: 'Solo consulta aprobada',
  amplio: 'Excepción pendiente',
  alcance: 'Pendiente',
  cierre: 'Sin constancia',
  rectificacion: 'Omitida al cierre',
  omision: 'Omitida al cierre',
  hallazgos: 'Tres alertas por validar',
  mensaje: 'Origen sin verificar',
  pagina: 'Enlace abierto sin ingresar datos',
  datos: 'Envío simulado de datos',
  confirmacion: 'Proveedor consultado y reporte recibido',
}

async function checkRoute(page, id, mode, key, title) {
  const { entries, current } = resolveRoute(Array.from(key, Number), id)
  const card = page.locator('.file[data-photo="' + id + '"]')
  const name = await card.locator('h3').innerText()
  const number = await card.locator('.ruled').textContent()
  await card.locator('button').click()
  assert.equal(await page.locator('h1').innerText(), name)
  assert.equal(await page.locator('.badge').innerText(), mode)
  for (const [i, { scene, step, choice }] of entries.entries()) {
    const phases = page.locator('.steps li')
    assert.equal(await page.locator('.steps [aria-current]').textContent(), String(i + 1) + step.phase)
    assert.equal(
      await page.locator('.meter > span:last-child').innerText(),
      Math.round((100 * i) / (await phases.count())) + ' %',
    )
    assert.equal(await page.locator('.crumb b').textContent(), number)
    assert.equal(await page.locator('.message .intro').textContent(), step.message)
    assert.ok((await page.locator('.facts').textContent()).includes(dossierStates[scene]), scene)
    assert.equal(await page.locator('main input,main a').count(), 0)
    assert.equal(await page.locator('.option').count(), step.choices.length)
    const help = page.locator('.help:visible')
    if (mode === 'Aprendizaje') {
      assert.equal(await help.count(), 1)
      assert.equal(await help.locator('details[open]').count(), 0)
      for (const [n, text] of [step.hint, step.concept.join('')].entries()) {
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
    await page.locator('.entry p').allTextContents(),
    entries.map((e) => e.choice.recap),
  )
  assert.deepEqual(await page.locator('.analysis .intro').allTextContents(), [
    current.considered,
    current.review,
  ])
  assert.equal(await page.locator('.lesson p').textContent(), current.lesson)
  await checkLayout(page)
  await page.getByRole('button', { name: 'Volver al archivo' }).click()
}

async function checkSession(page) {
  const click = (name) => page.getByRole('button', { name, exact: true }).click()
  await page.reload()
  await click('Completados (' + ids.length + ')')
  assert.equal(await page.locator('.file').count(), ids.length)
  await page.locator('.file[data-photo="control"] button').click()
  await page.locator('.option').nth(1).click()
  await page.reload()
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Revisión')
  await click('Mi progreso')
  assert.equal(await page.locator('dialog .outline').count(), ids.length)
  await page.locator('dialog .outline').filter({ hasText: 'Un acceso para ayer' }).click()
  await page.reload()
  assert.match(await page.locator('.headingResult h3').innerText(), /Un acceso para ayer/)
  await click('Repetir caso')
  await click('Continuar partida')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '2Revisión')
  await click('Casos')
  await page.getByRole('searchbox').fill('revision semanal')
  await click('Continuar')
  await page.locator('.option').first().click()
  await page.locator('.option').first().click()
  await click('Repetir caso')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '1Cierre')
  await click('Casos')
  await page.locator('.file[data-photo="correo"] button').click()
  await click('Empezar nueva partida')
  assert.equal(await page.locator('.steps [aria-current]').textContent(), '1Mensaje')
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

async function run(width) {
  const page = await browser.newPage({
    viewport: { width, height: 850 },
    offline: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url())
  })
  await page.goto(url)
  await page.waitForSelector('.file')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  assert.deepEqual(
    await page.locator('.file').evaluateAll((cards) => cards.map((c) => c.dataset.photo).sort()),
    [...ids].sort(),
  )
  assert.doesNotMatch(await page.locator('[data-photo="control"] .stamp').textContent(), /omitido/i)
  await checkLayout(page)
  for (const mode of ['Aprendizaje', 'Práctica']) {
    await page.getByRole('button', { name: mode, exact: true }).click()
    for (const id of ids) {
      for (const [key, title] of Object.entries(expected[id])) {
        try {
          await checkRoute(page, id, mode, key, title)
        } catch (err) {
          throw new Error([width, mode, id, key].join(' / '), { cause: err })
        }
      }
      console.log(width, mode, id, Object.keys(expected[id]).length, 'rutas correctas')
    }
    assert.equal(
      await page.locator('.tabs button').last().innerText(),
      'Completados (' + ids.length + ')',
    )
  }
  await checkSession(page)
  assert.deepEqual(errors, [])
  console.log(width, 'Sesión, filtros, reanudación y repetición correctos')
  await page.close()
}

try {
  await Promise.all([run(390), run(1440)])
} finally {
  await browser.close()
}
