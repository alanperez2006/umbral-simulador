import { decision, evidence, type Investigation } from './model.ts'

const closeState = ['Cierre con salvedad registrada', 'Cierre regular sin constancia', 'Cierre y pagos retenidos']
const bankState = ['Conciliación oficial solicitada', 'Devolución interna iniciada', 'Pérdida ingresada sin conciliación']

export const controlInvestigation: Investigation = {
  phases: ['Cierre', 'Cruce', 'Impacto', 'Control', 'Informe'],
  steps: [
    () => ({
      source: 'Cierre semanal · viernes 17:10',
      photo: 'control',
      message: 'El informe de la semana debe salir a las 17:30. El control de pagos duplicados figura en verde en el tablero, pero nadie adjuntó su revisión. Hay una remesa en cola y el gerente pide cerrar antes de que se vaya el suplente.',
      facts: [['Control', 'Revisión de pagos duplicados'], ['Corte', '17:30'], ['Constancia', 'Sin adjuntar'], ['Frecuencia', 'Semanal'], ['Envío de remesa', '17:40']],
      evidence: [
        evidence('Tablero de seguimiento', 'Operaciones · viernes 17:10', 'La fila «revisión semanal» aparece en verde desde que se generó el archivo de pagos. El registro de revisión independiente, firma y sus observaciones está vacío. El suplente está disponible hasta las 17:30.'),
        evidence('Instrucción de cierre', 'Tesorería · viernes 17:15', 'Las órdenes observadas pueden retenerse por referencia sin parar pagos ya conciliados. El informe admite una salvedad por control pendiente. El siguiente envío de la remesa es a las 17:40.'),
      ],
      question: '¿Qué dejas asentado antes del corte?',
      hint: 'El color del tablero y la revisión firmada provienen de procesos distintos. Busca qué puedes retener sin detener todo el cierre.',
      concept: ['Evidencia del control', 'Generar el archivo de pagos acredita una actividad del proceso. Una revisión independiente necesita su propia constancia.'],
      choices: [
        decision('Cerrar con salvedad y revisar la remesa', 'Documentar la falta de constancia, asignar al suplente y retener las órdenes observadas.', 'El informe hace visible el pendiente y las órdenes en observación se pueden controlar puntualmente.'),
        decision('Cerrar con el tablero en verde', 'Tomar el estado automático como constancia y mantener el envío de la remesa.', 'El informe comunica una revisión que el tablero no acredita. Se reduce la ventana para retener órdenes afectadas.', 'Rectifica el informe y adjunta la evidencia de revisión, con fecha real.'),
        decision('Retener todos los pagos y aplazar el cierre', 'Suspender el lote completo hasta contar con una conciliación firmada.', 'Se gana tiempo para revisar, pero se retrasan también pagos previamente conciliados.', 'Define qué órdenes requieren retención y acuerda un canal de cierre con salvedad.'),
      ],
    }),
    ([close]) => ({
      source: 'Cruce de órdenes · viernes 17:22',
      photo: 'alcance',
      message: 'El suplente encontró tres coincidencias de importe. Finanzas pide un criterio para decidir cuáles pueden avanzar antes de las 17:40. El archivo de cruce solo marca pares candidatos.',
      facts: [['Estado de cierre', closeState[close]], ['Coincidencias', '3 pares'], ['Confirmaciones definitivas', '0']],
      evidence: [
        evidence('Listado del cruce', 'Suplente de Operaciones · viernes 17:22', 'A: mismo proveedor, dos órdenes de S/ 4800, una sola factura. B: mismo proveedor y monto, facturas 50 y 51 por entregas distintas. C: importe idéntico, dos beneficiarios distintos y una referencia truncada. No se dispone todavía del detalle de esa referencia.'),
        evidence('Recepción y registros', 'Compras · viernes 17:25', 'A tiene un único acta de recepción. B tiene dos actas válidas y corresponden a las facturas 50 y 51. Para C, el reporte exportado corta la referencia en 12 caracteres. El comprobante completo puede consultarse al recuperar el sistema.'),
      ],
      question: '¿Qué tratamiento das a las tres alertas?',
      hint: 'Compara las actas y referencias. Un mismo monto puede corresponder a dos obligaciones distintas.',
      concept: ['Validación de coincidencias', 'Separa los candidatos con evidencia suficiente, las coincidencias descartadas y las alertas que requieren documentación adicional.'],
      choices: [
        decision('Resolver las alertas según su evidencia', 'Retener la segunda orden de A, validar B por sus actas y mantener C pendiente del comprobante.', 'Se prioriza el duplicado probable, se sustenta B y se evita una conclusión prematura sobre C.'),
        decision('Retener los tres pares como duplicados', 'Tratarlos de la misma forma hasta que el sistema pueda emitir las referencias completas.', 'Se demora una obligación válida de B y el cruce pasa a tratar coincidencias como duplicados sin comprobar.', 'Concilia cada caso por separado y revierte las retenciones de pagos debidamente sustentados.'),
        decision('Retener A y liberar B y C', 'Retener la segunda orden de A y liberar el resto si figuran con beneficiarios o facturas distintos.', 'Se contiene A y se sustenta B. C avanza con una referencia que todavía no se ha podido comprobar.', 'Verifica el estado de C y recupera su referencia completa antes de cerrar la alerta.'),
      ],
    }),
    ([close]) => ({
      source: 'Conciliación bancaria · lunes 9:15',
      photo: 'condiciones',
      message: close === 1
        ? 'El lunes, Tesorería ve una segunda instrucción de A con un identificador de remesa. Ese registro no muestra si el banco recibió el archivo antes de una posible cancelación.'
        : 'El lunes, Tesorería confirma que se pidió retener la segunda orden de A. El ERP muestra un identificador generado antes de la retención. Falta confirmar si el banco llegó a recibir la instrucción.',
      facts: [['Orden revisada', 'Segunda instrucción de A'], ['ERP', 'Identificador generado'], ['Banco', 'Origen del estado por validar']],
      evidence: [
        evidence('Bitácora del ERP', 'Tesorería · lunes 9:15', 'El identificador se genera antes de transmitir la remesa. La orden puede figurar «procesada» en el ERP aunque luego sea rechazada por el banco. La bitácora interna no contiene el acuse de aceptación.'),
        evidence('Estado bancario preliminar', 'Tesorería · lunes 9:20', 'Se visualiza un débito de S/ 4800, sin referencia completa en la vista preliminar. Coincide con el importe de la primera orden válida, así que no permite determinar si salió dos veces. Tesorería puede pedir el acuse y conciliar ambas referencias.'),
      ],
      question: '¿Qué registras como impacto a esta hora?',
      hint: 'Un débito por el importe correcto ya era esperado. ¿Qué dato permite distinguir la primera orden de la segunda?',
      concept: ['Impacto financiero', 'Conciliar una operación requiere vincular la instrucción y el movimiento bancario. Un monto compartido no acredita dos egresos.'],
      choices: [
        decision('Registrar posible impacto y pedir el acuse', 'Conciliar referencias y determinar si hubo un segundo egreso antes de cuantificar la pérdida.', 'Riesgo recibe un impacto pendiente con una comprobación específica a cargo de Tesorería.'),
        decision('Ordenar la devolución inmediata', 'Tratar el débito observado como duplicado y pedir al proveedor que devuelva el importe.', 'Se inicia una gestión de recuperación que podría afectar el pago válido.', 'Verifica si el importe corresponde a la primera orden antes de exigir una devolución.'),
        decision('Registrar S/ 4800 como pérdida confirmada', 'Usar el identificador de remesa y el débito visible como sustento de la pérdida.', 'Se reconoce una pérdida que las fuentes disponibles no permiten atribuir a la segunda instrucción.', 'Corrige el impacto y susténtalo con las referencias y acuses bancarios.'),
      ],
    }),
    ([, , banking]) => ({
      source: 'Control de contingencia · lunes 10:00',
      photo: 'control',
      message: 'El registro digital de revisiones sigue intermitente. La jefatura quiere un mecanismo que pueda operar antes de los próximos pagos. Tienes que definir responsabilidad, evidencia y un punto de revisión.',
      facts: [['Gestión del débito', bankState[banking]], ['Registro digital', 'Intermitente'], ['Próxima remesa', 'Lunes 11:00']],
      evidence: [
        evidence('Plan de cobertura', 'Jefatura de Operaciones · lunes 10:00', 'La persona que arma la remesa puede emitir el listado, pero también tiene permiso para cambiar las órdenes. La jefa de Tesorería está disponible para revisar de forma independiente y durante la próxima semana habrá un suplente asignado.'),
        evidence('Canal autorizado', 'Continuidad Operativa · lunes 10:05', 'Existe una carpeta restringida con historial de cambios. Puede guardar el listado, la firma de revisión, la hora real y las alertas pendientes. La automatización propuesta podrá evaluarse en pruebas, pero no estará disponible para el envío de las 11:00.'),
      ],
      question: '¿Qué control aplicas desde la próxima remesa?',
      hint: 'Identifica qué medida puede funcionar antes de las 11:00 y quién puede cuestionar una orden sin haberla preparado.',
      concept: ['Segregación de funciones', 'Separar la preparación y revisión reduce el riesgo de que un error pase sin evaluación. La contingencia debe dejar evidencia recuperable.'],
      choices: [
        decision('Activar revisión independiente de contingencia', 'Separar preparación y revisión, registrar hora y firma, y asignar seguimiento a las alertas.', 'La próxima remesa tiene una revisión independiente documentada mientras se recupera el control digital.'),
        decision('Encargar la revisión a quien prepara el lote', 'Usar una lista rápida de comprobación y dejar a la misma persona el visto bueno.', 'La lista deja un registro, aunque omite una revisión independiente de los cambios en las órdenes.', 'Asigna a otra persona la revisión y registra su aprobación antes del envío.'),
        decision('Esperar la automatización propuesta', 'Mantener el proceso actual hasta que el nuevo control pase las pruebas.', 'La automatización puede mejorar el proceso, pero la próxima remesa queda sin una solución inmediata.', 'Aplica una contingencia documentada con dueño hasta que la automatización opere y esté verificada.'),
      ],
    }),
    ([, , banking, safeguard]) => ({
      source: 'Acta de seguimiento · lunes 12:00',
      photo: 'solicitud',
      message: 'Riesgo Operacional solicita cerrar la reunión con hechos, acciones, responsables y un plazo de revisión. Tesorería todavía no tiene el acuse definitivo del banco.',
      facts: [['Conciliación', bankState[banking]], ['Control siguiente', ['Revisión independiente', 'Autorrevisión del lote', 'Automatización en espera'][safeguard]], ['Impacto financiero', 'Sin confirmar con el banco']],
      evidence: [
        evidence('Acta del cierre semanal', 'Operaciones · lunes 12:00', 'El tablero se puso en verde al generar el archivo. El suplente documentó su revisión después del corte semanal. La revisión tardía y la constancia de la revisión en plazo deben quedar como hechos separados.'),
        evidence('Ficha de seguimiento', 'Riesgo Operacional · lunes 12:10', 'Tesorería confirma el impacto después del acuse. Operaciones acredita el control de la siguiente remesa. Al día siguiente se contrastan los pendientes. Registrar la fecha real de cada revisión y las referencias usadas, sin completar retrospectivamente la fecha del control.'),
      ],
      question: '¿Qué dejas en el acta y qué sigue abierto?',
      hint: 'Separa la ejecución tardía, el impacto potencial y la medida que prevendrá otra omisión.',
      concept: ['Cierre del evento', 'Cada pendiente debe tener un dueño y un plazo. La recuperación del control no resuelve por sí sola la conciliación financiera.'],
      choices: [
        decision('Registrar la desviación y asignar dos seguimientos', 'Separar conciliación y control de pagos, con fecha real y responsables.', 'El acta distingue revisión tardía, impacto potencial y responsables de las comprobaciones.'),
        decision('Cerrar por haberse completado la revisión después', 'Registrar el control como ejecutado y dejar la conciliación como gestión ordinaria.', 'La revisión tardía queda documentada como si subsanara el corte original y el impacto puede perder seguimiento.', 'Conserva el desvío del plazo original y asigna un seguimiento explícito al resultado bancario.'),
        decision('Completar la fecha original y registrar pérdida', 'Alinear el tablero con el cierre esperado y registrar el débito observado como pérdida.', 'El acta pierde trazabilidad del retraso y cuantifica un impacto que todavía no está acreditado.', 'Rectifica la fecha de revisión y la clasificación financiera con las fuentes verificadas.'),
      ],
    }),
  ],
  conclude: ([, cross, banking, safeguard, report], reviews) => ({
    title: report === 2 ? 'Fecha y pérdida registradas sin sustento' : report === 1 ? 'Revisión tardía cerrada antes de conciliar' : cross === 0 && banking === 0 && safeguard === 0 ? 'Alertas delimitadas y control reanudado' : 'Incidencia en seguimiento con acciones pendientes',
    considered: `La situación bancaria quedó como «${bankState[banking].toLowerCase()}». ${safeguard === 0 ? 'La siguiente remesa tiene revisión independiente con evidencia.' : 'La próxima remesa aún requiere una revisión independiente verificable.'}`,
    review: reviews.slice(-3).join(' ') || 'Confirma el acuse de la segunda orden de A, recupera la referencia de C y verifica la evidencia de la revisión independiente en la siguiente remesa.',
    lesson: 'Distingue una coincidencia de un pago duplicado y una revisión tardía de un control en plazo. Cada hecho exige su propia evidencia.',
  }),
}
