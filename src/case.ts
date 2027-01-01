import { investigations } from './investigaciones/index.ts'
import { emailSteps, type EmailScene } from './email.ts'
import { controlSteps, type ControlScene } from './control.ts'
export type Mode = 'Aprendizaje' | 'Práctica'
type AccessScene = 'solicitud' | 'alcance' | 'limitado' | 'amplio' | 'seguimiento'
export type Scene = AccessScene | EmailScene | ControlScene
export type Outcome = {
  title: string
  considered: string
  review: string
  lesson: string
}
export type Choice = {
  action: string
  detail: string
  recap: string
  next: Scene | Outcome
}
export type Step = {
  phase:
    | 'Solicitud'
    | 'Alcance'
    | 'Condiciones'
    | 'Seguimiento'
    | 'Mensaje'
    | 'Página'
    | 'Respuesta'
    | 'Verificación'
    | 'Cierre'
    | 'Corrección'
    | 'Revisión'
    | 'Impacto'
  source: string
  message: string
  fact: string
  question: string
  hint: string
  concept: [string, string]
  choices: Choice[]
}

export const title = 'Un acceso para ayer'
export const steps: Record<AccessScene, Step> = {
  solicitud: {
    phase: 'Solicitud',
    source: 'Solicitud de acceso',
    message:
      'Evalúas accesos en Nexo Servicios. Operaciones solicita habilitar hoy a Andrea por tres días para responder mañana a un cliente. Falta la autorización del responsable del sistema.',
    fact: 'consulta y exportación de datos de clientes.',
    question: '¿Cómo tramitas el pedido?',
    hint: 'La jefatura explica la urgencia. ¿Qué tarea concreta debe hacer Andrea y quién tiene autoridad para aprobar ese acceso?',
    concept: [
      'Autorización',
      'Es la decisión de quien tiene la facultad de conceder un permiso. En Nexo Servicios, la jefatura solicita el acceso y el responsable del sistema lo autoriza.',
    ],
    choices: [
      {
        action: 'Aprobar el acceso',
        detail: 'Habilitar el perfil completo por tres días para atender la urgencia.',
        recap: 'Habilitaste el perfil completo sin contar con la autorización requerida.',
        next: 'seguimiento',
      },
      {
        action: 'Solicitar información',
        detail: 'Consultar qué tarea hará Andrea y quién debe autorizar el acceso.',
        recap: 'Pediste precisar la tarea y confirmar quién podía autorizar el acceso.',
        next: 'alcance',
      },
      {
        action: 'Rechazar la solicitud',
        detail: 'Cerrar el pedido por falta de autorización y exceso de permisos.',
        recap: 'Cerraste la solicitud sin consultar por un perfil alternativo.',
        next: {
          title: 'Solicitud detenida sin evaluar alternativas',
          considered:
            'Evitaste conceder permisos sin autorización. Queda por definir cómo atender al cliente a tiempo.',
          review:
            'La solicitud no aclaraba si Andrea necesitaba exportar. Devuélvela con preguntas concretas y ofrece revisar un perfil de consulta.',
          lesson: 'Cuando falta información, identifica qué permitiría retomar el pedido con seguridad.',
        },
      },
    ],
  },
  alcance: {
    phase: 'Alcance',
    source: 'Respuesta de Operaciones',
    message:
      'Andrea solo necesita consultar dos registros. No va a exportar datos. La jefa de Administración de Datos es la responsable del sistema y debe autorizar el acceso.',
    fact: 'Soporte puede habilitar el perfil completo de inmediato. El de solo consulta podría tardar un día hábil.',
    question: '¿Qué alternativa propones?',
    hint: '¿Cuánto margen hay antes de responder al cliente? Compara ese plazo con las funciones que habilita cada perfil.',
    concept: [
      'Mínimo privilegio',
      'Cada persona debe disponer únicamente de los permisos necesarios para su tarea. Si basta con leer dos registros, exportar datos amplía la exposición.',
    ],
    choices: [
      {
        action: 'Pedir solo consulta',
        detail: 'Solicitar autorización para el perfil limitado y coordinar el plazo con el área.',
        recap: 'Solicitaste el perfil de solo consulta y obtuviste la autorización.',
        next: 'limitado',
      },
      {
        action: 'Evaluar una excepción',
        detail: 'Proponer a la responsable el uso temporal del perfil completo.',
        recap: 'Consultaste si la urgencia permitía evaluar una excepción temporal.',
        next: 'amplio',
      },
      {
        action: 'Descartar el pedido',
        detail: 'Comunicar que el perfil limitado podría llegar tarde y cerrar la solicitud.',
        recap: 'Cerraste la solicitud por la posible demora del perfil limitado.',
        next: {
          title: 'Necesidad operativa sin resolver',
          considered:
            'Evitaste habilitar la exportación innecesaria. El cierre deja a Andrea sin acceso, aunque el plazo de Soporte era una estimación.',
          review:
            'Confirma la hora límite con Operaciones y pregunta si alguien ya autorizado puede atender la consulta dentro del plazo.',
          lesson: 'Contrasta los tiempos reales antes de descartar una alternativa segura.',
        },
      },
    ],
  },
  limitado: {
    phase: 'Condiciones',
    source: 'Administración de Datos',
    message:
      'Autorizo el perfil de solo consulta para la actividad indicada. Soporte confirma que puede habilitarlo hoy. Indiquen cuándo debe retirarse.',
    fact: 'La solicitud cubre tres días. Andrea podría terminar antes si encuentra ambos registros hoy.',
    question: '¿Qué vigencia dejas registrada?',
    hint: 'Si Andrea termina esta tarde, ¿cómo se enterará Soporte? Piensa en la fecha límite y en la evidencia del retiro.',
    concept: [
      'Vigencia y retiro',
      'La vigencia limita el tiempo de acceso. Verificar el retiro permite comprobar que el permiso dejó de estar activo.',
    ],
    choices: [
      {
        action: 'Hasta tres días',
        detail: 'Documentar la aprobación y verificar el retiro al terminar o al vencer el plazo.',
        recap: 'Fijaste un máximo de tres días y pediste confirmar el retiro al terminar.',
        next: {
          title: 'Acceso limitado con seguimiento',
          considered:
            'Andrea puede consultar los registros hoy sin obtener permiso de exportación. Documentaste la autorización, la vigencia y el retiro previsto.',
          review:
            'Confirma con Soporte que se activó el perfil correcto y conserva la evidencia de su retiro cuando Andrea termine.',
          lesson: 'Ajusta los permisos y su duración a la tarea. Comprueba que se retiren al concluir.',
        },
      },
      {
        action: 'Sin vencimiento',
        detail: 'Dejar el retiro para la siguiente revisión periódica de accesos.',
        recap: 'Dejaste la consulta habilitada sin fecha de vencimiento.',
        next: {
          title: 'Acceso limitado sin cierre definido',
          considered:
            'El perfil de consulta responde a la tarea y evita la exportación. Andrea podría seguir consultando datos después de terminar.',
          review:
            'Registra el vencimiento dentro de los tres días solicitados y acuerda quién confirmará el retiro anticipado si corresponde.',
          lesson: 'Incluso un permiso de lectura puede exponer datos si sigue activo sin necesidad.',
        },
      },
      {
        action: 'Seis meses',
        detail: 'Proponer una vigencia más larga para cubrir posibles solicitudes futuras.',
        recap: 'Propusiste extender a seis meses un pedido de tres días.',
        next: {
          title: 'Vigencia desproporcionada',
          considered:
            'Anticipaste pedidos futuros y mantuviste el perfil limitado. La autorización actual solo cubre la actividad descrita.',
          review:
            'Mantén el plazo solicitado. Si la consulta se vuelve recurrente, sustenta una nueva necesidad con su propia revisión.',
          lesson: 'La posibilidad de una tarea futura no justifica prolongar un permiso actual.',
        },
      },
    ],
  },
  amplio: {
    phase: 'Condiciones',
    source: 'Administración de Datos',
    message:
      'Puedo evaluar la excepción si me indican qué medidas hay disponibles. Aún no he autorizado el perfil completo.',
    fact: 'Soporte registra la actividad y puede retirar el acceso mañana. No puede bloquear la exportación por separado.',
    question: '¿Cómo respondes a la responsable?',
    hint: 'Distingue qué acciones se pueden impedir de las que solo se pueden detectar después.',
    concept: [
      'Control compensatorio',
      'Una medida alternativa ayuda a reducir un riesgo cuando falta el control preferido. Revisar registros permite detectar actividad, pero no impide una exportación.',
    ],
    choices: [
      {
        action: 'Elevar la excepción',
        detail: 'Documentar el riesgo, el retiro y la revisión de registros. Esperar autorización.',
        recap: 'Documentaste los límites técnicos y elevaste la excepción para decisión.',
        next: {
          title: 'Excepción pendiente de autorización',
          considered:
            'Explicaste la función adicional, el plazo y la revisión de registros. El acceso queda pendiente de decisión y Andrea aún no puede usarlo.',
          review:
            'Espera la autorización expresa antes de habilitar. Si se concede, identifica quién revisará la actividad y confirmará el retiro mañana.',
          lesson:
            'La responsable necesita conocer el riesgo que persiste incluso con registros de actividad.',
        },
      },
      {
        action: 'Habilitar con registro',
        detail: 'Activar el perfil hasta mañana y revisar las acciones al cierre.',
        recap: 'Habilitaste el perfil completo basándote en el registro de actividad.',
        next: {
          title: 'Acceso amplio sin autorización suficiente',
          considered:
            'Andrea puede trabajar ya, pero también exportar información sin aprobación. El registro permite revisar lo ocurrido después.',
          review:
            'Comunica la habilitación a la responsable, solicita revisar o suspender el permiso y verifica la actividad desde el alta.',
          lesson: 'Los registros no sustituyen la autorización ni bloquean las funciones adicionales.',
        },
      },
      {
        action: 'Retomar solo consulta',
        detail: 'Coordinar con Operaciones la espera y pedir el perfil limitado.',
        recap: 'Retomaste el perfil de consulta al confirmar que no se podía bloquear la exportación.',
        next: {
          title: 'Alternativa limitada retomada',
          considered:
            'Evitaste conceder la exportación. El perfil más adecuado sigue pendiente de autorización y el plazo del cliente está cerca.',
          review:
            'Confirma el horario con Soporte y acuerda con Operaciones una alternativa autorizada si la habilitación se retrasa.',
          lesson:
            'Si un permiso resulta demasiado amplio, revisa con el área cómo atender la tarea a tiempo.',
        },
      },
    ],
  },
  seguimiento: {
    phase: 'Seguimiento',
    source: 'Aviso de Soporte',
    message:
      'El perfil completo de Andrea ya está activo. Al revisar el expediente encontramos que falta la autorización de la responsable del sistema. ¿Cómo procedemos?',
    fact: 'Andrea puede consultar y exportar datos. Todavía no se ha revisado su actividad.',
    question: '¿Qué haces con el acceso activo?',
    hint: 'El permiso está activo. Aún se desconoce si Andrea lo usó. ¿Cómo limitarías la exposición y cómo averiguarías qué ocurrió desde el alta?',
    concept: [
      'Trazabilidad',
      'Los registros permiten reconstruir quién hizo qué y cuándo. Tener permiso para exportar datos no demuestra que se hayan exportado.',
    ],
    choices: [
      {
        action: 'Escalar y revisar',
        detail: 'Avisar a las áreas, evaluar el ajuste o suspensión y revisar la actividad.',
        recap: 'Reportaste el desvío y pediste revisar el perfil y los registros.',
        next: {
          title: 'Desviación detectada y escalada',
          considered:
            'Iniciaste la revisión con la responsable y Operaciones. El perfil completo sigue activo sin autorización hasta que Soporte confirme el ajuste o retiro.',
          review:
            'Comprueba el ajuste efectivo del perfil y revisa las acciones desde el alta. Documenta los hallazgos sin presuponer una exportación.',
          lesson:
            'Corregir a tiempo limita la exposición futura. La actividad anterior también requiere revisión.',
        },
      },
      {
        action: 'Esperar tres días',
        detail: 'Mantener el acceso hasta que termine la tarea y revisarlo después.',
        recap: 'Decidiste dejar el perfil activo los tres días antes de revisarlo.',
        next: {
          title: 'Riesgo mantenido',
          considered:
            'Evitaste interrumpir la atención al cliente. La capacidad de exportar continúa activa sin autorización confirmada.',
          review:
            'Pide una revisión inmediata con la responsable y coordina una alternativa limitada. Comprueba qué acciones se ejecutaron.',
          lesson: 'Una fecha de retiro futura deja abierta la exposición durante toda la vigencia.',
        },
      },
      {
        action: 'Retirar sin avisar',
        detail: 'Deshabilitar el perfil de inmediato sin coordinar con Operaciones.',
        recap: 'Retiraste el perfil sin comunicar la decisión al área ni a la responsable.',
        next: {
          title: 'Acceso retirado sin coordinación',
          considered:
            'Detuviste el uso futuro del perfil. Andrea pierde el acceso de forma inesperada y su tarea queda pendiente.',
          review:
            'Comunica el retiro, conserva y revisa los registros, y acuerda con el área cómo continuar con permisos adecuados.',
          lesson: 'Una medida de contención también requiere comunicación y seguimiento.',
        },
      },
    ],
  },
}

