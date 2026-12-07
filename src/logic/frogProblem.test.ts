import { describe, expect, it } from 'vitest'
import { makeNoZeroRound, mulberry32, problemKey, ROUND_SIZE, type Problem } from './makeProblem'
import { frogFacesRight, isFrogProblem, makeFrogRound, padSlot } from './frogProblem'

describe('荷叶位置', () => {
  it('1 到 10 从左往右沿折线交错排开，不再在 5 和 6 之间 180 度翻折', () => {
    expect(padSlot(1)).toEqual({ col: 0, row: 0 })
    expect(padSlot(2)).toEqual({ col: 1, row: 1 })
    expect(padSlot(5)).toEqual({ col: 4, row: 0 })
    expect(padSlot(6)).toEqual({ col: 5, row: 1 })
    expect(padSlot(10)).toEqual({ col: 9, row: 1 })
    for (let pad = 1; pad < 10; pad += 1) {
      const left = padSlot(pad)
      const right = padSlot(pad + 1)
      expect(right.col - left.col).toBe(1)
      expect(Math.abs(right.row - left.row)).toBe(1)
    }
  })

  it('不含 0 的 10 以内题都能当青蛙题', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = makeNoZeroRound('mix', ROUND_SIZE, mulberry32(seed))
      expect(round.every(isFrogProblem)).toBe(true)
      expect(round.some((item) => item.op === '+')).toBe(true)
      expect(round.some((item) => item.op === '-')).toBe(true)
    }
    expect(isFrogProblem({ a: 0, b: 3, op: '+', answer: 3 })).toBe(false)
    expect(isFrogProblem({ a: 5, b: 5, op: '-', answer: 0 })).toBe(false)
    expect(isFrogProblem({ a: 4, b: 0, op: '+', answer: 4 })).toBe(false)
  })

  it('前进一律朝右，后退一律朝左', () => {
    expect(frogFacesRight(2, 4)).toBe(true)
    expect(frogFacesRight(5, 6)).toBe(true)
    expect(frogFacesRight(8, 10)).toBe(true)
    expect(frogFacesRight(8, 5)).toBe(false)
    expect(frogFacesRight(6, 5)).toBe(false)
  })
})

function chained(round: Problem[]): boolean {
  return round.every((item, index) => index === 0 || item.a === round[index - 1]!.answer)
}

function uniqueKeys(round: Problem[]): boolean {
  return new Set(round.map(problemKey)).size === round.length
}

describe('青蛙连续出题', () => {
  it('混合模式 10 题全程接上，不含 0，加减都有，避开原路折返', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = makeFrogRound('mix', mulberry32(seed))
      expect(round).toHaveLength(ROUND_SIZE)
      expect(round.every(isFrogProblem)).toBe(true)
      expect(chained(round)).toBe(true)
      expect(uniqueKeys(round)).toBe(true)
      expect(round.some((item) => item.op === '+')).toBe(true)
      expect(round.some((item) => item.op === '-')).toBe(true)
      for (let index = 1; index < round.length; index += 1) {
        const prev = round[index - 1]!
        const next = round[index]!
        const reverse = next.op !== prev.op && next.b === prev.b && next.answer === prev.a
        expect(reverse).toBe(false)
      }
    }
  })

  it('只加碰到 10 换起点，其余连续，能生成 10 题', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = makeFrogRound('add', mulberry32(seed))
      expect(round).toHaveLength(ROUND_SIZE)
      expect(round.every((item) => item.op === '+' && isFrogProblem(item))).toBe(true)
      expect(uniqueKeys(round)).toBe(true)
      let restarted = false
      const used = new Set<string>()
      for (let index = 0; index < round.length; index += 1) {
        const prev = index === 0 ? null : round[index - 1]!
        const next = round[index]!
        if (prev) {
          if (prev.answer === 10) {
            expect(next.a).not.toBe(10)
            restarted = true
          } else {
            let open = false
            for (let step = 1; step <= 10 - prev.answer; step += 1) {
              if (!used.has(`${prev.answer}+${step}`)) open = true
            }
            if (open) expect(next.a).toBe(prev.answer)
          }
        }
        used.add(problemKey(next))
      }
      expect(restarted).toBe(true)
    }
  })

  it('只减碰到 1 换起点，其余连续，能生成 10 题', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const round = makeFrogRound('sub', mulberry32(seed))
      expect(round).toHaveLength(ROUND_SIZE)
      expect(round.every((item) => item.op === '-' && isFrogProblem(item))).toBe(true)
      expect(uniqueKeys(round)).toBe(true)
      let restarted = false
      const used = new Set<string>()
      for (let index = 0; index < round.length; index += 1) {
        const prev = index === 0 ? null : round[index - 1]!
        const next = round[index]!
        if (prev) {
          if (prev.answer === 1) {
            expect(next.a).not.toBe(1)
            restarted = true
          } else {
            let open = false
            for (let step = 1; step <= prev.answer - 1; step += 1) {
              if (!used.has(`${prev.answer}-${step}`)) open = true
            }
            if (open) expect(next.a).toBe(prev.answer)
          }
        }
        used.add(problemKey(next))
      }
      expect(restarted).toBe(true)
    }
  })
})
