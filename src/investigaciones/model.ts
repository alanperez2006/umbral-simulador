import type { Choice, Outcome, Step } from '../case.ts'

export type Evidence = { title: string; source: string; text: string }

export type InvestigationChoice = Pick<Choice, 'action' | 'detail' | 'recap'> & {
  impact: string
  review?: string
}

export type InvestigationStep = Pick<Step, 'source' | 'message' | 'question' | 'hint' | 'concept'> & {
  phase: string
  photo: string
  facts: [string, string][]
  evidence: [Evidence, Evidence, ...Evidence[]]
  choices: [InvestigationChoice, InvestigationChoice, InvestigationChoice]
}

export type Investigation = {
  phases: readonly string[]
  steps: readonly ((path: readonly number[]) => Omit<InvestigationStep, 'phase'>)[]
  conclude: (path: readonly number[], reviews: string[]) => Outcome
}

export function decision(
  action: string,
  detail: string,
  impact: string,
  review?: string,
): InvestigationChoice {
  return { action, detail, recap: action + '.', impact, review }
}

export function evidence(title: string, source: string, text: string): Evidence {
  return { title, source, text }
}
