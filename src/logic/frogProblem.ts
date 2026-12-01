import type { Problem } from './makeProblem'

export const PAD_MIN = 1
export const PAD_MAX = 10

export function padSlot(pad: number): { col: number; row: number } {
  if (pad <= 5) return { col: pad - 1, row: 0 }
  return { col: PAD_MAX - pad, row: 1 }
}

export function padAnchor(pad: number): { x: number; y: number } {
  const slot = padSlot(pad)
  return { x: (slot.col + 0.5) * 20, y: slot.row === 0 ? 38 : 78 }
}

export function frogStart(problem: Problem): number {
  return problem.a
}

export function frogSteps(problem: Problem): number {
  return problem.b
}

export function frogLanding(problem: Problem): number {
  return problem.answer
}

export function isFrogProblem(problem: Problem): boolean {
  if (problem.a < PAD_MIN || problem.a > PAD_MAX) return false
  if (problem.b < PAD_MIN || problem.b > PAD_MAX) return false
  if (problem.answer < PAD_MIN || problem.answer > PAD_MAX) return false
  if (problem.op === '+') return problem.a + problem.b === problem.answer
  return problem.op === '-' && problem.a - problem.b === problem.answer
}

export function frogFacesRight(from: number, to: number): boolean {
  if (to === from) return true
  const start = padSlot(from)
  const end = padSlot(to)
  if (end.col === start.col) return true
  return end.col > start.col
}
