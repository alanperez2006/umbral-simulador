import type { Step } from './case.ts'

export type ControlScene = 'cierre' | 'rectificacion' | 'omision' | 'hallazgos'

export const controlSteps: Record<ControlScene, Step> = {
  cierre: {
    phase: 'Cierre',
    source: 'Informe semanal',
    message:
      'Es viernes, 5:15 p. m. En Nexo Servicios preparas el informe de controles. Operaciones debía revisar los pagos en busca de duplicados antes de las cinco. La carpeta de esta semana está vacía y la jefatura te pide enviar el informe hoy.',
    fact: 'El registro de la semana pasada está completo. Esta semana falta la constancia de revisión.',
    question: '¿Qué consignas en el informe?',
    hint: 'Si la carpeta está vacía, ¿cómo distinguirías una revisión sin archivar de una revisión que nunca se hizo?',
    concept: [
      'Evidencia de ejecución',
      'Una constancia permite identificar qué se revisó, cuándo, quién lo hizo y con qué resultado.',
    ],
    choices: [
      {
        action: 'Marcar como cumplido',
        detail: 'Dar por hecha la revisión habitual y pedir la constancia después del cierre.',
        recap: 'Informaste que la revisión se hizo a tiempo sin haberlo verificado.',
        next: 'rectificacion',
      },
      {
        action: 'Solicitar información',
        detail: 'Dejar el estado pendiente y pedir a Operaciones la fecha, el reporte y el resultado.',
        recap: 'Dejaste el estado pendiente y consultaste a Operaciones antes de cerrar el informe.',
        next: 'omision',
      },
      {
        action: 'Registrar una pérdida',
        detail: 'Informar que hubo pagos duplicados porque falta la constancia del control.',
        recap: 'Registraste una pérdida basándote en la falta de evidencia.',
        next: {
          title: 'Pérdida registrada sin sustento',
          considered:
            'Advertiste el riesgo de duplicidad, pero aún se desconoce si se revisaron los pagos o si hubo algún desembolso duplicado.',
          review:
            'Rectifica el informe. Pide la evidencia de la revisión y contrasta las operaciones con los abonos antes de cuantificar un impacto.',
          lesson:
            'La falta de una constancia abre una pregunta sobre el control. Para confirmar una pérdida se necesitan pruebas de lo ocurrido.',
        },
      },
    ],
  },
  rectificacion: {
    phase: 'Corrección',
    source: 'Aviso de Operaciones',
    message:
      'El informe ya salió como «Cumplido». Operaciones te comunica que una falla del sistema impidió generar el reporte y que nadie revisó los pagos. El sistema acaba de volver a funcionar.',
    fact: 'La jefatura ya recibió el informe. Todavía se puede recuperar el reporte de esta semana.',
    question: '¿Qué haces con el informe enviado?',
    hint: 'Piensa en quién recibió la primera versión y qué fechas necesitará para reconstruir lo ocurrido.',
    concept: [
      'Trazabilidad',
      'Conservar el historial de cambios permite saber qué se reportó, por qué se corrigió y quién recibió la actualización.',
    ],
    choices: [
      {
        action: 'Rectificar y avisar',
        detail: 'Comunicar la omisión, enviar una rectificación y pedir la revisión tardía.',
        recap:
          'Avisaste a la jefatura, corregiste el estado y pediste revisar los pagos fuera de plazo.',
        next: {
          title: 'Informe corregido y revisión pendiente',
          considered:
            'Corregiste el dato que recibió la jefatura y dejaste constancia de que el control venció sin ejecutarse.',
          review:
            'Conserva ambas versiones y acuerda un responsable y una hora de entrega. Comprueba el resultado de la revisión antes de cerrar el seguimiento.',
          lesson:
            'Corregir el informe permite tomar decisiones con datos fiables. La revisión solicitada todavía debe realizarse.',
        },
      },
      {
        action: 'Cambiar la fecha',
        detail: 'Pedir que hagan la revisión ahora y la registren con una hora anterior al vencimiento.',
        recap: 'Pediste registrar la revisión tardía como si se hubiera hecho dentro del plazo.',
        next: {
          title: 'Solicitud de alterar la fecha',
          considered:
            'Intentaste recuperar la revisión, pero pediste ocultar la demora. Si se modifica la hora, el registro ocultará cuánto tiempo estuvieron los pagos sin verificar.',
          review:
            'Solicita el registro de la hora real, comunica la discrepancia a la jefatura y conserva la evidencia de la incidencia y de la corrección.',
          lesson:
            'La fecha real permite evaluar el periodo de exposición y decidir si hace falta un control alternativo.',
        },
      },
      {
        action: 'Mantener el informe',
        detail: 'Dejar el estado como cumplido y esperar al siguiente cierre semanal.',
        recap: 'Mantuviste el informe sin corregir aun después de conocer la omisión.',
        next: {
          title: 'Omisión sin comunicar',
          considered:
            'La jefatura cree que se revisaron los pagos. El lote de esta semana sigue sin comprobarse y nadie ha recibido el encargo de recuperarlo.',
          review:
            'Comunica la omisión y rectifica el informe. Pide revisar el lote pendiente y documentar cualquier operación que necesite investigación.',
          lesson:
            'Si el informe oculta una omisión, quien supervisa el proceso puede dar por cubierto un riesgo que sigue abierto.',
        },
      },
    ],
  },
  omision: {
    phase: 'Revisión',
    source: 'Respuesta de Operaciones',
    message:
      '«El sistema falló antes del cierre. No pudimos generar el reporte y no revisamos los pagos. Ya se restableció el servicio y podemos recuperar el lote de esta semana».',
    fact: 'Cada reporte cubre una sola semana. El del próximo viernes excluirá los pagos de este periodo.',
    question: '¿Cómo atiendes el control vencido?',
    hint: '¿Qué pagos quedarían fuera si el equipo solo revisa el próximo reporte?',
    concept: [
      'Ejecución fuera de plazo',
      'Una revisión tardía permite detectar incidencias del periodo vencido. El registro debe conservar el plazo original y la fecha real de ejecución.',
    ],
    choices: [
      {
        action: 'Recuperar la revisión',
        detail:
          'Registrar la omisión, avisar a la jefatura y pedir que revisen el lote y validen las alertas.',
        recap:
          'Comunicaste la omisión y solicitaste revisar el lote de la semana y validar las alertas.',
        next: 'hallazgos',
      },
      {
        action: 'Esperar al viernes',
        detail: 'Registrar la demora y retomar el calendario habitual la próxima semana.',
        recap: 'Anotaste la demora y aplazaste la revisión hasta el siguiente ciclo.',
        next: {
          title: 'Una semana sin revisar',
          considered:
            'Reconociste el retraso, pero el siguiente reporte solo incluirá pagos nuevos. El lote pendiente quedará fuera de la revisión.',
          review:
            'Asigna a Operaciones la revisión del periodo omitido, fija un plazo y pide evidencia de los pagos incluidos y de los resultados.',
          lesson:
            'Al reanudar un control periódico, comprueba qué operaciones quedaron fuera durante la interrupción.',
        },
      },
      {
        action: 'Dar por cumplido',
        detail: 'Cerrar el control porque el sistema ya funciona y el reporte está disponible.',
        recap: 'Cerraste el control al restablecerse el servicio, sin comprobar los pagos.',
        next: {
          title: 'Servicio recuperado, control pendiente',
          considered:
            'El sistema vuelve a estar disponible. Operaciones aún debe comprobar si hubo pagos duplicados durante el periodo.',
          review:
            'Corrige el estado del control y solicita la revisión del lote. Registra la incidencia, la fecha efectiva y la evidencia del resultado.',
          lesson:
            'Recuperar el sistema permite retomar el trabajo. El control se ejecuta cuando alguien revisa las operaciones.',
        },
      },
    ],
  },
  hallazgos: {
    phase: 'Impacto',
    source: 'Reporte recuperado',
    message:
      'A las 5:40 p. m., Operaciones entrega la revisión del lote completo. Tres pagos coinciden en importe y beneficiario con otras órdenes. Tesorería aún debe contrastarlos con los abonos y los comprobantes.',
    fact: 'Hay tres alertas abiertas. Todavía se desconoce si hubo un doble abono o una pérdida.',
    question: '¿Cómo cierras el informe de hoy?',
    hint: 'Separa lo que ya hizo Operaciones de lo que Tesorería aún debe confirmar. ¿Quién dará seguimiento y cuándo?',
    concept: [
      'Impacto confirmado',
      'Una coincidencia puede corresponder a órdenes distintas. Para determinar el impacto se contrastan los comprobantes, los abonos efectivos y los importes recuperados.',
    ],
    choices: [
      {
        action: 'Programar la validación',
        detail:
          'Registrar la revisión tardía y acordar con Tesorería validar las tres alertas hoy antes de las seis.',
        recap:
          'Registraste la hora real y dejaste a Tesorería las tres alertas pendientes con plazo hasta las seis.',
        next: {
          title: 'Revisión tardía con seguimiento abierto',
          considered:
            'Documentaste la demora y la revisión de las 5:40. Las tres alertas siguen abiertas con un responsable y un plazo. El impacto está por determinar.',
          review:
            'A las seis, comprueba los abonos y el sustento de cada alerta. Comunica los resultados o escala las pendientes. Acuerda cómo revisar los pagos si el sistema vuelve a fallar.',
          lesson:
            'Registra cuándo se ejecutó el control y sigue cada alerta hasta que exista evidencia suficiente para cerrarla.',
        },
      },
      {
        action: 'Cerrar sin validar',
        detail: 'Archivar el reporte y dar por resueltas las tres alertas al terminar la revisión.',
        recap: 'Cerraste las tres alertas antes de recibir la validación de Tesorería.',
        next: {
          title: 'Alertas cerradas antes de tiempo',
          considered:
            'Recuperaste la revisión semanal. Al cerrar las coincidencias sin contrastarlas, un pago duplicado podría pasar inadvertido.',
          review:
            'Reabre las tres alertas. Acuerda un plazo con Tesorería y pide que documente, para cada operación, si el abono corresponde a una orden válida.',
          lesson:
            'Detectar una coincidencia y resolverla son dos tareas distintas. Cada cierre requiere evidencia.',
        },
      },
      {
        action: 'Sumar las pérdidas',
        detail: 'Informar como pérdida confirmada la suma de los tres pagos señalados.',
        recap: 'Clasificaste las tres coincidencias como pérdidas antes de verificar los abonos.',
        next: {
          title: 'Pérdidas atribuidas a tres alertas sin validar',
          considered:
            'Tomaste en cuenta las alertas, pero cada coincidencia podría corresponder a una orden legítima. Aún se desconoce el importe afectado.',
          review:
            'Rectifica la clasificación y deja las tres operaciones en investigación. Verifica con Tesorería los abonos, posibles duplicados y recuperaciones antes de informar un importe.',
          lesson: 'Distingue el importe bajo revisión de la pérdida que realmente se pueda acreditar.',
        },
      },
    ],
  },
}
