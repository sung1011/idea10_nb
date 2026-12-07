import { ROUND_SIZE } from './makeProblem'
import { isCrocProblem, type CrocProblem, type CrocSign } from './crocProblem'

export type CrocMotion = 'idle' | 'chomp' | 'shake'

export const CROC_CHOMP_MS = 1000
export const CROC_SHAKE_MS = 880

export type CrocPlay = {
  problems: CrocProblem[]
  index: number
  picked: '' | CrocSign
  showHint: boolean
  motion: CrocMotion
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

export type CrocChooseResult = 'locked' | 'correct' | 'wrong'

export function isCrocSign(value: unknown): value is CrocSign {
  return value === '>' || value === '=' || value === '<'
}

export function currentCrocProblem(play: CrocPlay): CrocProblem {
  const problem = play.problems[play.index]
  if (!problem) throw new Error('没有当前小鳄鱼题目')
  return problem
}

export function createCrocPlay(problems: CrocProblem[]): CrocPlay {
  if (problems.length !== ROUND_SIZE) throw new Error('小鳄鱼必须 10 题')
  if (!problems.every(isCrocProblem)) throw new Error('小鳄鱼题目不合法')
  return {
    problems: problems.map((p) => ({
      left: { ...p.left },
      right: { ...p.right },
      answer: p.answer,
    })),
    index: 0,
    picked: '',
    showHint: false,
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

export function toggleCrocHint(play: CrocPlay): boolean {
  if (play.settled || play.moving || play.locked) return false
  play.showHint = !play.showHint
  if (play.showHint && !play.hintOnce[play.index]) {
    play.hintOnce[play.index] = true
    play.hintThisRound += 1
  }
  return true
}

export function chooseCrocSign(play: CrocPlay, sign: CrocSign): CrocChooseResult {
  if (play.moving || play.settled || play.locked) return 'locked'
  const problem = currentCrocProblem(play)
  play.picked = sign
  play.locked = true
  play.moving = true
  if (sign === problem.answer) {
    if (!play.wrongOnce[play.index]) play.firstTryThisRound += 1
    play.outcome = 'correct'
    play.motion = 'chomp'
    return 'correct'
  }
  play.wrongOnce[play.index] = true
  play.outcome = 'wrong'
  play.motion = 'shake'
  return 'wrong'
}

export function restoreCroc(play: CrocPlay): void {
  play.picked = ''
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
}

export function arriveCrocNext(play: CrocPlay): 'next' | 'done' {
  if (play.index >= play.problems.length - 1) {
    play.moving = false
    play.motion = 'idle'
    play.outcome = ''
    play.settled = true
    play.locked = true
    play.picked = ''
    play.showHint = false
    return 'done'
  }
  play.index += 1
  play.picked = ''
  play.showHint = false
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
  return 'next'
}

export function crocForDisk(play: CrocPlay): CrocPlay {
  const copy = JSON.parse(JSON.stringify(play)) as CrocPlay
  if (copy.settled) {
    copy.moving = false
    copy.motion = 'idle'
    copy.outcome = ''
    copy.locked = true
    copy.picked = ''
    copy.showHint = false
    return copy
  }
  if (copy.outcome === 'correct' || copy.motion === 'chomp') {
    arriveCrocNext(copy)
    return copy
  }
  if (copy.outcome === 'wrong' || copy.motion === 'shake') {
    restoreCroc(copy)
    return copy
  }
  copy.moving = false
  copy.motion = 'idle'
  copy.outcome = ''
  copy.locked = false
  copy.picked = ''
  return copy
}

export function hasCrocProgress(play: CrocPlay | null | undefined): boolean {
  if (!play || play.settled) return false
  return (
    play.index > 0 ||
    play.showHint ||
    play.hintThisRound > 0 ||
    play.moving ||
    play.motion !== 'idle' ||
    play.wrongOnce.some(Boolean)
  )
}
