import { decision, evidence, type Investigation } from './model.ts'

const route = ['Consulta por un analista autorizado', 'Perfil de exportación activo', 'Perfil limitado en espera']
const status = ['Evidencia conservada y acceso acotado', 'Advertencia sin comprobación', 'Acceso interrumpido sin evidencia suficiente']

export const accessInvestigation: Investigation = {
  phases: ['Solicitud', 'Permisos', 'Hallazgo', 'Retiro', 'Informe'],
  steps: [
    () => ({
      source: 'Solicitud de acceso · 8:45',
      photo: 'credencial',
      message: 'Una clienta disputa una conciliación. Andrea debe preparar la respuesta y Operaciones pide el perfil completo para que pueda empezar ya. El ticket quedó pendiente desde ayer. Tienes que definir cómo avanzará mientras se tramita la autorización.',
      facts: [['Área usuaria', 'Operaciones'], ['Sistema', 'Gestión de clientes'], ['Autorización', 'Sin registrar'], ['Usuaria', 'Andrea'], ['Vigencia solicitada', 'Tres días']],
      evidence: [
        evidence('Ticket de acceso', 'Operaciones · 8:45', 'Pedido: tres días con el perfil de Operaciones completo. Trabajo declarado: revisar dos registros de la clienta y comprobar su estado. Adjuntos: ninguno. El perfil incluye consulta y descarga masiva, aunque el ticket no explica para qué se necesita descargar.'),
        evidence('Compromiso de respuesta', 'Atención al Cliente · 8:51', 'La respuesta sale hoy a las 11:00. La clienta solo necesita confirmar si se registraron dos operaciones. El borrador ya está preparado y le faltan esos dos datos. Un archivo completo de clientes no forma parte de la respuesta.'),
      ],
      question: '¿Qué vía dejas planteada en el ticket?',
      hint: 'Compara la tarea pendiente con los permisos solicitados y la hora real de entrega.',
      concept: ['Autorización', 'El dueño del sistema aprueba el acceso. La urgencia de quien solicita el permiso ayuda a priorizar, pero no sustituye esa aprobación.'],
      choices: [
        decision('Precisar la consulta y buscar apoyo', 'Solicitar solo los permisos necesarios y preguntar quién puede consultar de inmediato.', 'La responsable recibe un pedido acotado. Operaciones identifica un analista autorizado.'),
        decision('Tramitar el perfil completo como excepción', 'Elevar el pedido original a la responsable del sistema y solicitar atención prioritaria.', 'El pedido llega a la responsable, aunque la exportación sigue sin justificación.', 'Documenta por qué se pidió evaluar permisos de exportación si la tarea solo era de consulta.'),
        decision('Pausar el ticket hasta recibir la aprobación', 'Dejar avisada a Operaciones y retomar el caso cuando responda la responsable.', 'La pausa preserva la autorización formal, pero consume parte del margen para cumplir la hora comprometida.', 'Acompaña la pausa con una vía de atención dentro del plazo.'),
      ],
    }),
    ([request]) => ({
      source: 'Respuesta de la responsable · 9:25',
      photo: 'solicitud',
      message: ['Operaciones localizó a Luis y confirmó que puede consultar hoy.', 'La responsable rechazó la excepción de exportación y ofreció una autorización limitada.', 'La respuesta al ticket llegó a las 9:25. Atención al Cliente pregunta qué plazo puede confirmar.'][request],
      facts: [['Hora de respuesta', '11:00'], ['Exportación', 'No autorizada'], ['Perfil limitado', 'Disponible a las 11:30']],
      evidence: [
        evidence('Autorización firmada', 'Administración de Datos · 9:25', 'Andrea queda autorizada a consultar los dos registros citados hasta las 12:00 si Soporte puede asignarle un perfil de solo lectura. La responsable también permite que Luis, ya autorizado para esos registros, entregue los dos estados por el ticket. Cualquier exportación queda excluida.'),
        evidence('Cola de Soporte', 'Mesa de Servicios · 9:29', 'Perfil de solo lectura para Andrea: 11:30. Perfil completo: activación inmediata. Luis está conectado hasta las 10:15 y estima diez minutos para dejar la respuesta en el ticket. El cliente aún no aceptó una ampliación.'),
      ],
      question: '¿Cómo consigues los dos datos que faltan?',
      hint: 'Confirma qué alternativas están autorizadas y llegan antes de las 11:00.',
      concept: ['Mínimo privilegio', 'Puedes atender una necesidad mediante alguien que ya tiene acceso y entregar solo lo que se requiere.'],
      choices: [
        decision('Encargar la consulta a Luis', 'Registrar los dos resultados en el ticket y evitar un alta adicional.', 'Luis confirma los dos estados y Operaciones puede completar su borrador.'),
        decision('Autorizar el perfil completo por 45 minutos', 'Pedir a Soporte la activación inmediata para que Andrea haga la consulta.', 'Andrea obtiene el perfil completo y responde a tiempo, pero recibe permisos que la responsable rechazó.', 'Escala la habilitación del perfil completo como una excepción sin respaldo y verifica su retiro.'),
        decision('Esperar el perfil limitado y pedir más tiempo', 'Mantener la aprobación formal y solicitar una ampliación a Atención al Cliente.', 'Andrea no recibe permisos adicionales. La respuesta queda condicionada a una ampliación aún sin confirmar.', 'Avisa el riesgo de incumplir el plazo y deja una alternativa operativa documentada.'),
      ],
    }),
    ([, access]) => ({
      source: 'Aviso de monitoreo · 10:05',
      photo: 'acceso',
      message: [
        'Los dos datos ya aparecen en el ticket. Luis también pegó el vínculo a un reporte interno. Ese vínculo amplía lo que podría ver una persona que tenga acceso.',
        'Monitoreo detecta un evento de exportación vinculado a la cuenta de Andrea. El evento registra que el archivo se generó, pero el uso posterior todavía es desconocido.',
        'Mientras esperas el perfil limitado, el panel muestra un alta anticipada para Andrea. El nombre visible coincide con el perfil aprobado, pero el detalle de permisos incluye descarga.',
      ][access],
      facts: [['Estrategia elegida', route[access]], ['Registro', 'Disponible'], ['Difusión fuera del ticket', 'Por verificar']],
      evidence: [
        evidence('Extracto de auditoría', 'Monitoreo · 10:05', [
          '09:51 · Luis · consulta de los dos registros. 09:54 · se adjunta un vínculo. El registro confirma la creación del vínculo, no que alguien haya abierto el reporte.',
          '09:49 · Andrea · perfil completo activo. 09:56 · exportación generada. El registro no indica el destinatario, la ubicación final del archivo ni si se compartió.',
          '10:01 · job de asignación · perfil «Consulta Operaciones». El inventario de permisos muestra «leer» y «descargar». No hay una descarga registrada hasta las 10:05.',
        ][access]),
        evidence('Instrucción del dueño del sistema', 'Administración de Datos · 10:08', [
          'Conserven el registro de auditoría antes de restringir el vínculo. Los dos estados ya pueden circular por el ticket restringido. Confirmar quién abrió el reporte antes de atribuir una divulgación.',
          'Conserven el registro y reduzcan el perfil al alcance autorizado. Si el cambio afecta la respuesta al cliente, entreguen los dos estados desde el ticket restringido.',
          'Pausen el permiso de descarga, preserven el registro del alta y contrasten el perfil real con la autorización. La consulta independiente sigue siendo una alternativa.',
        ][access]),
      ],
      question: '¿Qué orden das al equipo de Soporte?',
      hint: 'La auditoría acredita un evento. Revisa qué información aún necesitas para comprobar su alcance.',
      concept: ['Alcance de la evidencia', 'Un vínculo generado, una exportación y una divulgación son hechos diferentes. Documenta lo que acredita el registro y lo que queda por comprobar.'],
      choices: [
        decision('Conservar el registro y acotar el acceso', 'Restringir el vínculo o permiso afectado y revisar quién lo utilizó.', 'Soporte conserva el registro y controla el acceso puntual. El ticket mantiene los dos datos requeridos.'),
        decision('Pedir que corrijan el aviso al final del día', 'Mantener la operación y encargar la comprobación posterior a la persona usuaria.', 'La advertencia sigue abierta y el acceso o vínculo podría continuar disponible.', 'Confirma cuándo se aplicó la restricción y quién tenía acceso durante la espera.'),
        decision('Desactivar el acceso y borrar el adjunto', 'Bloquear la cuenta o el vínculo y retirar el elemento del ticket antes de documentar el evento.', 'La disponibilidad se interrumpe y el equipo pierde parte del contexto para auditar el incidente.', 'Recupera evidencia de auditoría y acuerda cómo continuar el trámite sin afectar otras tareas.'),
      ],
    }),
    ([, , finding]) => ({
      source: 'Verificación de retiro · 11:20',
      photo: 'condiciones',
      message: 'El área confirma que ya no necesita el acceso temporal. En el ticket, la orden de retiro figura como ejecutada. La responsable quiere saber si esa constancia basta para cerrar el control.',
      facts: [['Gestión del hallazgo', status[finding]], ['Orden', 'Ejecutada'], ['Confirmación técnica', 'Pendiente']],
      evidence: [
        evidence('Ticket de retiro', 'Mesa de Servicios · 11:18', 'Estado: ejecutado. Se marcó al procesar la baja del grupo temporal. El ticket todavía no incluye el resultado de una consulta al inventario ni una comprobación de sesiones abiertas.'),
        evidence('Inventario del sistema', 'Administración de Datos · 11:20', 'El grupo temporal ya no aparece. El permiso heredado de descarga sigue visible en un rol anterior que no estaba incluido en la orden. Soporte puede retirar ese permiso específico y volver a comprobar la cuenta sin suspender las demás funciones.'),
      ],
      question: '¿Cómo acreditas que el acceso quedó retirado?',
      hint: 'Compara qué se retiró con qué sigue disponible. Un ticket cerrado documenta una orden, no necesariamente su efecto.',
      concept: ['Verificación del retiro', 'Una comprobación independiente revisa las asignaciones efectivas y conserva evidencia posterior al cambio.'],
      choices: [
        decision('Comprobar el permiso efectivo', 'Corregir la asignación residual y guardar el antes y después con hora y responsable.', 'El permiso residual se retira y el cierre cuenta con comprobación técnica.'),
        decision('Aceptar el ticket ejecutado', 'Tomar la confirmación de Soporte como evidencia y archivar la solicitud.', 'La baja del grupo queda documentada, pero el permiso heredado sigue disponible.', 'Mantén el retiro pendiente hasta comprobar los permisos efectivos.'),
        decision('Desactivar la cuenta completa', 'Evitar cualquier uso mientras se revisa qué rol conserva el permiso.', 'El uso queda bloqueado, aunque Andrea pierde también sus funciones ordinarias.', 'Revisa el retiro puntual y el restablecimiento de los accesos ordinarios que sí están autorizados.'),
      ],
    }),
    ([, access, , closure]) => ({
      source: 'Informe de cierre · 12:00',
      photo: 'solicitud',
      message: [
        'Administración de Datos ya tiene evidencia de la corrección puntual. Falta acordar cómo informar lo observado y qué se mantendrá en seguimiento.',
        'Administración de Datos pregunta cómo se puede afirmar que el trámite quedó cerrado si el inventario todavía muestra un permiso residual.',
        'Operaciones reporta que Andrea perdió acceso a sus tareas habituales. La responsable solicita un informe que permita reconstruir el evento y coordinar la recuperación.',
      ][closure],
      facts: [['Ruta inicial', route[access]], ['Expediente', 'Listo para informar'], ['Difusión externa', 'Sin confirmación']],
      evidence: [
        evidence('Cronología del caso', 'Administración de Datos · 12:00', 'El expediente contiene la autorización, el ticket del retiro y el extracto de auditoría. El cierre a la clienta se tramita por Atención al Cliente. El informe interno debe distinguir el estado de esa respuesta y el estado de los permisos.'),
        evidence('Solicitud de informe', 'Riesgo Operacional · 12:04', 'Indicar qué se observó y cómo se comprobó, qué sigue abierto y quién dará seguimiento. Usar el canal interno para el detalle técnico y evitar copiar información de la clienta. A las 16:00 se revisan los pendientes.'),
      ],
      question: '¿Qué informas a Riesgo Operacional?',
      hint: 'Verifica si puedes sostener cada afirmación con un documento y quién comprobará lo pendiente.',
      concept: ['Cierre documentado', 'Separa la decisión operativa, los permisos efectivos y el alcance de cualquier exposición. Registra un plazo para revisar lo pendiente.'],
      choices: [
        decision('Entregar una cronología verificable', 'Distinguir lo comprobado, lo pendiente y el responsable que verificará el cierre.', 'Riesgo Operacional recibe un informe verificable y puede dar seguimiento a los pendientes.'),
        decision('Cerrar con la constancia del ticket', 'Notificar que el acceso se retiró y guardar la confirmación de Soporte.', 'El cierre omite diferencias entre el ticket, los permisos efectivos y el alcance del evento.', 'Completa el informe con el resultado de la comprobación técnica y las dudas de auditoría.'),
        decision('Notificar una divulgación como confirmada', 'Elevar la alerta atribuyendo a la persona usuaria la salida de los datos.', 'La escalación moviliza al equipo, aunque atribuye una divulgación que los registros disponibles no acreditan.', 'Rectifica la conclusión y diferencia generación, consulta y divulgación de datos.'),
      ],
    }),
  ],
  conclude: ([, access, finding, closure, report], reviews) => ({
    title: report === 2 ? 'Divulgación atribuida sin evidencia' : report === 1 ? 'Cierre registrado con observaciones pendientes' : finding === 0 && closure === 0 ? 'Control del acceso verificado' : 'Incidencia documentada con acciones pendientes',
    considered: `La vía inicial fue «${route[access].toLowerCase()}». En el hallazgo, el estado quedó como «${status[finding].toLowerCase()}». ${closure === 0 ? 'La comprobación posterior acreditó el retiro del permiso residual.' : 'Quedó pendiente el retiro puntual o el restablecimiento del acceso ordinario.'}`,
    review: reviews.slice(-3).join(' ') || 'Conserva la cronología junto a la autorización, el registro y la evidencia técnica. Da seguimiento al alcance de uso del vínculo o permiso.',
    lesson: 'Un ticket cerrado acredita una gestión. Cierra el riesgo con evidencia del permiso efectivo y de lo que ocurrió mientras estuvo disponible.',
  }),
}
