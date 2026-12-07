import {
  arriveNext,
  type BusMotion,
  type BusPlay,
  type BusStackMove,
} from '../logic/busMove'
import {
  isValidTrip,
  SEAT_COUNT,
  STATION_COUNT,
  type Animal,
  type AnimalKind,
  type AnimalTint,
  type BusTrip,
  type StationPlan,
  type StopKind,
} from '../logic/busRoute'
import { bowlForDisk, type BowlPlay } from '../logic/bowlMove'
import { crocForDisk, isCrocSign, type CrocMotion, type CrocPlay } from '../logic/crocMove'
import { isCrocProblem, type CrocProblem } from '../logic/crocProblem'
import { frogForDisk, type FrogPlay } from '../logic/frogMove'
import { isFrogProblem } from '../logic/frogProblem'
import { RANGE_LIMIT, RANGE_MAX, ROUND_SIZE, type Mode, type Op, type Problem } from '../logic/makeProblem'
import { isLegacyStickerEmoji, isStickerId, type StickerId } from '../logic/stickerPool'
import { seesawForDisk, type SeesawPlay } from '../logic/seesawMove'
import { seesawRight } from '../logic/seesawProblem'
import { trainForDisk, type TrainMotion, type TrainPlay } from '../logic/trainMove'
import { isTrainProblem, type TrainProblem } from '../logic/trainProblem'

// seesawRight 必须仍是 a：v3 档 play.right 存可变个数，idle 原点是 a 不是 answer。

export type GameView =
  | 'practice'
  | 'complete'
  | 'bus'
  | 'busComplete'
  | 'seesaw'
  | 'seesawComplete'
  | 'bowl'
  | 'bowlComplete'
  | 'frog'
  | 'frogComplete'
  | 'train'
  | 'trainComplete'
  | 'croc'
  | 'crocComplete'

export type PracticeSnapshot = {
  mode: Mode
  problems: Problem[]
  index: number
  input: string
  showHint: boolean
  settled: boolean
  wrongOnce: boolean[]
  hintOnce: boolean[]
  firstTryThisRound: number
  hintThisRound: number
  feedback: '' | 'wrong'
  stickerEmoji: string
  stickerId?: StickerId
}

export type PlaySnapshot = {
  view: GameView
  practice: PracticeSnapshot
  bus: BusPlay | null
  seesaw: SeesawPlay | null
  bowl: BowlPlay | null
  frog: FrogPlay | null
  train?: TrainPlay | null
  croc?: CrocPlay | null
  busSticker?: StickerId
  seesawSticker?: StickerId
  bowlSticker?: StickerId
  frogSticker?: StickerId
  trainSticker?: StickerId
  crocSticker?: StickerId
}

const ANIMAL_KINDS: AnimalKind[] = ['cat', 'rabbit', 'bear', 'bird', 'frog']
const ANIMAL_TINTS: AnimalTint[] = ['teal', 'coral', 'gold', 'cream']
const STICKERS = ['🌟', '🌸', '🌈', '🍀', '🎈', '🐠', '⭐', '🍉'] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object'
}

function isMode(value: unknown): value is Mode {
  return value === 'add' || value === 'sub' || value === 'mix'
}

function isOp(value: unknown): value is Op {
  return value === '+' || value === '-'
}

function isKind(value: unknown): value is AnimalKind {
  return ANIMAL_KINDS.includes(value as AnimalKind)
}

function isTint(value: unknown): value is AnimalTint {
  return ANIMAL_TINTS.includes(value as AnimalTint)
}

function isStopKind(value: unknown): value is StopKind {
  return value === 'board' || value === 'alight'
}

function isGameView(value: unknown): value is GameView {
  return (
    value === 'practice' ||
    value === 'complete' ||
    value === 'bus' ||
    value === 'busComplete' ||
    value === 'seesaw' ||
    value === 'seesawComplete' ||
    value === 'bowl' ||
    value === 'bowlComplete' ||
    value === 'frog' ||
    value === 'frogComplete' ||
    value === 'train' ||
    value === 'trainComplete' ||
    value === 'croc' ||
    value === 'crocComplete'
  )
}

