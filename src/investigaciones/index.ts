import type { CaseId } from '../case.ts'
import { accessInvestigation } from './acceso.ts'
import { emailInvestigation } from './correo.ts'
import { controlInvestigation } from './control.ts'
import { dockInvestigation } from './muelle.ts'

export const investigations = {
  acceso: accessInvestigation,
  correo: emailInvestigation,
  control: controlInvestigation,
  muelle: dockInvestigation,
}

export const investigationEdition = 'investigacion' as const

export function resolveInvestigation(path: number[], caseId: CaseId) {
  if (!Object.hasOwn(investigations, caseId)) throw Error('Expediente inválido')
  const { phases, steps, conclude } = investigations[caseId]
  if (path.length > steps.length) throw Error('Ruta inválida')
  const entries = path.map((index, position) => {
    if (!Number.isInteger(index)) throw Error('Opción inválida')
    const step = { ...steps[position](path.slice(0, position)), phase: phases[position] }
    const choice = step.choices[index]
    if (!choice) throw Error('Opción inválida')
    return { scene: position, step, choice }
  })
  if (path.length === steps.length) {
    const reviews = entries.flatMap(({ choice }) => choice.review ? [choice.review] : [])
    return { current: conclude(path, reviews), entries }
  }
  const step = { ...steps[path.length](path), phase: phases[path.length] }
  return { current: path.length, entries, investigation: { step, phases, position: path.length } }
}
