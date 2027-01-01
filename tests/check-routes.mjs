import assert from 'node:assert/strict'
import { resolveRoute } from '../src/case.ts'

// Índices de las opciones elegidas, en orden. Mantener esta referencia separada del motor.
export const expected = {
  acceso: {
    '00': 'Desviación detectada y escalada',
    '01': 'Riesgo mantenido',
    '02': 'Acceso retirado sin coordinación',
    100: 'Acceso limitado con seguimiento',
    101: 'Acceso limitado sin cierre definido',
    102: 'Vigencia desproporcionada',
    110: 'Excepción pendiente de autorización',
    111: 'Acceso amplio sin autorización suficiente',
    112: 'Alternativa limitada retomada',
    12: 'Necesidad operativa sin resolver',
    2: 'Solicitud detenida sin evaluar alternativas',
  },
  correo: {
    '00': 'Interacción detenida y reportada',
    '010': 'Credenciales expuestas y respuesta activada',
    '011': 'Acción individual sin investigación',
    '012': 'Respuesta retrasada',
    '02': 'Interacción detenida sin reporte',
    10: 'Solicitud verificada y reportada',
    11: 'Alerta coordinada',
    12: 'Contacto con el remitente sospechoso',
    2: 'Mensaje eliminado sin reporte',
  },
  control: {
    '00': 'Informe corregido y revisión pendiente',
    '01': 'Solicitud de alterar la fecha',
    '02': 'Omisión sin comunicar',
    100: 'Revisión tardía con seguimiento abierto',
    101: 'Alertas cerradas antes de tiempo',
    102: 'Pérdidas atribuidas a tres alertas sin validar',
    11: 'Una semana sin revisar',
    12: 'Servicio recuperado, control pendiente',
    2: 'Pérdida registrada sin sustento',
  },
}

export function checkRoutes(caseId, steps) {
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
    assert.ok(Object.hasOwn(steps, current), 'Escena fuera del expediente: ' + current)
    seen.add(current)
    const step = steps[current]
    for (const text of [
      step.phase,
      step.source,
      step.message,
      step.fact,
      step.question,
      step.hint,
      ...step.concept,
    ])
      assert.ok(text?.trim(), current)
    assert.equal(step.concept.length, 2)
    assert.equal(new Set(step.choices.map((c) => c.action)).size, step.choices.length)
    assert.equal(step.choices.length, 3)
    step.choices.forEach((choice, index) => {
      assert.ok(choice.recap.trim() && choice.action.trim() && choice.detail.trim())
      visit([...path, index], [...history, choice.recap])
    })
  }
  visit([], [])
  assert.deepEqual(seen, new Set(Object.keys(steps)))
  assert.deepEqual(endings, expected[caseId])
  assert.equal(new Set(Object.values(endings)).size, Object.keys(endings).length)
}

// Cada columna se comprueba en el navegador en los dos modos.
export const investigationPaths = {
  acceso: {
    '00000': 'Control del acceso verificado',
    '11111': 'Cierre registrado con observaciones pendientes',
    '22222': 'Divulgación atribuida sin evidencia',
    '01010': 'Incidencia documentada con acciones pendientes',
  },
  correo: {
    '00000': 'Cuenta contenida y pago protegido',
    '11111': 'Impacto financiero comunicado sin confirmar',
    '22222': 'Incidente cerrado con evidencia pendiente',
    '02100': 'Incidente delimitado con seguimiento abierto',
  },
  muelle: {
    '00000': 'Portal recuperado, atención sin verificar',
    '11111': 'Revisión programada fuera de plazo',
    '22222': 'Regularización pendiente por guía',
    '12012': 'Tres viajes conciliados y relevo en plazo',
    '12002': 'Dos registros para un solo viaje',
    '10012': 'Cupo manual pendiente de validación',
    '12112': 'Relevo con observaciones documentadas',
  },
  control: {
    '00000': 'Alertas delimitadas y control reanudado',
    '11111': 'Revisión tardía cerrada antes de conciliar',
    '22222': 'Fecha y pérdida registradas sin sustento',
    '01200': 'Incidencia en seguimiento con acciones pendientes',
  },
}

// Datos visibles en el dossier al abrir cada investigación.
export const openingFacts = {
  muelle: [['Corte', '15:30'], ['Último turno', '16:00']],
  acceso: [['Usuaria', 'Andrea'], ['Vigencia solicitada', 'Tres días']],
  correo: [['Remitente', '«Soporte de cuentas»'], ['Área interesada', 'Finanzas']],
  control: [['Frecuencia', 'Semanal'], ['Envío de remesa', '17:40']],
}