function intIn(value: unknown, min: number, max: number): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) return null
  return value
}

function bools(value: unknown, len: number): boolean[] | null {
  if (!Array.isArray(value) || value.length !== len) return null
  if (!value.every((item) => item === true || item === false)) return null
  return value.slice()
}

function parseAnimal(raw: unknown): Animal | null {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string' || raw.id.length === 0 || raw.id.length > 40) return null
  if (!isKind(raw.kind) || !isTint(raw.tint)) return null
  return { id: raw.id, kind: raw.kind, tint: raw.tint }
}

function parseAnimals(raw: unknown): Animal[] | null {
  if (!Array.isArray(raw)) return null
  const out: Animal[] = []
  for (const item of raw) {
    const animal = parseAnimal(item)
    if (!animal) return null
    out.push(animal)
  }
  return out
}

function parseSeats(raw: unknown): (Animal | null)[] | null {
  if (!Array.isArray(raw) || raw.length !== SEAT_COUNT) return null
  const out: (Animal | null)[] = []
  for (const item of raw) {
    if (item == null) {
      out.push(null)
      continue
    }
    const animal = parseAnimal(item)
    if (!animal) return null
    out.push(animal)
  }
  return out
}

function parseProblem(raw: unknown, mode: Mode, max = RANGE_MAX): Problem | null {
  if (!isRecord(raw)) return null
  const a = intIn(raw.a, 0, max)
  const b = intIn(raw.b, 0, max)
  if (a == null || b == null || !isOp(raw.op) || typeof raw.answer !== 'number' || !Number.isInteger(raw.answer)) {
    return null
  }
  const answer = raw.op === '+' ? a + b : a - b
  if (raw.answer !== answer || answer < 0 || answer > max) return null
  if (raw.op === '-' && a < b) return null
  if (mode === 'add' && raw.op !== '+') return null
  if (mode === 'sub' && raw.op !== '-') return null
  return { a, b, op: raw.op, answer }
}

