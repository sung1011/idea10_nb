export type SpeakFailReason = 'unsupported' | 'error'

export type SpeakVoice = {
  lang: string
  name: string
  localService?: boolean
}

export type SpeakUtterance = {
  text: string
  lang: string
  rate: number
  voice: SpeakVoice | null
  onerror: ((event: { error?: string }) => void) | null
}

export type SpeakSynth = {
  getVoices(): SpeakVoice[]
  cancel(): void
  speak(utterance: SpeakUtterance): void
}

const ZH_COUNT = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export function zhCount(value: number): string {
  return ZH_COUNT[value] ?? String(value)
}

function scoreZhVoice(voice: SpeakVoice): number {
  const lang = voice.lang.toLowerCase().replace('_', '-')
  if (!lang.startsWith('zh')) return -1
  let score = 10
  if (lang === 'zh-cn' || lang.startsWith('zh-cn-') || lang.startsWith('zh-hans')) score += 20
  else if (lang === 'zh') score += 10
  if (voice.localService) score += 5
  if (/tingting|xiaoxiao|yunxi|meijia|sin-ji|lili/i.test(voice.name)) score += 3
  return score
}

export function pickZhVoice<T extends SpeakVoice>(voices: T[]): T | undefined {
  let best: T | undefined
  let bestScore = -1
  for (const voice of voices) {
    const score = scoreZhVoice(voice)
    if (score > bestScore) {
      bestScore = score
      best = voice
    }
  }
  return best
}

let cachedVoices: SpeechSynthesisVoice[] = []
let listeningSynth: SpeechSynthesis | null = null

function syncNativeVoices(raw: SpeechSynthesis): SpeechSynthesisVoice[] {
  const fresh = raw.getVoices()
  if (fresh.length > 0) {
    cachedVoices = [...fresh]
  }
  if (listeningSynth !== raw && typeof raw.addEventListener === 'function') {
    listeningSynth = raw
    try {
      raw.addEventListener('voiceschanged', () => {
        const updated = raw.getVoices()
        if (updated.length > 0) cachedVoices = [...updated]
      })
    } catch {
      // 部分旧版 WebView 不支持事件监听，忽略即可
    }
  }
  return fresh.length > 0 ? [...fresh] : cachedVoices
}

export function wrapBrowserSynth(raw: SpeechSynthesis | undefined | null): SpeakSynth | null {
  if (!raw || typeof SpeechSynthesisUtterance === 'undefined') return null
  syncNativeVoices(raw)
  return {
    getVoices: () =>
      syncNativeVoices(raw).map((voice) => ({
        lang: voice.lang,
        name: voice.name,
        localService: voice.localService,
      })),
    cancel: () => {
      try {
        raw.cancel()
      } catch {
        // 忽略部分浏览器空闲 cancel 异常
      }
    },
    speak(utterance) {
      const native = new SpeechSynthesisUtterance(utterance.text)
      native.lang = utterance.lang
      native.rate = utterance.rate
      const nativeList = syncNativeVoices(raw)
      const match = nativeList.find(
        (voice) => voice.lang === utterance.voice?.lang && voice.name === utterance.voice?.name,
      )
      if (match) native.voice = match
      native.onerror = (event) => {
        utterance.onerror?.({ error: event.error })
      }
      raw.speak(native)
    },
  }
}

export function speakChinese(options: {
  text: string
  synth: SpeakSynth | null
  onerror?: (event: { error?: string }) => void
}): { ok: true } | { ok: false; reason: SpeakFailReason } {
  const synth = options.synth
  if (!synth) return { ok: false, reason: 'unsupported' }
  try {
    synth.cancel()
    const utterance: SpeakUtterance = {
      text: options.text,
      lang: 'zh-CN',
      rate: 0.92,
      voice: pickZhVoice(synth.getVoices()) ?? null,
      onerror: options.onerror ?? null,
    }
    synth.speak(utterance)
    return { ok: true }
  } catch {
    return { ok: false, reason: 'error' }
  }
}
