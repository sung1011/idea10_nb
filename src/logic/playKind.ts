export type PlayKind = 'practice' | 'bus' | 'seesaw' | 'bowl' | 'frog' | 'train' | 'croc'

export const PLAY_OPTIONS: { id: PlayKind; label: string }[] = [
  { id: 'practice', label: '➕ 算式' },
  { id: 'seesaw', label: '⚖️ 跷跷板' },
  { id: 'bowl', label: '🐭 小老鼠' },
  { id: 'frog', label: '🐸 青蛙' },
  { id: 'train', label: '🚂 小火车' },
  { id: 'croc', label: '🐊 小鳄鱼' },
  { id: 'bus', label: '🚌 坐车' },
]

export function playKindOf(view: string): PlayKind | null {
  if (view === 'practice' || view === 'complete') return 'practice'
  if (view === 'bus' || view === 'busComplete') return 'bus'
  if (view === 'seesaw' || view === 'seesawComplete') return 'seesaw'
  if (view === 'bowl' || view === 'bowlComplete') return 'bowl'
  if (view === 'frog' || view === 'frogComplete') return 'frog'
  if (view === 'train' || view === 'trainComplete') return 'train'
  if (view === 'croc' || view === 'crocComplete') return 'croc'
  return null
}

export function isPlayKind(value: string): value is PlayKind {
  return (
    value === 'practice' ||
    value === 'bus' ||
    value === 'seesaw' ||
    value === 'bowl' ||
    value === 'frog' ||
    value === 'train' ||
    value === 'croc'
  )
}
