import { createApp, nextTick, reactive } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import {
  arriveNext,
  createBusPlay,
  depart,
  tapOffArea,
  tapSeat,
  tapWaiting,
} from '../logic/busMove'
import type { Animal, BusTrip } from '../logic/busRoute'
import busView from './busView.vue'

function critter(id: string): Animal {
  return { id, kind: 'cat', tint: 'gold' }
}

function sampleTrip(): BusTrip {
  return {
    startCount: 2,
    initialOnboard: [critter('p1'), critter('p2')],
    stations: [
      { name: '1', kind: 'board', target: 4, waiting: [critter('w1'), critter('w2'), critter('w3')] },
      { name: '2', kind: 'alight', target: 1, waiting: [] },
      { name: '3', kind: 'board', target: 3, waiting: [critter('w4'), critter('w5')] },
      { name: '4', kind: 'alight', target: 2, waiting: [] },
      { name: '5', kind: 'board', target: 4, waiting: [critter('w6'), critter('w7')] },
      { name: '6', kind: 'alight', target: 1, waiting: [] },
      { name: '7', kind: 'board', target: 3, waiting: [critter('w8'), critter('w9')] },
      { name: '8', kind: 'alight', target: 2, waiting: [] },
      { name: '9', kind: 'board', target: 5, waiting: [critter('w10'), critter('w11'), critter('w12')] },
      { name: '10', kind: 'alight', target: 3, waiting: [] },
    ],
  }
}

function mountBus(play = createBusPlay(sampleTrip())) {
  const el = document.createElement('div')
  document.body.appendChild(el)
  const state = reactive(play)
  const app = createApp(busView, {
    play: state,
    reducedMotion: false,
    onWait: (id: string) => tapWaiting(state, id),
    onSeat: (index: number) => tapSeat(state, index),
    onOff: (id: string) => tapOffArea(state, id),
    onDepart: () => depart(state),
    onHelper: () => {},
  })
  app.mount(el)
  return { el, app, play: state }
}

describe('坐车两段式新手引导与出发按钮提示', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('上车站未操作时轻柔提示候车动物；点 1 只动物（未凑够目标）即点亮「出发！」按钮，不泄题；撤回后恢复动物提示', async () => {
    const { el, app } = mountBus()
    const departBtn = el.querySelector('[data-depart]') as HTMLButtonElement
    expect(departBtn.textContent).toContain('出发！')
    expect(departBtn.getAttribute('data-ready')).toBe('false')
    expect(el.querySelector('.bus')?.getAttribute('data-invite')).toBe('true')
    expect(el.querySelector('[data-waiting]')?.classList.contains('invite')).toBe(true)

    // 目标是 4（还需上 2 只），只上 1 只时（车上 3 只）也立即点亮按钮，绝不靠凑对才亮泄题
    ;(el.querySelector('[data-waiting="w1"]') as HTMLButtonElement).click()
    await nextTick()
    expect(departBtn.getAttribute('data-ready')).toBe('true')
    expect(departBtn.classList.contains('ready')).toBe(true)
    expect(el.querySelector('.bus')?.getAttribute('data-invite')).toBe('false')

    // 点错出发后锁住按钮，取消高亮提示
    departBtn.click()
    await nextTick()
    expect(departBtn.disabled).toBe(true)
    expect(departBtn.getAttribute('data-ready')).toBe('false')

    // 把刚上车的动物撤回，回到 0 操作时恢复动物引导态
    ;(el.querySelector('[data-kind="fresh"]') as HTMLButtonElement).click()
    await nextTick()
    expect(departBtn.disabled).toBe(false)
    expect(departBtn.getAttribute('data-ready')).toBe('false')
    expect(el.querySelector('.bus')?.getAttribute('data-invite')).toBe('true')
    app.unmount()
  })

  it('下车站未操作时高亮车上可下车动物；点下 1 只后点亮「出发！」按钮', async () => {
    const play = createBusPlay(sampleTrip())
    tapWaiting(play, 'w1')
    tapWaiting(play, 'w2')
    depart(play)
    arriveNext(play)
    const { el, app } = mountBus(play)

    const departBtn = el.querySelector('[data-depart]') as HTMLButtonElement
    expect(departBtn.getAttribute('data-ready')).toBe('false')
    expect(el.querySelector('.bus')?.getAttribute('data-invite')).toBe('true')
    expect(el.querySelector('.seat.offable.invite')).toBeTruthy()
    expect(el.querySelector('.pad-slots')).toBeTruthy()

    // 点车上 1 只小动物下车（车上剩 3 只，目标是 1 只），出发按钮立即点亮提示
    ;(el.querySelector('[data-seat="0"]') as HTMLButtonElement).click()
    await nextTick()
    expect(departBtn.getAttribute('data-ready')).toBe('true')
    expect(el.querySelector('.seat.offable.invite')).toBeFalsy()
    expect(el.querySelector('.pad-slots')).toBeFalsy()
    app.unmount()
  })
})
