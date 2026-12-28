import type { Step } from './case.ts'

const ending = (title: string, considered: string, review: string, lesson: string) => ({
  title,
  considered,
  review,
  lesson,
})
export type EmailScene = 'mensaje' | 'pagina' | 'datos' | 'confirmacion'
export const emailSteps: Record<EmailScene, Step> = {
  mensaje: {
    phase: 'Mensaje',
    source: 'Correo recibido',
    message:
      'De: Soporte de cuentas · soporte@portal-nexofacturas.example\nAsunto: Actualización pendiente de su cuenta\n\nHemos actualizado nuestro portal. Para evitar interrupciones, ingrese al enlace y confirme sus datos de acceso antes de las 12:00 p. m. Su cuenta podría quedar suspendida.',
    fact: 'El mensaje usa el nombre y los colores del proveedor habitual, pero el remitente es distinto al que recuerdas. Nadie ha avisado sobre una actualización.',
    question: '¿Qué haces al recibir el correo?',
    hint: '¿Qué puedes comprobar usando información que ya tenías antes de recibir este correo?',
    concept: [
      'Verificación independiente',
      'Confirma la solicitud usando un contacto conocido previamente, sin depender de los datos del mensaje.',
    ],
    choices: [
      {
        action: 'Abrir el enlace',
        detail: 'Revisar la actualización para evitar la suspensión.',
        recap: 'Abriste el enlace del correo.',
        next: 'pagina',
      },
      {
        action: 'Verificar y reportar',
        detail: 'Consultar al proveedor por un canal conocido y reportar el mensaje.',
        recap: 'Consultaste al proveedor por un contacto conocido y reportaste el correo.',
        next: 'confirmacion',
      },
      {
        action: 'Eliminar el correo',
        detail: 'Borrar el mensaje y continuar trabajando.',
        recap: 'Eliminaste el correo sin comunicarlo.',
        next: ending(
          'Mensaje eliminado sin reporte',
          'Evitaste interactuar con el enlace. El equipo de seguridad no recibió la información.',
          'Reporta el mensaje siguiendo el procedimiento interno y conserva la información que te indiquen.',
          'El reporte ayuda a identificar si otras personas recibieron el mismo mensaje.',
        ),
      },
    ],
  },
  pagina: {
    phase: 'Página',
    source: 'Página simulada',
    message:
      'La página se parece al portal habitual y solicita usuario y contraseña. La dirección del navegador es distinta a la que recuerdas.',
    fact: 'Esta página es una simulación. No se abre ningún enlace ni se solicitan credenciales reales.',
    question: '¿Qué haces ahora?',
    hint: 'La apariencia puede copiarse. Considera cómo llegaste y confirma la dirección por otro medio.',
    concept: ['Página sospechosa', 'La apariencia de una página no garantiza su legitimidad.'],
    choices: [
      {
        action: 'Cerrar y reportar',
        detail: 'Cerrar la página sin ingresar datos y comunicar lo ocurrido.',
        recap: 'Cerraste la página sin ingresar datos y reportaste la apertura.',
        next: ending(
          'Interacción detenida y reportada',
          'Abriste el enlace, pero no ingresaste credenciales y comunicaste lo sucedido.',
          'Conserva el mensaje y sigue las indicaciones de Seguridad para revisar el dispositivo.',
          'Reporta qué ocurrió para que el equipo pueda evaluar la exposición.',
        ),
      },
      {
        action: 'Ingresar datos simulados',
        detail: 'Simular el ingreso de credenciales para evitar la suspensión.',
        recap: 'Simulaste el envío de credenciales.',
        next: 'datos',
      },
      {
        action: 'Cerrar sin comunicar',
        detail: 'Cerrar la página sin ingresar datos y seguir trabajando.',
        recap: 'Cerraste la página sin ingresar datos ni avisar.',
        next: ending(
          'Interacción detenida sin reporte',
          'No ingresaste credenciales, pero abriste el enlace.',
          'Comunica la apertura al equipo de seguridad para que pueda evaluar lo ocurrido.',
          'Informar una interacción temprana ayuda a evaluar sus posibles efectos.',
        ),
      },
    ],
  },
  datos: {
    phase: 'Respuesta',
    source: 'Alerta interna',
    message:
      'Una alerta interna indica que el correo podría ser fraudulento. La simulación registra que enviaste los datos.',
    fact: 'No se ingresaron ni enviaron datos reales.',
    question: '¿Cuál es tu siguiente acción?',
    hint: 'Indica cuándo ocurrió y qué tipo de datos ingresaste. Nunca incluyas tu contraseña en el reporte.',
    concept: [
      'Reporte de incidentes',
      'Informar pronto y con precisión permite activar la respuesta correspondiente.',
    ],
    choices: [
      {
        action: 'Reportar de inmediato',
        detail: 'Avisar de la apertura y del envío simulado sin compartir la contraseña.',
        recap: 'Informaste al equipo de seguridad lo que ocurrió.',
        next: ending(
          'Credenciales expuestas y respuesta activada',
          'Comunicaste la apertura y el ingreso simulado de datos.',
          'Cambia la contraseña desde el portal oficial y coordina con Seguridad la revisión de las sesiones activas.',
          'Reporta sin demora y describe con precisión las acciones realizadas.',
        ),
      },
      {
        action: 'Cambiar sin informar',
        detail: 'Usar un acceso conocido para cambiar la contraseña sin comunicarlo.',
        recap: 'Cambiaste la contraseña sin informar al equipo.',
        next: ending(
          'Acción individual sin investigación',
          'Actuaste para proteger la cuenta, pero el equipo no conoce lo ocurrido.',
          'Reporta el incidente para que se evalúe la cuenta y el alcance.',
          'Una respuesta coordinada permite investigar más allá del cambio de contraseña.',
        ),
      },
      {
        action: 'Esperar señales',
        detail: 'Actuar solo si aparecen movimientos extraños.',
        recap: 'Decidiste esperar antes de actuar.',
        next: ending(
          'Respuesta retrasada',
          'No tomaste medidas inmediatas tras el ingreso simulado.',
          'Comunica lo sucedido cuanto antes y sigue las instrucciones de seguridad.',
          'La ausencia de señales visibles no demuestra que los datos estén seguros.',
        ),
      },
    ],
  },
  confirmacion: {
    phase: 'Verificación',
    source: 'Respuesta del proveedor',
    message:
      'El proveedor responde «No hemos solicitado una actualización de credenciales por correo». Seguridad de Nexo Servicios confirma que recibió tu reporte y te pide conservar el mensaje.',
    fact: 'El contacto se obtuvo de los registros que la empresa ya tenía, no del correo recibido.',
    question: '¿Qué haces a continuación?',
    hint: 'Ya confirmaste por un canal conocido. Piensa en cómo colaborar sin propagar el enlace.',
    concept: [
      'Canal independiente',
      'Usar un contacto conocido previamente permite contrastar una solicitud sospechosa.',
    ],
    choices: [
      {
        action: 'Conservar y colaborar',
        detail: 'Seguir el procedimiento y proporcionar la información solicitada.',
        recap: 'Conservaste el mensaje y colaboraste con Seguridad.',
        next: ending(
          'Solicitud verificada y reportada',
          'Contrastaste la solicitud y permitiste que Seguridad investigue.',
          'Conserva el correo según las instrucciones y aporta los detalles solicitados.',
          'Verifica por un canal conocido y sigue el procedimiento de reporte.',
        ),
      },
      {
        action: 'Coordinar una alerta',
        detail: 'Consultar con Seguridad cómo comunicar la alerta al equipo.',
        recap: 'Coordinaste la comunicación con Seguridad.',
        next: ending(
          'Alerta coordinada',
          'Verificaste la solicitud y coordinaste cómo informar al equipo.',
          'Evita difundir el enlace sospechoso y sigue las indicaciones de Seguridad.',
          'La comunicación oportuna y coordinada ayuda a prevenir nuevas interacciones.',
        ),
      },
      {
        action: 'Responder al correo',
        detail: 'Preguntar al remitente por qué el proveedor niega la actualización.',
        recap: 'Respondiste al remitente sospechoso.',
        next: ending(
          'Contacto con el remitente sospechoso',
          'La consulta independiente ya indicaba que el proveedor no había enviado la solicitud.',
          'Informa a Seguridad que respondiste y sigue sus instrucciones.',
          'Ante un mensaje sospechoso, verifica por canales conocidos y evita responder al remitente.',
        ),
      },
    ],
  },
}
