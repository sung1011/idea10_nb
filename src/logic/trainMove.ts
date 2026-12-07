import { ROUND_SIZE } from './makeProblem'
import { isTrainProblem, type TrainCar, type TrainProblem } from './trainProblem'

export type TrainMotion = 'idle' | 'depart' | 'short' | 'over'

export const TRAIN_DEPART_MS = 1000
export const TRAIN_HOLD_MS = 850

export type TrainPlay = {
  problems: TrainProblem[]
  index: number
  /** 已挂上车头的车厢 id（最多 2 节） */
  picked: string[]
  motion: TrainMotion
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

export type TrainConfirmResult = 'empty' | 'locked' | 'correct' | 'wrong'

export function currentTrainProblem(play: TrainPlay): TrainProblem {
  const problem = play.problems[play.index]
  if (!problem) throw new Error('没有当前小火车题目')
  return problem
}

export function coupledCars(play: TrainPlay): TrainCar[] {
  const problem = currentTrainProblem(play)
  const out: TrainCar[] = []
  for (const id of play.picked) {
    const found = problem.cars.find((car) => car.id === id)
    if (found) out.push(found)
  }
  return out
}

export function coupledSum(play: TrainPlay): number {
  return coupledCars(play).reduce((acc, car) => acc + car.value, 0)
}

export function createTrainPlay(problems: TrainProblem[]): TrainPlay {
  if (problems.length !== ROUND_SIZE) throw new Error('小火车必须 10 题')
  if (!problems.every(isTrainProblem)) throw new Error('小火车题目不合法')
  return {
    problems: problems.map((p) => ({
      target: p.target,
      cars: p.cars.map((c) => ({ ...c })),
    })),
    index: 0,
    picked: [],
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

export function tapTrainCar(play: TrainPlay, carId: string): boolean {
  if (play.moving || play.settled || play.locked) return false
  const problem = currentTrainProblem(play)
  if (!problem.cars.some((car) => car.id === carId)) return false
  const existing = play.picked.indexOf(carId)
  if (existing >= 0) {
    play.picked.splice(existing, 1)
    return true
  }
  if (play.picked.length < 2) {
    play.picked.push(carId)
    return true
  }
  play.picked[1] = carId
  return true
}

export function tapTrainUndo(play: TrainPlay): boolean {
  if (play.moving || play.settled || play.locked) return false
  if (play.picked.length === 0) return false
  play.picked.pop()
  return true
}

export function tapTrainHelp(play: TrainPlay): boolean {
  if (play.settled) return false
  if (!play.hintOnce[play.index]) {
    play.hintOnce[play.index] = true
    play.hintThisRound += 1
  }
  return true
}

export function confirmTrain(play: TrainPlay): TrainConfirmResult {
  if (play.moving || play.settled || play.locked) return 'locked'
  if (play.picked.length < 2) return 'empty'
  const problem = currentTrainProblem(play)
  const cars = coupledCars(play)
  if (cars.length < 2) return 'empty'
  const sum = cars[0]!.value + cars[1]!.value
  play.locked = true
  play.moving = true
  if (sum === problem.target) {
    if (!play.wrongOnce[play.index]) play.firstTryThisRound += 1
    play.outcome = 'correct'
    play.motion = 'depart'
    return 'correct'
  }
  play.wrongOnce[play.index] = true
  play.outcome = 'wrong'
  play.motion = sum < problem.target ? 'short' : 'over'
  return 'wrong'
}

export function restoreTrain(play: TrainPlay): void {
  play.picked = []
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
}

export function arriveTrainNext(play: TrainPlay): 'next' | 'done' {
  if (play.index >= play.problems.length - 1) {
    play.moving = false
    play.motion = 'idle'
    play.outcome = ''
    play.settled = true
    play.locked = true
    play.picked = []
    return 'done'
  }
  play.index += 1
  play.picked = []
  play.motion = 'idle'
  play.outcome = ''
  play.moving = false
  play.locked = false
  return 'next'
}

export function trainForDisk(play: TrainPlay): TrainPlay {
  const copy = JSON.parse(JSON.stringify(play)) as TrainPlay
  if (copy.settled) {
    copy.moving = false
    copy.motion = 'idle'
    copy.outcome = ''
    copy.locked = true
    copy.picked = []
    return copy
  }
  if (copy.outcome === 'correct' || copy.motion === 'depart') {
    arriveTrainNext(copy)
    return copy
  }
  if (copy.outcome === 'wrong' || copy.motion === 'short' || copy.motion === 'over') {
    restoreTrain(copy)
    return copy
  }
  copy.moving = false
  copy.motion = 'idle'
  copy.outcome = ''
  copy.locked = false
  const validIds = new Set(currentTrainProblem(copy).cars.map((c) => c.id))
  const seen = new Set<string>()
  copy.picked = copy.picked.filter((id) => {
    if (!validIds.has(id) || seen.has(id)) return false
    seen.add(id)
    return true
  }).slice(0, 2)
  return copy
}

export function hasTrainProgress(play: TrainPlay | null | undefined): boolean {
  if (!play || play.settled) return false
  return (
    play.index > 0 ||
    play.picked.length > 0 ||
    play.hintThisRound > 0 ||
    play.moving ||
    play.motion !== 'idle' ||
    play.wrongOnce.some(Boolean)
  )
}
