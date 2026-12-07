// Turns a connected controller (standard mapping, e.g. an Xbox pad) into menu actions.
// Polls only while a pad is connected; browsers expose a pad after its first button press.

export type PadAction = 'up' | 'down' | 'left' | 'right' | 'a' | 'b' | 'y' | 'lb' | 'rb' | 'start'

// Standard-mapping button indexes: https://w3c.github.io/gamepad/#remapping
const BUTTONS: [number, PadAction][] = [
  [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'],
  [0, 'a'], [1, 'b'], [3, 'y'], [4, 'lb'], [5, 'rb'], [9, 'start'],
]
const REPEATS = new Set<PadAction>(['up', 'down', 'left', 'right'])
const FIRST_REPEAT = 380 // ms before a held direction starts repeating
const REPEAT = 120

export function firstPad(): Gamepad | null {
  const pads = [...(navigator.getGamepads?.() ?? [])].filter((p): p is Gamepad => !!p)
  return pads.find((p) => p.mapping === 'standard') ?? pads[0] ?? null
}

export function watchPad(onAction: (a: PadAction) => void, onConnected: (yes: boolean) => void) {
  const held = new Map<PadAction, number>() // action -> time it fires next
  let raf = 0
  let fresh = false

  const poll = (now: number) => {
    const pad = firstPad()
    if (!pad) {
      raf = 0
      held.clear()
      onConnected(false)
      return
    }
    const down = new Set<PadAction>()
    for (const [i, a] of BUTTONS) if (pad.buttons[i]?.pressed) down.add(a)
    const [x = 0, y = 0] = pad.axes
    if (y < -0.5) down.add('up')
    if (y > 0.5) down.add('down')
    if (x < -0.5) down.add('left')
    if (x > 0.5) down.add('right')

    for (const a of held.keys()) if (!down.has(a)) held.delete(a)
    for (const a of down) {
      const at = held.get(a)
      // The press that woke the pad is swallowed, so it can't open whatever happens to be selected.
      if (fresh) held.set(a, Infinity)
      else if (at === undefined) {
        onAction(a)
        held.set(a, REPEATS.has(a) ? now + FIRST_REPEAT : Infinity)
      } else if (now >= at) {
        onAction(a)
        held.set(a, now + REPEAT)
      }
    }
    fresh = false
    raf = requestAnimationFrame(poll)
  }

  const start = () => {
    onConnected(true)
    if (raf) return
    fresh = true
    raf = requestAnimationFrame(poll)
  }
  addEventListener('gamepadconnected', start)
  if (firstPad()) start()
  return () => {
    removeEventListener('gamepadconnected', start)
    cancelAnimationFrame(raf)
  }
}
