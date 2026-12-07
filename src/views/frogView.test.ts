import { createApp, nextTick, reactive } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { createFrogPlay, selectFrogPad } from '../logic/frogMove'
import frogView from './frogView.vue'

const round = [
  { a: 3, b: 2, op: '+' as const, answer: 5 },
  { a: 8, b: 3, op: '-' as const, answer: 5 },
  { a: 1, b: 1, op: '+' as const, answer: 2 },
  { a: 4, b: 1, op: '+' as const, answer: 5 },
  { a: 6, b: 2, op: '-' as const, answer: 4 },
  { a: 2, b: 3, op: '+' as const, answer: 5 },
  { a: 9, b: 1, op: '-' as const, answer: 8 },
  { a: 5, b: 4, op: '+' as const, answer: 9 },
  { a: 7, b: 2, op: '-' as const, answer: 5 },
  { a: 2, b: 2, op: '+' as const, answer: 4 },
]

function mountFrog(play = createFrogPlay(round)) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const state = reactive(play)
  const vueApp = createApp(frogView, {
    play: state,
    onPick: (pad: number) => selectFrogPad(state, pad),
    onJump: () => {},
  })
  vueApp.mount(el)
  return { el, vueApp, play: state }
}

describe('青蛙荷叶', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('十片荷叶都在，数字清楚，跳之前青蛙停在起点', () => {
    const { el } = mountFrog()
    const pads = [...el.querySelectorAll<HTMLButtonElement>('[data-pad]')]
    expect(pads).toHaveLength(10)
    expect(pads.map((pad) => pad.textContent?.trim())).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'])
    const cells = pads.map((pad) => pad.getAttribute('style'))
    expect(new Set(cells).size).toBe(10)
    const leftPositions = pads.map((pad) => parseFloat(pad.style.left))
    for (let i = 1; i < leftPositions.length; i += 1) {
      expect(leftPositions[i]!).toBeGreaterThan(leftPositions[i - 1]!)
    }
    expect(el.querySelector('[data-pond-trail] polyline')).toBeTruthy()
    expect(el.querySelector('[data-frog]')?.getAttribute('data-at')).toBe('3')
    const card = el.querySelector('[data-frog-card]')
    expect(card?.getAttribute('data-op')).toBe('+')
    expect(card?.textContent).toContain('+2')
    expect(card?.textContent).not.toContain('5')
    expect(card?.textContent).not.toContain('→')
    expect(card?.textContent).not.toContain('←')
    expect(card?.querySelector('.pips')).toBeNull()
    expect(card?.querySelector('i')).toBeNull()
    expect((el.querySelector('[data-frog-jump]') as HTMLButtonElement).disabled).toBe(true)
    expect(el.querySelector('[data-path]')).toBeFalsy()
  })

  it('点荷叶只标中目标，青蛙不提前跳，也不标出路径', async () => {
    const { el, play } = mountFrog()
    const target = el.querySelector('[data-pad="6"]') as HTMLButtonElement
    target.click()
    await nextTick()
    expect(play.picked).toBe(6)
    expect(play.pad).toBe(3)
    expect(el.querySelector('[data-frog]')?.getAttribute('data-at')).toBe('3')
    expect(el.querySelector('[data-frog]')?.getAttribute('data-pose')).toBe('ready')
    expect(el.querySelector('[data-pad="6"]')?.getAttribute('data-picked')).toBe('true')
    expect(el.querySelector('[data-pad="4"]')?.getAttribute('data-picked')).toBe('false')
    expect(el.querySelector('[data-pad="5"]')?.getAttribute('data-picked')).toBe('false')
    expect(el.querySelector('[data-path]')).toBeFalsy()
    expect((el.querySelector('[data-frog-jump]') as HTMLButtonElement).disabled).toBe(false)
    ;(el.querySelector('[data-pad="3"]') as HTMLButtonElement).click()
    await nextTick()
    expect(play.picked).toBe(6)
    expect(play.pad).toBe(3)
  })

  it('答错时落点荷叶溅水，青蛙还在选错的叶子上', () => {
    const play = createFrogPlay(round)
    play.picked = 6
    play.pad = 6
    play.motion = 'splash'
    play.outcome = 'wrong'
    play.moving = true
    play.locked = true
    const { el } = mountFrog(play)
    expect(el.querySelector('[data-frog]')?.getAttribute('data-motion')).toBe('splash')
    expect(el.querySelector('[data-pad="6"]')?.getAttribute('data-splash')).toBe('true')
    expect(el.querySelector('[data-splash]')).toBeTruthy()
    expect(el.querySelector('[data-frog]')?.getAttribute('data-at')).toBe('6')
  })
})
