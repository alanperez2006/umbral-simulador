import { title, type CaseId } from './case.ts'
const photosByPath = import.meta.glob<string>(
  './archivo/{acceso,alcance,condiciones,control,correo,credencial,solicitud}.webp',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
)
export const photo = (name: string) => photosByPath['./archivo/' + (name === 'muelle' ? 'condiciones' : name) + '.webp']

export const cases = [
  {
    name: title,
    shortTitle: 'Control de acceso',
    subtitle: 'Solicitud de acceso temporal',
    image: 'acceso',
    category: 'Ciberseguridad',
    level: 'Media',
    time: '6–9',
    text: 'Operaciones solicita acceso urgente a un sistema de clientes. El perfil incluye permisos adicionales. ¿Cómo tramitas el pedido?',
    tags: 'Accesos · Privilegios · Exposición',
  },
  {
    name: 'Una actualización pendiente',
    shortTitle: 'Correo sospechoso',
    subtitle: 'Solicitud de actualización de credenciales',
    image: 'correo',
    category: 'Ciberseguridad',
    level: 'Media',
    time: '6–9',
    text: 'Recibes un correo que aparenta ser de un proveedor y solicita actualizar credenciales. ¿Qué haces con el mensaje?',
    tags: 'Phishing · Ingeniería social · Fraude',
  },
  {
    name: 'El control que no llegó al cierre',
    shortTitle: 'Control de pagos',
    subtitle: 'Revisión semanal de pagos',
    image: 'control',
    category: 'Riesgo operacional',
    level: 'Alta',
    time: '7–10',
    text: 'El tablero de pagos figura en verde, pero falta la constancia de revisión. ¿Cómo gestionas el cierre y qué informas?',
    tags: 'Controles · Evidencia · Impacto',
  },
  {
    name: 'El último turno del muelle',
    shortTitle: 'Turnos en papel',
    subtitle: 'Reservas manuales durante una caída del sistema',
    image: 'muelle',
    category: 'Riesgo operacional',
    level: 'Media',
    time: '6–9',
    text: 'El portal de reservas cae antes del último turno de descarga. Tres conductores esperan. ¿Cómo recibes y regularizas sus solicitudes?',
    tags: 'Continuidad · Contingencia · Reservas',
  },
] as const
export function caseInfo(id: CaseId) {
  const index = cases.findIndex((c) => c.image === id)
  return { ...cases[index], number: String(index + 1).padStart(2, '0') }
}
