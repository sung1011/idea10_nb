import { createApp, nextTick, reactive } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'
import { chooseCrocSign, createCrocPlay } from '../logic/crocMove'
import { makeCrocRound, type CrocSign } from '../logic/crocProblem'
import { mulberry32 } from '../logic/makeProblem'
import { confirmTrain, createTrainPlay, tapTrainCar } from '../logic/trainMove'
import { makeTrainRound } from '../logic/trainProblem'
import { createAppSession } from '../session/appSession'
import { memoryStorage } from '../storage/appStorage'
import crocView from './crocView.vue'
import trainView from './trainView.vue'

describe('小火车与小鳄鱼视图与会话集成', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('小火车视图：挂满 2 节前出发按钮禁用，挂满 2 节亮起 data-ready，发车展示长度标尺反馈', async () => {
    const round = makeTrainRound(mulberry32(12))
    round[0] = {
      target: 10,
      cars: [
        { id: 'c0', value: 4, tint: 'coral' },
        { id: 'c1', value: 6, tint: 'teal' },
        { id: 'c2', value: 2, tint: 'gold' },
        { id: 'c3', value: 7, tint: 'berry' },
        { id: 'c4', value: 5, tint: 'mint' },
      ],
    }
    const play = reactive(createTrainPlay(round))
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(trainView, {
      play,
      onCar: (id: string) => tapTrainCar(play, id),
      onConfirm: () => confirmTrain(play),
      onHelp: () => {},
    })
    app.mount(el)

    expect(el.querySelector('[data-train-target]')?.textContent?.trim()).toBe('10')
    const depart = el.querySelector('[data-train-depart]') as HTMLButtonElement
    expect(depart.disabled).toBe(true)
    expect(depart.getAttribute('data-ready')).toBe('false')

    ;(el.querySelector('[data-train-car="c0"]') as HTMLButtonElement).click()
    await nextTick()
    expect(depart.disabled).toBe(true)

    ;(el.querySelector('[data-train-car="c2"]') as HTMLButtonElement).click()
    await nextTick()
    expect(depart.disabled).toBe(false)
    expect(depart.getAttribute('data-ready')).toBe('true')

    depart.click()
    await nextTick()
    expect(play.motion).toBe('short')
    expect(el.querySelector('[data-train-feedback="short"]')).toBeTruthy()
    expect(el.querySelectorAll('.sleeper.missing').length).toBe(4)
    app.unmount()
  })

  it('小鳄鱼视图：点看积木展示分组提示块，选符号后张嘴朝大数并升起左右高度对比塔', async () => {
    const round = makeCrocRound('mix', mulberry32(8))
    round[0] = {
      left: { kind: 'expr', a: 5, op: '+', b: 3, value: 8 },
      right: { kind: 'num', value: 6 },
      answer: '>',
    }
    const play = reactive(createCrocPlay(round))
    const el = document.createElement('div')
    document.body.appendChild(el)
    const app = createApp(crocView, {
      play,
      onChoose: (sign: CrocSign) => chooseCrocSign(play, sign),
      onHint: () => {
        play.showHint = !play.showHint
      },
    })
    app.mount(el)

    expect(el.querySelector('[data-croc]')?.getAttribute('data-jaw')).toBe('idle')
    expect(el.querySelector('[data-croc-tower]')).toBeNull()

    ;(el.querySelector('[data-croc-hint]') as HTMLButtonElement).click()
    await nextTick()
    expect(el.querySelector('[data-croc-mini-hint="left"]')).toBeTruthy()

    ;(el.querySelector('[data-croc-sign=">"]') as HTMLButtonElement).click()
    await nextTick()
    expect(play.motion).toBe('chomp')
    expect(el.querySelector('[data-croc]')?.getAttribute('data-jaw')).toBe('>')
    expect(el.querySelector('[data-croc-tower="left"]')?.getAttribute('data-count')).toBe('8')
    expect(el.querySelector('[data-croc-tower="right"]')?.getAttribute('data-count')).toBe('6')
    app.unmount()
  })

  it('会话整局完成发贴纸、持久化恢复并计入本机统计', () => {
    const storage = memoryStorage()
    const session = createAppSession({ storage, rng: mulberry32(23), reducedMotion: () => true })

    // 跑完一局小火车
    session.switchPlay('train')
    for (let step = 0; step < 10; step += 1) {
      const p = session.state.train!.problems[session.state.train!.index]!
      let pair: [string, string] | null = null
      for (let i = 0; i < p.cars.length && !pair; i += 1) {
        for (let j = i + 1; j < p.cars.length; j += 1) {
          if (p.cars[i]!.value + p.cars[j]!.value === p.target) {
            pair = [p.cars[i]!.id, p.cars[j]!.id]
            break
          }
        }
      }
      session.trainTapCar(pair![0])
      session.trainTapCar(pair![1])
      session.trainConfirm()
      session.flushTrainMove()
    }
    expect(session.state.view).toBe('trainComplete')
    expect(session.state.trainSticker).not.toBe('')
    expect(session.state.stats.trainRoundsCompleted).toBe(1)

    // 跑完一局小鳄鱼
    session.switchPlay('croc')
    for (let step = 0; step < 10; step += 1) {
      const p = session.state.croc!.problems[session.state.croc!.index]!
      session.crocChoose(p.answer)
      session.flushCrocMove()
    }
    expect(session.state.view).toBe('crocComplete')
    expect(session.state.crocSticker).not.toBe('')
    expect(session.state.stats.crocRoundsCompleted).toBe(1)

    // 刷新恢复仍是 crocComplete 且贴纸不变
    const reloaded = createAppSession({ storage, rng: mulberry32(99), reducedMotion: () => true })
    expect(reloaded.state.view).toBe('crocComplete')
    expect(reloaded.state.crocSticker).toBe(session.state.crocSticker)
    expect(reloaded.state.stats.trainRoundsCompleted).toBe(1)
    expect(reloaded.state.stats.crocRoundsCompleted).toBe(1)
  })
})
