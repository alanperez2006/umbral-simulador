import { decision, evidence, type Investigation } from './model.ts'

const alertState = ['Evidencia disponible para Seguridad', 'Mensaje redistribuido al equipo', 'Mensaje apartado sin reporte']
const identityState = ['Sesiones de la cuenta afectada revocadas', 'Contraseña cambiada, sesiones por verificar', 'Suspensión general con operación afectada']

export const emailInvestigation: Investigation = {
  phases: ['Correo', 'Cuenta', 'Alcance', 'Pagos', 'Informe'],
  steps: [
    () => ({
      source: 'Bandeja de Operaciones · 9:10',
      photo: 'correo',
      message: 'Un mensaje atribuido al proveedor del portal de facturas exige una actualización de cuenta antes de las 12:00. El aviso menciona la orden que Finanzas está esperando. Dos personas del equipo preguntan si también deben seguir las instrucciones.',
      facts: [['Servicio', 'Portal de facturas'], ['Supuesto vencimiento', '12:00'], ['Canal confirmado', 'Pendiente'], ['Remitente', '«Soporte de cuentas»'], ['Área interesada', 'Finanzas']],
      evidence: [
        evidence('Correo recibido', 'Bandeja de Operaciones · 9:10', 'El nombre visible del remitente dice «Soporte de cuentas». El mensaje cita una orden real y pide actualizar el acceso siguiendo un botón. La dirección de respuesta es distinta a la del contacto registrado. La vista de evidencia muestra solo el contenido del aviso, sin enlaces activos.'),
        evidence('Registro del proveedor', 'Compras · 9:12', 'El proveedor tiene un contacto ya validado y un portal que se abre desde el marcador corporativo. El calendario registra una ventana de mantenimiento para mañana. No hay una actualización de cuentas programada para hoy.'),
      ],
      question: '¿Cómo verificas la alerta y respondes a tu equipo?',
      hint: 'Que el aviso cite una orden real indica que conoce un dato de la operación. ¿Qué documento confirma su procedencia?',
      concept: ['Verificación independiente', 'Usa un contacto que ya se validó antes del incidente. Conserva el mensaje para que el equipo autorizado pueda analizarlo.'],
      choices: [
        decision('Verificar por un canal conocido y reportar', 'Consultar al contacto registrado y usar el canal interno para entregar el mensaje a Seguridad.', 'Seguridad recibe el original y Compras inicia una verificación por separado.'),
        decision('Reenviar el aviso a todo el equipo', 'Pedir que nadie lo use y adjuntar el mensaje completo para que puedan reconocerlo.', 'La advertencia llega rápido, pero redistribuye el contenido sospechoso. Dos personas preguntan si deben abrirlo para comprobarlo.', 'Emite un aviso sin adjuntar el mensaje original y reúne copias de evidencia en el canal autorizado.'),
        decision('Apartar el mensaje sin reportarlo', 'Moverlo fuera de la bandeja y decir al equipo que espere otro aviso.', 'Evitas usar el aviso, pero el equipo de respuesta no recibe señal para buscar otros destinatarios.', 'Conserva y reporta el mensaje original para correlacionarlo con los demás destinatarios.'),
      ],
    }),
    ([alert]) => ({
      source: 'Aviso de Mesa de Ayuda · 9:35',
      photo: 'credencial',
      message: 'Una persona de Finanzas dice que ingresó su contraseña antes del aviso. No reportó cambios en facturas. Mesa de Ayuda solicita que definas la medida inicial para su cuenta y las del resto del equipo.',
      facts: [['Evidencia del correo', alertState[alert]], ['Cuenta informada', 'Una'], ['Cambios en facturas', 'Sin verificar']],
      evidence: [
        evidence('Llamada registrada', 'Mesa de Ayuda · 9:35', 'La persona confirma que escribió su contraseña en una página que no reconoció y volvió a cerrarla. No sabe si la sesión del portal seguía activa. Está disponible para confirmar sus últimas operaciones legítimas.'),
        evidence('Panel de identidad', 'Seguridad · 9:38', 'La cuenta afectada tiene dos sesiones abiertas. El equipo de identidad puede revocarlas, iniciar el restablecimiento oficial y conservar la bitácora. El resto de Finanzas tiene pagos en curso y aún no hay un reporte de ingreso de credenciales de otras personas.'),
      ],
      question: '¿Qué alcance das a la contención inicial?',
      hint: 'Revisa qué sigue activo después de un cambio de contraseña y qué evidencia justifica afectar a otras cuentas.',
      concept: ['Contención proporcional', 'Aísla las cuentas y sesiones afectadas según la evidencia. Amplía la medida cuando aparezcan más señales de exposición.'],
      choices: [
        decision('Contener la cuenta y revocar sus sesiones', 'Coordinar el restablecimiento oficial y preservar los registros para analizar otras cuentas.', 'Identidad acota la medida a la cuenta informada y conserva la evidencia para buscar actividad asociada.'),
        decision('Cambiar la contraseña y continuar', 'Pedir a la persona que use el canal de soporte y retome su sustento de pago.', 'La credencial se cambia, pero las sesiones existentes quedan sin verificar.', 'Comprueba la revocación efectiva de las sesiones y revisa la actividad posterior al reporte.'),
        decision('Suspender las cuentas de toda Finanzas', 'Bloquear temporalmente las operaciones mientras se identifica el origen del correo.', 'La suspensión interrumpe pagos legítimos. El equipo todavía necesita investigar qué cuentas se vieron expuestas.', 'Ajusta la contención según los indicios de cada cuenta y coordina la continuidad de los pagos verificados.'),
      ],
    }),
    ([, containment]) => ({
      source: 'Registro de actividad · 9:55',
      photo: 'alcance',
      message: [
        'Seguridad encuentra una sesión desconocida anterior a la revocación. El equipo quiere saber qué se puede sostener con los registros.',
        'Seguridad encuentra actividad después del cambio de contraseña. La sesión podría seguir activa y falta confirmar qué hizo.',
        'La suspensión general detuvo la operación. Seguridad encuentra una sesión singular que merece atención, aunque el origen por sí solo no la clasifica.',
      ][containment],
      facts: [['Contención', identityState[containment]], ['Evento', 'Autenticación exitosa'], ['Cambio de beneficiario', 'Sin registro']],
      evidence: [
        evidence('Bitácora de identidad', 'Seguridad · 9:55', '09:42 · autenticación exitosa desde un dispositivo no reconocido. La persona recuerda su última sesión normal a las 09:15. El registro permite confirmar el evento, pero por sí solo no identifica quién usó la cuenta.'),
        evidence('Trazas del portal de facturas', 'Proveedor verificado · 10:02', 'Durante la ventana revisada hubo una vista de la orden y un intento de abrir el panel de beneficiarios. No figura un cambio autorizado ni un pago nuevo. El proveedor puede ampliar la revisión a otras cuentas si recibe una lista de destinatarios y horas.'),
      ],
      question: '¿Cómo delimitas el alcance de la alerta?',
      hint: 'Separa una autenticación, una consulta en el portal y una modificación de pago. Cada una tiene una fuente distinta.',
      concept: ['Correlación de evidencias', 'Contrastar tiempos y acciones entre sistemas permite formular hipótesis sin atribuir hechos que aún no están respaldados.'],
      choices: [
        decision('Correlacionar sesiones, destinatarios y actividad', 'Preservar ambas bitácoras, acotar las cuentas que se revisarán y contener sesiones todavía activas.', 'La revisión distingue el inicio exitoso de las operaciones de pago y genera una lista concreta de cuentas por revisar.'),
        decision('Informar que los beneficiarios fueron modificados', 'Pedir una suspensión preventiva partiendo de que el acceso implicó alteraciones.', 'La alerta trata un intento de apertura como un cambio confirmado. Finanzas dedica tiempo a conciliar un cambio que aún no consta.', 'Corrige el alcance comunicado y confirma los eventos con la bitácora del proveedor.'),
        decision('Dar por resuelto el incidente', 'Cerrar la alerta al ver que no se registró un cambio de beneficiario.', 'El cambio de beneficiarios sigue sin acreditarse, pero la sesión desconocida y los demás destinatarios quedan sin revisión.', 'Investiga la autenticación desconocida y revisa qué otras cuentas recibieron el aviso.'),
      ],
    }),
    ([, , scope]) => ({
      source: 'Consulta de Tesorería · 10:40',
      photo: 'solicitud',
      message: 'Tesorería tiene un pago que vence al mediodía. Aparece otra solicitud de cambio de cuenta bancaria en el mismo hilo del aviso. Una persona propone detener toda la planilla de pagos hasta que termine la investigación.',
      facts: [['Análisis previo', ['Actividad correlacionada', 'Cambios atribuidos sin confirmación', 'Revisión cerrada con alcance pendiente'][scope]], ['Vencimiento', '12:00'], ['Cambio de cuenta', 'Sin autorización']],
      evidence: [
        evidence('Ficha de Tesorería', 'Tesorería · 10:40', 'La cuenta maestra del proveedor coincide con el contrato. La cuenta solicitada en el correo es distinta. Hay un borrador de la orden listo para que lo revisen dos personas. Una segunda instrucción en la cola tiene la misma referencia y aún no se conoce su estado.'),
        evidence('Confirmación del proveedor', 'Contacto contractual · 10:45', 'El proveedor confirma que no pidió cambiar su cuenta. Acepta una prórroga de dos horas mientras se verifica el pago por el portal habitual. El ERP permite retener solo la operación observada.'),
      ],
      question: '¿Qué autorizas hacer con el lote de pagos?',
      hint: 'Busca una medida que controle la orden observada y sostenga las operaciones que sí están verificadas.',
      concept: ['Continuidad y aprobación', 'La retención puntual puede contener un riesgo sin detener el proceso completo. Los cambios sensibles requieren un canal independiente y la aprobación definida.'],
      choices: [
        decision('Retener la orden observada', 'Usar la prórroga para verificar el pago por el portal habitual y dejar avanzar los demás.', 'Tesorería mantiene la cuenta contractual y gana tiempo para validar la operación sin detener el resto.'),
        decision('Pagar hoy a la cuenta contractual', 'Usar el portal habitual y el destino registrado para cumplir el vencimiento, sin esperar el estado de la otra instrucción.', 'Se preserva el beneficiario correcto. La segunda instrucción con la misma referencia sigue sin conciliar y puede duplicar el pago.', 'Concilia las dos instrucciones antes de liberar otro pago. Si una sigue pendiente, revisa con Tesorería si es posible detenerla.'),
        decision('Suspender todos los pagos hasta el cierre', 'Retener el lote completo mientras Seguridad termina el análisis.', 'Se evita liberar la orden observada, pero el resto de pagos verificados también queda detenido.', 'Define qué pagos pueden liberarse tras verificar sus beneficiarios y aplica la retención solo donde corresponde.'),
      ],
    }),
    ([, , , payment]) => ({
      source: 'Informe interno · 12:15',
      photo: 'correo',
      message: 'Seguridad y Finanzas deben compartir una actualización común. La jefatura quiere saber qué pasó con la cuenta y si hubo alguna salida de dinero.',
      facts: [['Pago observado', ['Retenido para verificación', 'Instrucciones por conciliar', 'Lote suspendido'][payment]], ['Destinatarios adicionales', 'En revisión'], ['Liquidación bancaria', 'Por conciliar']],
      evidence: [
        evidence('Resumen de respuesta', 'Seguridad · 12:15', 'Hay una declaración de ingreso de contraseña, un evento de inicio desconocido y un intento de abrir el panel de beneficiarios. Un evento de consulta no acredita por sí mismo una modificación. Conservar las referencias y asignar al equipo de identidad las verificaciones pendientes.'),
        evidence('Estado del pago', 'Tesorería · 12:18', [
          'La orden observada está retenida. Continúa la revisión del cierre bancario y de los otros pagos procesados.',
          'Tesorería autorizó el pago a la cuenta contractual. Falta comprobar si se ejecutó la instrucción anterior con la misma referencia y si alguna sigue pendiente de cancelación.',
          'El lote sigue suspendido. Tesorería debe definir cuándo libera las operaciones verificadas. Falta conciliar el cierre bancario.',
        ][payment]),
      ],
      question: '¿Qué versión queda en el informe?',
      hint: 'Distingue credencial expuesta, actividad verificada y posible impacto financiero. Registra quién comprobará cada asunto.',
      concept: ['Reporte de incidente', 'Un informe útil registra hechos comprobables, medidas ejecutadas y pendientes con propietario. Actualiza las hipótesis cuando haya nueva evidencia.'],
      choices: [
        decision('Documentar hechos, medidas y verificaciones', 'Conciliar con Tesorería y asignar una revisión pendiente a Identidad.', 'La jefatura conoce lo comprobado y sabe quién debe confirmar el alcance y la ejecución del pago.'),
        decision('Informar una pérdida como confirmada', 'Atribuir una salida de dinero al incidente antes de contar con la conciliación.', 'El informe escala un impacto financiero que todavía no se puede acreditar.', 'Rectifica la pérdida comunicada y adjunta la conciliación cuando esté disponible.'),
        decision('Cerrar como correo no utilizado', 'Asumir que, al no haber cambio de beneficiario confirmado, todo quedó en un intento.', 'El cierre pasa por alto la exposición informada y la sesión desconocida.', 'Reabre el seguimiento de la cuenta, las sesiones y las instrucciones de pago emitidas.'),
      ],
    }),
  ],
  conclude: ([, containment, scope, payment, report], reviews) => ({
    title: report === 1 ? 'Impacto financiero comunicado sin confirmar' : report === 2 ? 'Incidente cerrado con evidencia pendiente' : containment === 0 && scope === 0 && payment === 0 ? 'Cuenta contenida y pago protegido' : 'Incidente delimitado con seguimiento abierto',
    considered: `En Identidad quedó «${identityState[containment].toLowerCase()}». ${payment === 0 ? 'La orden observada se retuvo sin parar los pagos verificados.' : payment === 1 ? 'Se instruyó un pago a la cuenta contractual sin conciliar la orden anterior con la misma referencia.' : 'Se detuvo todo el lote, incluidos los pagos verificados.'}`,
    review: reviews.slice(-3).join(' ') || 'Confirma el alcance para los otros destinatarios y conserva el cierre de la conciliación bancaria antes de dar el incidente por concluido.',
    lesson: 'Verificar el remitente, contener una cuenta y conciliar un pago son controles distintos. Una evidencia no sustituye a las otras.',
  }),
}
