import { problemKey, ROUND_SIZE, shuffle, type Mode, type Op, type Problem } from './makeProblem'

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

function stepsFrom(pos: number, op: Op, used: ReadonlySet<string>): Problem[] {
  const out: Problem[] = []
  const room = op === '+' ? PAD_MAX - pos : pos - PAD_MIN
  for (let b = 1; b <= room; b += 1) {
    const problem: Problem =
      op === '+' ? { a: pos, b, op, answer: pos + b } : { a: pos, b, op, answer: pos - b }
    if (!used.has(problemKey(problem))) out.push(problem)
  }
  return out
}

function isImmediateReverse(problem: Problem, previous: Problem | null): boolean {
  return previous != null && problem.op !== previous.op && problem.b === previous.b
}

function chooseStep(
  pos: number,
  ops: readonly Op[],
  rng: () => number,
  previous: Problem | null,
  used: ReadonlySet<string>,
): Problem | null {
  const fresh = ops.flatMap((op) => stepsFrom(pos, op, used))
  if (fresh.length === 0) return null
  const forward = fresh.filter((item) => !isImmediateReverse(item, previous))
  return shuffle(forward.length > 0 ? forward : fresh, rng)[0]!
}

function openStarts(op: Op, used: ReadonlySet<string>, rng: () => number): number | null {
  const starts: number[] = []
  for (let pos = PAD_MIN; pos <= PAD_MAX; pos += 1) {
    if (stepsFrom(pos, op, used).length > 0) starts.push(pos)
  }
  if (starts.length === 0) return null
  return shuffle(starts, rng)[0]!
}

function chainMix(count: number, rng: () => number): Problem[] {
  let pos = PAD_MIN + Math.floor(rng() * (PAD_MAX - PAD_MIN + 1))
  const used = new Set<string>()
  const out: Problem[] = []
  let previous: Problem | null = null
  for (let index = 0; index < count; index += 1) {
    const ops: Op[] = pos <= PAD_MIN ? ['+'] : pos >= PAD_MAX ? ['-'] : ['+', '-']
    const problem = chooseStep(pos, ops, rng, previous, used)
    if (!problem) throw new Error('青蛙混合题链中断')
    out.push(problem)
    used.add(problemKey(problem))
    previous = problem
    pos = problem.answer
  }
  return out
}

function chainOneWay(op: Op, count: number, rng: () => number): Problem[] {
  const used = new Set<string>()
  const out: Problem[] = []
  let pos = openStarts(op, used, rng)
  if (pos == null) throw new Error('青蛙定向题没有起点')
  for (let index = 0; index < count; index += 1) {
    let problem = chooseStep(pos, [op], rng, null, used)
    if (!problem) {
      pos = openStarts(op, used, rng)
      if (pos == null) throw new Error('青蛙定向题链中断')
      problem = chooseStep(pos, [op], rng, null, used)
    }
    if (!problem) throw new Error('青蛙定向题链中断')
    out.push(problem)
    used.add(problemKey(problem))
    pos = problem.answer
  }
  return out
}

/** 青蛙新开局：10 以内且不含 0。混合模式全程落点接起点；只加/只减碰到 10 或 1 才换起点。 */
export function makeFrogRound(
  mode: Mode,
  rng: () => number = Math.random,
  count = ROUND_SIZE,
): Problem[] {
  if (mode === 'add') return chainOneWay('+', count, rng)
  if (mode === 'sub') return chainOneWay('-', count, rng)
  return chainMix(count, rng)
}

export function frogFacesRight(from: number, to: number): boolean {
  if (to === from) return true
  const start = padSlot(from)
  const end = padSlot(to)
  if (end.col === start.col) return true
  return end.col > start.col
}
