import { decision, evidence, type Investigation } from './model.ts'

const receipt = ['Dos listas por unificar', 'Talonario único', 'Acuses sin prioridad horaria']
const approval = ['Solo firma de recepción', 'Dos pedidos en espera', 'Una reserva con dos firmas']
const replay = ['Reintentos en pausa', 'Reintentos liberados', 'Bandeja vaciada']
const entry = ['Tres altas manuales', 'Cruce por guía', 'Solo totales globales']

export const dockInvestigation: Investigation = {
  phases: ['Caída', 'Cupos', 'Retorno', 'Cruce', 'Relevo'],
  steps: [
    () => ({
      source: 'Muelle Norte · 14:05',
      photo: 'condiciones',
      message: '«Se apagó la pantalla justo después de enviar. ¿Vuelvo a hacer la cola?» En la terminal de Bahía Tinta, tres transportistas esperan un turno de descarga. Coordinas la ventanilla. El portal acaba de caer y el último camión debe entrar a las 16:00.',
      facts: [['Servicio', 'Reserva de descarga'], ['Portal', 'Fuera de línea'], ['Solicitudes', 'Tres'], ['Corte', '15:30'], ['Último turno', '16:00']],
      evidence: [
        evidence('Parte de guardia', 'Sistemas · 14:06', 'Desde las 14:02 el portal no devuelve confirmaciones. Algunos envíos pudieron grabarse. La recuperación tardará al menos media hora. El registro de entrada de camiones sigue disponible.'),
        evidence('Sobre de contingencia', 'Jefatura · 14:08', 'Se activa la recepción manual hasta las 15:30. Hay un talonario con copia. Anotar hora, guía, matrícula y operador. El resguardo acredita recepción. Solo una autorización aparte habilita el ingreso. A igualdad de prioridad decide la hora.'),
      ],
      question: '¿Qué se lleva cada conductor de la ventanilla?',
      hint: 'Imagina que dos personas reclaman el mismo horario. ¿Qué dato necesitará el siguiente turno para reconstruir el orden?',
      concept: ['Trazabilidad', 'Una referencia que aparece tanto en el resguardo como en la copia de custodia permite seguir el pedido aunque cambie el operador.'],
      choices: [
        decision('Abrir dos filas con listas separadas', 'Dividir por tipo de carga, anotar los datos y dar a cada conductor el número de su fila.', 'Las listas conservan la hora, pero un mismo número puede aparecer en ambas.', 'Identifica cada fila al unificar los números.'),
        decision('Entregar la copia numerada del talonario', 'Usar una sola secuencia, completar los cuatro campos y marcar la copia como recibida, sin cupo asignado.', 'Cada conductor conserva una referencia que se puede contrastar con la de ventanilla.'),
        decision('Dar un acuse por guía al final de la ronda', 'Recoger matrícula y firma del operador y estampar la hora del lote en las tres copias.', 'El lote identifica las guías, pero no permite ordenar pedidos de igual prioridad.', 'Conserva la hora del lote y señala la falta de horas individuales.'),
      ],
    }),
    ([intake]) => ({
      source: 'Patio · 14:20',
      photo: 'solicitud',
      message: 'La encargada de patio trae la hoja de capacidad. Queda un espacio reservado para contingencias. Dos conductores piden ese espacio. El tercero insiste en que ya había enviado su guía por el portal.',
      facts: [['Registro', receipt[intake]], ['Cupo manual', 'Uno'], ['Segunda firma', 'Hasta las 14:30']],
      evidence: [
        evidence('Relación de cargas', 'Ventanilla · 14:18', 'G17 lleva pescado en frío y presenta certificado de prioridad. G18 lleva cajas vacías. G19, con carga seca, declara un envío previo sin acuse. Las tres matrículas coinciden con sus guías.'),
        evidence('Ficha del espacio M', 'Patio · 14:20', 'M está fuera del inventario web. Tiene preferencia la carga refrigerada certificada. Para reservarlo firman recepción y patio tras comprobar guía, matrícula y prioridad. La encargada sale a las 14:30 y vuelve a las 15:20.'),
      ],
      question: '¿Qué instrucción das para el espacio M?',
      hint: 'El certificado determina el orden. Revisa quién puede convertir esa prioridad en una reserva antes de las 14:30.',
      concept: ['Doble control', 'Una segunda persona comprueba la asignación antes de que genere un compromiso con el conductor.'],
      choices: [
        decision('Emitir el pase de G17 con tu firma', 'Usar el certificado y pedir a patio que firme el pase cuando regrese.', 'El pase circula antes de que patio valide la asignación. Todavía no consta un ingreso.', 'Retén el pase de G17 hasta obtener la segunda validación con su hora real.'),
        decision('Reservar la decisión para el retorno del portal', 'Mantener G17 y G18 en espera hasta contrastar la capacidad en pantalla.', 'Se pierde la primera ventana de firma y el portal no mostrará el espacio M.', 'Convoca a patio a las 15:20 para decidir el cupo manual.'),
        decision('Validar G17 con patio y dejar G18 en espera', 'Contrastar certificado, matrícula y guía, firmar ambos la reserva M y mantener G19 en consulta.', 'G17 obtiene el único cupo manual con ambas firmas. G18 queda en espera y G19 sigue pendiente de cruce.'),
      ],
    }),
    ([, allocation]) => ({
      source: 'Sala de control · 14:52',
      photo: 'alcance',
      message: 'Vuelve la pantalla. En la esquina aparece una cuenta regresiva de tres minutos. Sistemas te pide decidir qué hacer con la bandeja de reintentos antes de empezar a transcribir las hojas.',
      facts: [['Espacio M', approval[allocation]], ['Reintento', '14:55'], ['Barrera', 'Sin ingresos de estas guías']],
      evidence: [
        evidence('Cola de salida', 'Terminal local · 14:52', 'Un envío en espera, guía G19, hora 14:02. El temporizador volverá a solicitar el turno. Cada reintento recibe un identificador nuevo. Una solicitud aceptada puede seguir en la cola si se perdió su respuesta.'),
        evidence('Opciones de recuperación', 'Sistemas · 14:53', 'Se puede aislar la cola sin detener nuevas consultas. El borrado elimina el detalle local. A las 15:00 estará disponible el registro central por guía, fecha y matrícula.'),
      ],
      question: '¿Cómo manejas el envío pendiente?',
      hint: 'La bandeja muestra lo que el terminal espera recibir. ¿Qué fuente te dirá lo que el servidor aceptó?',
      concept: ['Reintento seguro', 'Repetir una operación sin comprobar su efecto anterior puede crear otra reserva para el mismo viaje.'],
      choices: [
        decision('Pausar la cola y guardar su detalle', 'Conservar el envío de las 14:02 y consultar el registro central antes de liberarlo.', 'El intento queda disponible para cotejo sin generar una segunda petición.'),
        decision('Dejar que termine el reintento automático', 'Esperar la respuesta nueva antes de registrar las hojas manuales.', 'Sale otra petición de G19 con un identificador distinto. Su aceptación aún debe comprobarse.', 'Verifica por separado la respuesta del reintento de G19.'),
        decision('Vaciar la bandeja y usar las hojas', 'Evitar reenvíos y tomar las copias de ventanilla como lista de trabajo.', 'Se evita otro envío, pero se pierde el detalle local de la petición original.', 'Documenta la eliminación de la cola y conserva el extracto central.'),
      ],
    }),
    ([intake, allocation, queue]) => ({
      source: 'Registro central · 15:00',
      photo: 'control',
      message: 'El registro devuelve una reserva de G19 a las 14:02. El operador de relevo propone ingresar tres filas nuevas para que el tablero muestre los tres papeles que tiene en la mano.',
      facts: [['Recepción', receipt[intake]], ['Cola', replay[queue]], ['Espacio M', approval[allocation]]],
      evidence: [
        evidence('Extracto de la jornada', 'Portal · 15:00', 'G19 coincide en fecha y matrícula con la reserva R8. G17 y G18 no figuran. ' + ['La petición en pausa corresponde al viaje de R8.', 'La petición de las 14:55 fue rechazada por falta de cupos web. R8 sigue vigente.', 'El servidor conserva R8 aunque se borró la cola local.'][queue]),
        evidence('Reglas de transcripción', 'Coordinación · 15:02', 'Vincular hojas a reservas existentes por viaje. Registrar por separado la recepción y la hora real de carga. Un alta pendiente no habilita el ingreso. Solo M con dos firmas puede pasar a confirmado. Cada alta genera una fila distinta.'),
      ],
      question: '¿Cómo dejas representados los tres viajes?',
      hint: 'Cuenta viajes, reservas y hojas por separado. ¿Para qué guía ya existe una fila que puedes aprovechar?',
      concept: ['Conciliación por operación', 'Dos fuentes pueden coincidir en cantidad y referirse a viajes diferentes. La clave de cruce debe identificar el mismo viaje en ambas.'],
      choices: [
        decision('Crear tres altas pendientes con sus copias', 'Conservar R8 y dejar que el siguiente turno depure las coincidencias.', 'G19 queda en dos filas, una vigente y otra pendiente. Eso no acredita dos ingresos.', 'Vincula la copia de G19 a R8 y anula la fila sobrante con constancia.'),
        decision('Vincular G19 a R8 y cargar solo G17 y G18', 'Conservar ambas horas según consten, registrar el estado de las firmas y retirar cualquier reintento ya identificado.', 'G19 conserva R8. G18 queda pendiente y G17 refleja el estado documentado de M.'),
        decision('Anotar el total del lote junto al extracto', 'Guardar las tres copias en un sobre y diferir las altas hasta la llegada de patio.', 'El portal solo muestra R8. El total no permite consultar la situación individual de G17 y G18.', 'Carga G17 y G18 con su estado y enlaza el resguardo de G19 a R8.'),
      ],
    }),
    ([, allocation, queue, load]) => ({
      source: 'Cambio de guardia · 15:15',
      photo: 'condiciones',
      message: 'Faltan quince minutos para el corte. El conductor de G18 pregunta si debe quedarse. Patio regresa en cinco minutos y tu relevo necesita saber qué puede comunicar y qué debe verificar.',
      facts: [['Regularización', entry[load]], ['Espacio M', approval[allocation]], ['Corte', '15:30']],
      evidence: [
        evidence('Hoja del relevo', 'Ventanilla · 15:12', ['Hay dos filas para G19. Solo R8 está confirmada.', 'Cada guía tiene una fila. R8 sigue vigente.', 'Solo R8 está en pantalla. Las tres copias siguen en papel.'][load] + ' ' + ['El pase de G17 tiene una firma.', 'M sigue sin asignación.', 'Patio y recepción firmaron M para G17.'][allocation] + (queue === 0 && load !== 1 ? ' La cola sigue en pausa.' : '')),
        evidence('Parte de barrera', 'Patio · 15:14', 'Ninguno de los tres vehículos ha entrado. No hay más espacios. A las 15:30 el supervisor debe firmar el cruce, avisar a cada conductor y ofrecer otra fecha a quien siga sin turno. Los pendientes se escalan a coordinación.'),
      ],
      question: '¿Qué entregas al supervisor antes de salir?',
      hint: 'Piensa en lo que G18 necesita saber ahora y en quién responderá por cualquier excepción a las 15:30.',
      concept: ['Relevo operativo', 'Una entrega verificable identifica el estado de cada solicitud, su responsable y el momento en que debe resolverse o escalarse.'],
      choices: [
        decision('Cerrar la incidencia con el parte de Sistemas', 'Archivar las hojas y dejar que cada conductor consulte su estado por el portal.', 'Se registra la recuperación técnica sin comprobar la respuesta a los conductores.', 'Reabre el seguimiento operativo y recoge los avisos individuales.'),
        decision('Entregar el sobre para revisión al final del día', 'Pedir a los tres conductores que esperen una llamada después del turno de las 16:00.', 'La revisión propuesta llega después del corte y del último turno.', 'Adelanta el cruce y el aviso al corte de las 15:30.'),
        decision('Entregar el detalle por guía y acordar el corte', 'Avisar a G18 que sigue sin cupo. Encargar al supervisor el cruce con patio a las 15:20, los avisos y el escalamiento a las 15:30.', 'El supervisor recibe un plazo y una acción por viaje. La firma final y las notificaciones aún deben acreditarse.'),
      ],
    }),
  ],
  conclude: ([, allocation, queue, load, handoff], reviews) => ({
    title: handoff === 0 ? 'Portal recuperado, atención sin verificar'
      : handoff === 1 ? 'Revisión programada fuera de plazo'
      : load === 0 ? 'Dos registros para un solo viaje'
      : load === 2 ? 'Regularización pendiente por guía'
      : allocation !== 2 ? 'Cupo manual pendiente de validación'
      : reviews.length ? 'Relevo con observaciones documentadas'
      : 'Tres viajes conciliados y relevo en plazo',
    considered: ['G17 tiene un pase con una sola firma.', 'G17 aún no tiene asignación.', 'G17 tiene reserva manual con dos firmas.'][allocation]
      + ' G18 sigue sin cupo. ' + ['G19 tiene una fila adicional pendiente junto a R8.', 'G19 quedó vinculada a R8.', 'Solo R8 figura en el portal.'][load]
      + (queue === 0 && load !== 1 ? ' Retira el reintento en pausa tras cotejarlo.' : ''),
    review: reviews.join(' ') || 'Recoge la firma del supervisor y los avisos a las 15:30. Comprueba qué alternativa se ofreció a G18 antes de cerrar.',
    lesson: 'Separa el acuse de la autorización. Al volver el sistema, cruza cada viaje antes de repetirlo y entrega los pendientes con responsable y hora.',
  }),
}
