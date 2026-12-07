import { currentStation } from '../logic/busMove'
import { frogStart } from '../logic/frogProblem'
import { isEditableTarget, type AppState } from './sessionSnapshot'

export type SessionKeyActions = {
  closeAlbum(): void
  closeSettings(): void
  tapDigit(digit: string): void
  tapDelete(): void
  tapConfirm(): void
  seesawTapDigit(digit: string): void
  seesawTapDelete(): void
  seesawTapConfirm(): void
  bowlTapDigit(digit: string): void
  bowlTapDelete(): void
  bowlTapConfirm(): void
  frogPick(pad: number): void
  frogJump(): void
  busTapWaiting(id: string): void
  busTapSeat(index: number): void
  busTapOff(id: string): void
  busUndo(): void
  busDepart(): void
  anotherRound(): void
  anotherBus(): void
  anotherSeesaw(): void
  anotherBowl(): void
  anotherFrog(): void
}

export function dispatchSessionKeydown(
  event: KeyboardEvent,
  state: AppState,
  actions: SessionKeyActions,
): void {
  if (state.albumOpen) {
    if (event.key === 'Escape') {
      event.preventDefault()
      actions.closeAlbum()
    }
    return
  }

  if (isEditableTarget(event.target)) return

  if (state.view === 'settings') {
    if (event.key === 'Escape') {
      event.preventDefault()
      actions.closeSettings()
    }
    return
  }

  if (state.view === 'complete') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.anotherRound()
    }
    return
  }
  if (state.view === 'busComplete') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.anotherBus()
    }
    return
  }
  if (state.view === 'seesawComplete') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.anotherSeesaw()
    }
    return
  }
  if (state.view === 'bowlComplete') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.anotherBowl()
    }
    return
  }
  if (state.view === 'frogComplete') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.anotherFrog()
    }
    return
  }

  if (state.view === 'frog') {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.frogJump()
      return
    }
    if (event.key >= '1' && event.key <= '9') {
      event.preventDefault()
      actions.frogPick(Number(event.key))
      return
    }
    if (event.key === '0') {
      event.preventDefault()
      actions.frogPick(10)
      return
    }
    if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && state.frog) {
      event.preventDefault()
      const problem = state.frog.problems[state.frog.index]
      const origin = problem ? frogStart(problem) : 1
      const base = state.frog.picked > 0 ? state.frog.picked : state.frog.pad || origin
      const delta = event.key === 'ArrowRight' ? 1 : -1
      let next = Math.min(10, Math.max(1, base + delta))
      if (next === origin) {
        const skip = next + delta
        if (skip >= 1 && skip <= 10) next = skip
      }
      actions.frogPick(next)
    }
    return
  }

  if (state.view === 'bus' && state.bus) {
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.busDepart()
      return
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      actions.busUndo()
      return
    }
    if (event.key === 'ArrowUp' || event.key === '+') {
      event.preventDefault()
      const kind = currentStation(state.bus).kind
      if (kind === 'board' && state.bus.waiting[0]) {
        actions.busTapWaiting(state.bus.waiting[0].id)
      } else if (kind === 'alight' && state.bus.offArea[state.bus.offArea.length - 1]) {
        actions.busTapOff(state.bus.offArea[state.bus.offArea.length - 1]!.id)
      }
      return
    }
    if (event.key === 'ArrowDown' || event.key === '-') {
      event.preventDefault()
      const kind = currentStation(state.bus).kind
      if (kind === 'board') {
        actions.busUndo()
      } else {
        const idx = state.bus.seats.findIndex((seat) => seat != null)
        if (idx >= 0) actions.busTapSeat(idx)
      }
    }
    return
  }

  if (state.view === 'bowl') {
    if (event.key >= '0' && event.key <= '9') {
      event.preventDefault()
      actions.bowlTapDigit(event.key)
      return
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      actions.bowlTapDelete()
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.bowlTapConfirm()
    }
    return
  }

  if (state.view === 'seesaw') {
    if (event.key >= '0' && event.key <= '9') {
      event.preventDefault()
      actions.seesawTapDigit(event.key)
      return
    }
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      actions.seesawTapDelete()
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      actions.seesawTapConfirm()
    }
    return
  }

  if (state.view !== 'practice') return
  if (event.key >= '0' && event.key <= '9') {
    event.preventDefault()
    actions.tapDigit(event.key)
    return
  }
  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault()
    actions.tapDelete()
    return
  }
  if (event.key === 'Enter') {
    event.preventDefault()
    actions.tapConfirm()
  }
}
