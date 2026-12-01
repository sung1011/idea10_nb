import { ROUND_SIZE, type Problem } from './makeProblem'
import { frogStart, isFrogProblem, PAD_MAX, PAD_MIN } from './frogProblem'

export type FrogMotion = 'idle' | 'hop' | 'cheer' | 'splash' | 'return'

export const FROG_HOP_MS = 260
export const FROG_CHEER_MS = 1000
export const FROG_SPLASH_MS = 700
export const FROG_RETURN_MS = 420

export type FrogPlay = {
  problems: Problem[]
  index: number
  /** 选中的落点。0 表示还没选。 */
  picked: number
  /** 青蛙当前所在荷叶。idle 时等于起点。 */
  pad: number
  hopStep: number
  motion: FrogMotion
  outcome: '' | 'correct' | 'wrong'
  moving: boolean
  settled: boolean
  accounted: boolean
  locked: boolean
  wrongOnce: boolean[]
  hintOnce: boolean[]
  firstTryThisRound: number
  hintThisRound: number
}

export type FrogConfirmResult = 'empty' | 'locked' | 'correct' | 'wrong'

export function currentFrogProblem(play: FrogPlay): Problem {
  const problem = play.problems[play.index]
  if (!problem) throw new Error('没有当前题')
  return problem
}

export function hopPath(start: number, target: number): number[] {
  if (target === start) return []
  const step = target > start ? 1 : -1
  const pads: number[] = []
  for (let pad = start + step; step > 0 ? pad <= target : pad >= target; pad += step) {
    pads.push(pad)
  }
  return pads
}

export function createFrogPlay(problems: Problem[]): FrogPlay {
  if (problems.length !== ROUND_SIZE) throw new Error('青蛙必须 10 题')
  const first = problems[0]
  if (!first || !problems.every(isFrogProblem)) throw new Error('青蛙题目必须在 1 到 10 且不含 0')
  return {
    problems,
    index: 0,
    picked: 0,
    pad: frogStart(first),
    hopStep: 0,
    motion: 'idle',
    outcome: '',
    moving: false,
    settled: false,
    accounted: false,
    locked: false,
    wrongOnce: Array.from({ length: ROUND_SIZE }, () => false),
    hintOnce: Array.from({ length: ROUND_SIZE }, () => false),
    firstTryThisRound: 0,
    hintThisRound: 0,
  }
}

export function restoreFrog(play: FrogPlay) {
  play.pad = frogStart(currentFrogProblem(play))
  play.picked = 0
  play.hopStep = 0
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
}

export function selectFrogPad(play: FrogPlay, pad: number): boolean {
  if (play.moving || play.settled || play.locked) return false
  if (!Number.isInteger(pad) || pad < PAD_MIN || pad > PAD_MAX) return false
  const start = frogStart(currentFrogProblem(play))
  if (pad === start || play.picked === pad) return false
  play.picked = pad
  return true
}

export function confirmFrog(play: FrogPlay): FrogConfirmResult {
  if (play.moving || play.settled || play.locked) return 'locked'
  const problem = currentFrogProblem(play)
  const start = frogStart(problem)
  if (play.picked < PAD_MIN || play.picked > PAD_MAX || play.picked === start) return 'empty'
  play.locked = true
  play.moving = true
  play.motion = 'hop'
  play.hopStep = 0
  play.pad = start
  if (play.picked === problem.answer) {
    if (!play.wrongOnce[play.index]) play.firstTryThisRound += 1
    play.outcome = 'correct'
    return 'correct'
  }
  play.wrongOnce[play.index] = true
  play.outcome = 'wrong'
  return 'wrong'
}

export function advanceHop(play: FrogPlay): 'mid' | 'landed' {
  const start = frogStart(currentFrogProblem(play))
  const path = hopPath(start, play.picked)
  if (play.hopStep >= path.length) return 'landed'
  play.pad = path[play.hopStep]!
  play.hopStep += 1
  play.motion = 'hop'
  return play.hopStep >= path.length ? 'landed' : 'mid'
}

export function beginFrogCheer(play: FrogPlay) {
  if (play.outcome !== 'correct') return
  play.pad = play.picked
  play.motion = 'cheer'
  play.moving = true
  play.locked = true
}

export function beginFrogSplash(play: FrogPlay) {
  play.pad = play.picked
  play.motion = 'splash'
  play.moving = true
  play.locked = true
}

export function beginFrogReturn(play: FrogPlay) {
  play.pad = frogStart(currentFrogProblem(play))
  play.motion = 'return'
  play.moving = true
  play.locked = true
}

export function arriveFrogNext(play: FrogPlay): 'next' | 'done' {
  if (play.index >= play.problems.length - 1) {
    play.moving = false
    play.motion = 'idle'
    play.outcome = ''
    play.settled = true
    play.locked = true
    play.picked = 0
    play.hopStep = 0
    return 'done'
  }
  play.index += 1
  play.pad = frogStart(currentFrogProblem(play))
  play.picked = 0
  play.hopStep = 0
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
  return 'next'
}

export function frogForDisk(play: FrogPlay): FrogPlay {
  const copy = JSON.parse(JSON.stringify(play)) as FrogPlay
  if (copy.settled) {
    copy.moving = false
    copy.motion = 'idle'
    copy.outcome = ''
    copy.locked = true
    copy.picked = 0
    copy.hopStep = 0
    copy.pad = frogStart(currentFrogProblem(copy))
    return copy
  }
  if (copy.outcome === 'correct' || copy.motion === 'cheer' || copy.motion === 'hop') {
    if (copy.outcome === 'correct') {
      arriveFrogNext(copy)
      return copy
    }
  }
  if (copy.outcome === 'wrong' || copy.motion === 'splash' || copy.motion === 'return') {
    restoreFrog(copy)
    return copy
  }
  copy.moving = false
  copy.motion = 'idle'
  copy.outcome = ''
  copy.locked = false
  copy.hopStep = 0
  copy.pad = frogStart(currentFrogProblem(copy))
  if (copy.picked === copy.pad || copy.picked < PAD_MIN || copy.picked > PAD_MAX) copy.picked = 0
  return copy
}

export function hasFrogProgress(play: FrogPlay | null | undefined): boolean {
  if (!play || play.settled) return false
  return (
    play.index > 0 ||
    play.picked > 0 ||
    play.hintThisRound > 0 ||
    play.moving ||
    play.motion !== 'idle' ||
    play.wrongOnce.some(Boolean)
  )
}