function parsePractice(raw: unknown, mode: Mode): PracticeSnapshot | null {
  if (!isRecord(raw)) return null
  if (raw.mode !== mode || !isMode(raw.mode)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: Problem[] = []
  const keys = new Set<string>()
  for (const item of raw.problems) {
    const problem = parseProblem(item, mode, RANGE_LIMIT)
    if (!problem) return null
    const key = `${problem.a}${problem.op}${problem.b}`
    if (keys.has(key)) return null
    keys.add(key)
    problems.push(problem)
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  if (typeof raw.input !== 'string' || raw.input.length > 3 || !/^\d*$/.test(raw.input)) return null
  if (raw.showHint !== true && raw.showHint !== false) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  if (raw.feedback !== '' && raw.feedback !== 'wrong') return null
  const stickerEmoji = isLegacyStickerEmoji(raw.stickerEmoji) ? raw.stickerEmoji : STICKERS[0]
  const stickerId = isStickerId(raw.stickerId) ? raw.stickerId : undefined
  return {
    mode,
    problems,
    index,
    input: raw.input,
    showHint: raw.showHint,
    settled,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
    feedback: raw.feedback,
    stickerEmoji,
    ...(stickerId ? { stickerId } : {}),
  }
}

function parseStation(raw: unknown): StationPlan | null {
  if (!isRecord(raw)) return null
  if (typeof raw.name !== 'string' || raw.name.length > 20) return null
  if (!isStopKind(raw.kind)) return null
  const target = intIn(raw.target, 1, SEAT_COUNT)
  const waiting = parseAnimals(raw.waiting)
  if (target == null || !waiting) return null
  return { name: raw.name, kind: raw.kind, target, waiting }
}

function parseTrip(raw: unknown): BusTrip | null {
  if (!isRecord(raw)) return null
  const startCount = intIn(raw.startCount, 1, 9)
  const initialOnboard = parseAnimals(raw.initialOnboard)
  if (startCount == null || !initialOnboard || initialOnboard.length !== startCount) return null
  if (!Array.isArray(raw.stations) || raw.stations.length !== STATION_COUNT) return null
  const stations: StationPlan[] = []
  for (const item of raw.stations) {
    const station = parseStation(item)
    if (!station) return null
    stations.push(station)
  }
  const trip = { startCount, initialOnboard, stations }
  return isValidTrip(trip) ? trip : null
}

function parseStack(raw: unknown): BusStackMove[] | null {
  if (!Array.isArray(raw) || raw.length > SEAT_COUNT) return null
  const out: BusStackMove[] = []
  for (const item of raw) {
    if (!isRecord(item)) return null
    const animal = parseAnimal(item.animal)
    const seatIndex = intIn(item.seatIndex, 0, SEAT_COUNT - 1)
    if (!animal || seatIndex == null) return null
    if (item.type === 'board' || item.type === 'alight') {
      out.push({ type: item.type, animal, seatIndex })
    } else {
      return null
    }
  }
  return out
}

function parseMotion(value: unknown): BusMotion {
  if (value === 'leave' || value === 'enter' || value === 'flash' || value === 'idle') return value
  return 'idle'
}

function parseBus(raw: unknown): BusPlay | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  const trip = parseTrip(raw.trip)
  const stationIndex = intIn(raw.stationIndex, 0, STATION_COUNT - 1)
  const seats = parseSeats(raw.seats)
  const waiting = parseAnimals(raw.waiting)
  const offArea = parseAnimals(raw.offArea)
  const stack = parseStack(raw.stack)
  const snapshotSeats = parseSeats(raw.snapshotSeats)
  const snapshotWaiting = parseAnimals(raw.snapshotWaiting)
  const hintOnce = bools(raw.hintOnce, STATION_COUNT)
  if (
    !trip ||
    stationIndex == null ||
    !seats ||
    !waiting ||
    !offArea ||
    !stack ||
    !snapshotSeats ||
    !snapshotWaiting ||
    !hintOnce
  ) {
    return null
  }
  const hintThisTrip = intIn(raw.hintThisTrip, 0, STATION_COUNT)
  const adjustThisTrip = intIn(raw.adjustThisTrip, 0, 10_000)
  if (hintThisTrip == null || adjustThisTrip == null) return null
  if (raw.helperOpen !== true && raw.helperOpen !== false) return null
  if (raw.departLocked !== true && raw.departLocked !== false) return null
  if (raw.feedback !== '' && raw.feedback !== 'few' && raw.feedback !== 'many') return null
  if (raw.settled !== true && raw.settled !== false) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  const play: BusPlay = {
    trip,
    stationIndex,
    seats,
    waiting,
    offArea,
    stack,
    snapshotSeats,
    snapshotWaiting,
    helperOpen: raw.helperOpen,
    hintOnce,
    hintThisTrip,
    adjustThisTrip,
    departLocked: raw.departLocked,
    feedback: raw.feedback,
    moving: raw.moving === true,
    motion: parseMotion(raw.motion),
    settled: raw.settled,
    accounted: raw.accounted,
    shownBoardGesture: raw.shownBoardGesture === true,
    shownAlightGesture: raw.shownAlightGesture === true,
  }
  return busForDisk(play)
}

export function busForDisk(play: BusPlay): BusPlay {
  const copy = JSON.parse(JSON.stringify(play)) as BusPlay
  if (copy.settled) {
    copy.moving = false
    copy.motion = 'idle'
    return copy
  }
  if (copy.motion === 'enter') {
    copy.moving = false
    copy.motion = 'idle'
    return copy
  }
  if (copy.moving) {
    arriveNext(copy, false)
  }
  copy.moving = false
  copy.motion = 'idle'
  return copy
}

export function emptyPractice(mode: Mode, problems: Problem[], stickerEmoji: string = STICKERS[0]): PracticeSnapshot {
  return {
    mode,
    problems,
    index: 0,
    input: '',
    showHint: false,
    settled: false,
    wrongOnce: Array.from({ length: ROUND_SIZE }, () => false),
    hintOnce: Array.from({ length: ROUND_SIZE }, () => false),
    firstTryThisRound: 0,
    hintThisRound: 0,
    feedback: '',
    stickerEmoji,
  }
}

function parseFrogMotion(value: unknown): FrogPlay['motion'] {
  if (value === 'idle' || value === 'hop' || value === 'cheer' || value === 'splash' || value === 'return') {
    return value
  }
  return 'idle'
}

function parseFrog(raw: unknown): FrogPlay | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: Problem[] = []
  const keys = new Set<string>()
  for (const item of raw.problems) {
    const problem = parseProblem(item, 'mix')
    if (!problem || !isFrogProblem(problem)) return null
    const key = `${problem.a}${problem.op}${problem.b}`
    if (keys.has(key)) return null
    keys.add(key)
    problems.push(problem)
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  const picked = intIn(raw.picked, 0, 10)
  const pad = intIn(raw.pad, 1, 10)
  if (picked == null || pad == null) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  if (raw.locked !== true && raw.locked !== false) return null
  if (raw.outcome !== '' && raw.outcome !== 'correct' && raw.outcome !== 'wrong') return null
  const play: FrogPlay = {
    problems,
    index,
    picked,
    pad,
    hopStep: 0,
    motion: parseFrogMotion(raw.motion),
    outcome: raw.outcome,
    moving: raw.moving === true,
    settled,
    accounted: raw.accounted,
    locked: raw.locked,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
  }
  return frogForDisk(play)
}

function parseBowlMotion(value: unknown): BowlPlay['motion'] {
  if (value === 'idle' || value === 'cheer' || value === 'shake') return value
  return 'idle'
}

function parseBowl(raw: unknown, _mode: Mode): BowlPlay | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: Problem[] = []
  const keys = new Set<string>()
  for (const item of raw.problems) {
    const problem = parseProblem(item, 'mix')
    if (!problem) return null
    const key = `${problem.a}${problem.op}${problem.b}`
    if (keys.has(key)) return null
    keys.add(key)
    problems.push(problem)
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  if (typeof raw.input !== 'string' || raw.input.length > 2 || !/^\d*$/.test(raw.input)) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  if (raw.locked !== true && raw.locked !== false) return null
  if (raw.outcome !== '' && raw.outcome !== 'correct' && raw.outcome !== 'wrong') return null
  const play: BowlPlay = {
    problems,
    index,
    input: raw.input,
    motion: parseBowlMotion(raw.motion),
    intro: '',
    outcome: raw.outcome,
    moving: raw.moving === true,
    settled,
    accounted: raw.accounted,
    locked: raw.locked,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
  }
  return bowlForDisk(play)
}

function parseSeesawMotion(value: unknown): SeesawPlay['motion'] {
  if (
    value === 'idle' ||
    value === 'apply' ||
    value === 'hold' ||
    value === 'restore' ||
    value === 'level' ||
    value === 'cheer'
  ) {
    return value
  }
  return 'idle'
}

function parseSeesaw(raw: unknown, _mode: Mode): SeesawPlay | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: Problem[] = []
  const keys = new Set<string>()
  for (const item of raw.problems) {
    const problem = parseProblem(item, 'mix')
    if (!problem) return null
    const key = `${problem.a}${problem.op}${problem.b}`
    if (keys.has(key)) return null
    keys.add(key)
    problems.push(problem)
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  if (typeof raw.input !== 'string' || raw.input.length > 2 || !/^\d*$/.test(raw.input)) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  const right = intIn(raw.right, 0, 10)
  if (right == null) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  if (raw.locked !== true && raw.locked !== false) return null
  if (raw.outcome !== '' && raw.outcome !== 'correct' && raw.outcome !== 'wrong') return null
  const play: SeesawPlay = {
    problems,
    index,
    input: raw.input,
    right,
    motion: parseSeesawMotion(raw.motion),
    outcome: raw.outcome,
    moving: raw.moving === true,
    settled,
    accounted: raw.accounted,
    locked: raw.locked,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
  }
  const origin = seesawRight(problems[index]!)
  if (!settled && play.motion === 'idle' && play.outcome === '' && play.right !== origin) return null
  return seesawForDisk(play)
}

function parseTrainMotion(value: unknown): TrainMotion {
  if (value === 'idle' || value === 'depart' || value === 'short' || value === 'over') return value
  return 'idle'
}

function parseTrain(raw: unknown): TrainPlay | null {
  if (raw == null || !isRecord(raw)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: TrainProblem[] = []
  for (const item of raw.problems) {
    if (!isTrainProblem(item)) return null
    problems.push({
      target: item.target,
      cars: item.cars.map((c) => ({ ...c })),
    })
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  if (!Array.isArray(raw.picked) || raw.picked.some((id) => typeof id !== 'string')) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  if (raw.locked !== true && raw.locked !== false) return null
  if (raw.outcome !== '' && raw.outcome !== 'correct' && raw.outcome !== 'wrong') return null
  return trainForDisk({
    problems,
    index,
    picked: raw.picked as string[],
    motion: parseTrainMotion(raw.motion),
    outcome: raw.outcome,
    moving: raw.moving === true,
    settled,
    accounted: raw.accounted,
    locked: raw.locked,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
  })
}

function parseCrocMotion(value: unknown): CrocMotion {
  if (value === 'idle' || value === 'chomp' || value === 'shake') return value
  return 'idle'
}

function parseCroc(raw: unknown): CrocPlay | null {
  if (raw == null || !isRecord(raw)) return null
  if (!Array.isArray(raw.problems) || raw.problems.length !== ROUND_SIZE) return null
  const problems: CrocProblem[] = []
  for (const item of raw.problems) {
    if (!isCrocProblem(item)) return null
    problems.push({
      left: { ...item.left },
      right: { ...item.right },
      answer: item.answer,
    })
  }
  const settled = raw.settled === true
  const index = intIn(raw.index, 0, ROUND_SIZE - 1)
  if (index == null) return null
  const picked = raw.picked === '' || isCrocSign(raw.picked) ? raw.picked : null
  if (picked == null) return null
  const wrongOnce = bools(raw.wrongOnce, ROUND_SIZE)
  const hintOnce = bools(raw.hintOnce, ROUND_SIZE)
  if (!wrongOnce || !hintOnce) return null
  const firstTryThisRound = intIn(raw.firstTryThisRound, 0, ROUND_SIZE)
  const hintThisRound = intIn(raw.hintThisRound, 0, ROUND_SIZE)
  if (firstTryThisRound == null || hintThisRound == null) return null
  if (raw.accounted !== true && raw.accounted !== false) return null
  if (raw.locked !== true && raw.locked !== false) return null
  if (raw.outcome !== '' && raw.outcome !== 'correct' && raw.outcome !== 'wrong') return null
  return crocForDisk({
    problems,
    index,
    picked,
    showHint: raw.showHint === true,
    motion: parseCrocMotion(raw.motion),
    outcome: raw.outcome,
    moving: raw.moving === true,
    settled,
    accounted: raw.accounted,
    locked: raw.locked,
    wrongOnce,
    hintOnce,
    firstTryThisRound,
    hintThisRound,
  })
}

export function parsePlay(raw: unknown, mode: Mode): PlaySnapshot | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  if (!isGameView(raw.view)) return null
  const practice = parsePractice(raw.practice, mode)
  if (!practice) return null
  let bus: BusPlay | null = null
  if (raw.bus != null) {
    bus = parseBus(raw.bus)
    if (!bus) return null
  }
  let seesaw: SeesawPlay | null = null
  if (raw.seesaw != null) {
    seesaw = parseSeesaw(raw.seesaw, mode)
  }
  let bowl: BowlPlay | null = null
  if (raw.bowl != null) {
    bowl = parseBowl(raw.bowl, mode)
  }
  let frog: FrogPlay | null = null
  if (raw.frog != null) {
    frog = parseFrog(raw.frog)
  }
  let train: TrainPlay | null = null
  if (raw.train != null) {
    train = parseTrain(raw.train)
  }
  let croc: CrocPlay | null = null
  if (raw.croc != null) {
    croc = parseCroc(raw.croc)
  }
  let view = raw.view
  if ((view === 'seesaw' || view === 'seesawComplete') && !seesaw) {
    view = practice.settled ? 'complete' : 'practice'
  }
  if ((view === 'bowl' || view === 'bowlComplete') && !bowl) {
    view = practice.settled ? 'complete' : 'practice'
  }
  if ((view === 'frog' || view === 'frogComplete') && !frog) {
    view = practice.settled ? 'complete' : 'practice'
  }
  if ((view === 'train' || view === 'trainComplete') && !train) {
    view = practice.settled ? 'complete' : 'practice'
  }
  if ((view === 'croc' || view === 'crocComplete') && !croc) {
    view = practice.settled ? 'complete' : 'practice'
  }
  if ((view === 'bus' || view === 'busComplete') && !bus) return null
  if (view === 'complete' && !practice.settled) return null
  if (view === 'busComplete' && bus && !bus.settled) return null
  if (view === 'seesawComplete' && seesaw && !seesaw.settled) view = 'seesaw'
  if (view === 'seesaw' && seesaw?.settled) view = 'seesawComplete'
  if (view === 'bowlComplete' && bowl && !bowl.settled) view = 'bowl'
  if (view === 'bowl' && bowl?.settled) view = 'bowlComplete'
  if (view === 'frogComplete' && frog && !frog.settled) view = 'frog'
  if (view === 'frog' && frog?.settled) view = 'frogComplete'
  if (view === 'trainComplete' && train && !train.settled) view = 'train'
  if (view === 'train' && train?.settled) view = 'trainComplete'
  if (view === 'crocComplete' && croc && !croc.settled) view = 'croc'
  if (view === 'croc' && croc?.settled) view = 'crocComplete'
  const busSticker = isStickerId(raw.busSticker) ? raw.busSticker : undefined
  const seesawSticker = isStickerId(raw.seesawSticker) ? raw.seesawSticker : undefined
  const bowlSticker = isStickerId(raw.bowlSticker) ? raw.bowlSticker : undefined
  const frogSticker = isStickerId(raw.frogSticker) ? raw.frogSticker : undefined
  const trainSticker = isStickerId(raw.trainSticker) ? raw.trainSticker : undefined
  const crocSticker = isStickerId(raw.crocSticker) ? raw.crocSticker : undefined
  return {
    view,
    practice,
    bus,
    seesaw,
    bowl,
    frog,
    ...(train ? { train } : {}),
    ...(croc ? { croc } : {}),
    ...(busSticker ? { busSticker } : {}),
    ...(seesawSticker ? { seesawSticker } : {}),
    ...(bowlSticker ? { bowlSticker } : {}),
    ...(frogSticker ? { frogSticker } : {}),
    ...(trainSticker ? { trainSticker } : {}),
    ...(crocSticker ? { crocSticker } : {}),
  }
}

export function livePractice(state: {
  mode: Mode
  problems: Problem[]
  index: number
  input: string
  showHint: boolean
  settled: boolean
  wrongOnce: boolean[]
  hintOnce: boolean[]
  firstTryThisRound: number
  hintThisRound: number
  feedback: '' | 'wrong'
  stickerEmoji: string
  stickerId?: StickerId | ''
}): PracticeSnapshot {
  const stickerId = isStickerId(state.stickerId) ? state.stickerId : undefined
  return {
    mode: state.mode,
    problems: state.problems.map((item) => ({ ...item })),
    index: state.index,
    input: state.input,
    showHint: state.showHint,
    settled: state.settled,
    wrongOnce: state.wrongOnce.slice(),
    hintOnce: state.hintOnce.slice(),
    firstTryThisRound: state.firstTryThisRound,
    hintThisRound: state.hintThisRound,
    feedback: state.feedback,
    stickerEmoji: state.stickerEmoji,
    ...(stickerId ? { stickerId } : {}),
  }
}

export function gameViewFrom(
  view: string,
  openedView: string | null,
  settled: boolean,
): GameView {
  const source = view === 'settings' ? openedView ?? (settled ? 'complete' : 'practice') : view
  if (
    source === 'practice' ||
    source === 'complete' ||
    source === 'bus' ||
    source === 'busComplete' ||
    source === 'seesaw' ||
    source === 'seesawComplete' ||
    source === 'bowl' ||
    source === 'bowlComplete' ||
    source === 'frog' ||
    source === 'frogComplete' ||
    source === 'train' ||
    source === 'trainComplete' ||
    source === 'croc' ||
    source === 'crocComplete'
  ) {
    return source
  }
  return settled ? 'complete' : 'practice'
}
