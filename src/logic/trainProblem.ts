import { ROUND_SIZE, shuffle } from './makeProblem'

export type TrainCarTint = 'coral' | 'teal' | 'gold' | 'berry' | 'mint'

export type TrainCar = {
  id: string
  value: number
  tint: TrainCarTint
}

export type TrainProblem = {
  target: number
  cars: TrainCar[]
}

export const TRAIN_CAR_COUNT = 5
export const TRAIN_TARGET_MIN = 5
export const TRAIN_TARGET_MAX = 10

const TINTS: readonly TrainCarTint[] = ['coral', 'teal', 'gold', 'berry', 'mint']

export function isValidTrainCar(car: unknown): car is TrainCar {
  if (!car || typeof car !== 'object') return false
  const rec = car as Record<string, unknown>
  return (
    typeof rec.id === 'string' &&
    rec.id.length > 0 &&
    typeof rec.value === 'number' &&
    Number.isInteger(rec.value) &&
    rec.value >= 1 &&
    rec.value <= 9 &&
    typeof rec.tint === 'string' &&
    (TINTS as readonly string[]).includes(rec.tint)
  )
}

export function hasValidPair(cars: readonly TrainCar[], target: number): boolean {
  for (let i = 0; i < cars.length; i += 1) {
    for (let j = i + 1; j < cars.length; j += 1) {
      if (cars[i]!.value + cars[j]!.value === target) return true
    }
  }
  return false
}

export function isTrainProblem(problem: unknown): problem is TrainProblem {
  if (!problem || typeof problem !== 'object') return false
  const rec = problem as Record<string, unknown>
  if (
    typeof rec.target !== 'number' ||
    !Number.isInteger(rec.target) ||
    rec.target < TRAIN_TARGET_MIN ||
    rec.target > TRAIN_TARGET_MAX
  ) {
    return false
  }
  if (!Array.isArray(rec.cars) || rec.cars.length !== TRAIN_CAR_COUNT) return false
  const seenIds = new Set<string>()
  for (const item of rec.cars) {
    if (!isValidTrainCar(item) || seenIds.has(item.id)) return false
    seenIds.add(item.id)
  }
  return hasValidPair(rec.cars, rec.target)
}

function buildProblemForTarget(target: number, rng: () => number): TrainProblem {
  const pairs: [number, number][] = []
  for (let a = 1; a <= Math.floor(target / 2); a += 1) {
    const b = target - a
    if (b >= 1 && b <= 9) pairs.push([a, b])
  }
  const [first, second] = shuffle(pairs, rng)[0]!
  const values: number[] = [first, second]

  const candidates = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)
  for (const val of candidates) {
    if (values.length >= TRAIN_CAR_COUNT) break
    const countSame = values.filter((v) => v === val).length
    if (countSame >= 1 && val * 2 !== target) continue
    if (countSame >= 2) continue
    values.push(val)
  }
  while (values.length < TRAIN_CAR_COUNT) {
    values.push(1 + (values.length % 9))
  }

  const shuffledValues = shuffle(values, rng)
  const tints = shuffle([...TINTS], rng)
  const cars: TrainCar[] = shuffledValues.map((value, idx) => ({
    id: `c${idx}`,
    value,
    tint: tints[idx % tints.length]!,
  }))
  return { target, cars }
}

function problemSignature(problem: TrainProblem): string {
  const sorted = problem.cars.map((c) => c.value).slice().sort((a, b) => a - b)
  return `${problem.target}:${sorted.join(',')}`
}

/** 生成一局 10 题小火车：一半聚焦「凑 10」，一半覆盖 6–9 分合，每题 5 节备选车厢必含至少一组解。 */
export function makeTrainRound(rng: () => number = Math.random, count = ROUND_SIZE): TrainProblem[] {
  const tenCount = Math.ceil(count / 2)
  const otherPool = [6, 7, 8, 9, 7, 8, 9, 6, 5]
  const rawTargets: number[] = []
  for (let i = 0; i < tenCount; i += 1) rawTargets.push(10)
  const pickedOthers = shuffle(otherPool, rng)
  for (let i = 0; rawTargets.length < count; i += 1) {
    rawTargets.push(pickedOthers[i % pickedOthers.length]!)
  }
  const targets = shuffle(rawTargets, rng)

  const out: TrainProblem[] = []
  let prevSig = ''
  for (const target of targets) {
    let chosen = buildProblemForTarget(target, rng)
    for (let tries = 0; tries < 12; tries += 1) {
      if (problemSignature(chosen) !== prevSig) break
      chosen = buildProblemForTarget(target, rng)
    }
    prevSig = problemSignature(chosen)
    out.push(chosen)
  }
  return out
}
