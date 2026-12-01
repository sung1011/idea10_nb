import { describe, expect, it } from 'vitest'
import { makeNoZeroRound, mulberry32, ROUND_SIZE } from './makeProblem'
import { frogFacesRight, isFrogProblem, padSlot } from './frogProblem'

describe('荷叶位置', () => {
  it('1 到 5 在上排，6 到 10 在下排折返，相邻荷叶贴着', () => {
    expect(padSlot(1)).toEqual({ col: 0, row: 0 })
    expect(padSlot(5)).toEqual({ col: 4, row: 0 })
    expect(padSlot(6)).toEqual({ col: 4, row: 1 })
    expect(padSlot(10)).toEqual({ col: 0, row: 1 })
    for (let pad = 1; pad < 10; pad += 1) {
      const left = padSlot(pad)
      const right = padSlot(pad + 1)
      const distance = Math.abs(left.col - right.col) + Math.abs(left.row - right.row)
      expect(distance).toBe(1)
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

  it('朝向跟着目标荷叶的左右', () => {
    expect(frogFacesRight(2, 4)).toBe(true)
    expect(frogFacesRight(8, 10)).toBe(false)
    expect(frogFacesRight(5, 6)).toBe(true)
  })
})