export const caseSteps = investigations
export const legacyCaseSteps = { acceso: steps, correo: emailSteps, control: controlSteps }
export type CaseId = keyof typeof caseSteps
type LegacyId = keyof typeof legacyCaseSteps
const roots: { [Id in LegacyId]: keyof (typeof legacyCaseSteps)[Id] } = {
  acceso: 'solicitud',
  correo: 'mensaje',
  control: 'cierre',
}
export const allSteps: Record<Scene, Step> = Object.assign({}, ...Object.values(legacyCaseSteps))

export interface Entry {
  scene: Scene
  step: Step
  choice: Choice
}

// Reconstruct the route from choices, so a saved result cannot diverge from its history.
export function resolveRoute(path: number[], caseId: CaseId = 'acceso') {
  if (!Object.hasOwn(roots, caseId)) throw Error('Expediente inválido')
  let current: Scene | Outcome = roots[caseId as LegacyId]
  const entries: Entry[] = []
  for (const index of path) {
    if (typeof current !== 'string' || !Number.isInteger(index)) throw Error('Ruta inválida')
    const step: Step = allSteps[current]
    const choice: Choice = step.choices[index]
    if (!choice) throw Error('Opción inválida')
    entries.push({ scene: current, step, choice })
    current = choice.next
  }
  return { current, entries }
}
