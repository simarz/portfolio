// First-person walking around the generated world: physics plus keyboard, mouse and controller input.
import type { PerspectiveCamera } from 'three'
import { firstPad } from './gamepad'

/** Is there a block at these integer block coordinates? Blocks are unit cubes centred on integers. */
export type Solid = (x: number, y: number, z: number) => boolean
/** Feet position (centre of the player's footprint) and vertical speed. */
export interface Body {
  x: number
  y: number
  z: number
  vy: number
  ground: boolean
}

const HALF = 0.3 // half the player's width
const HEIGHT = 1.8
const EYE = 1.62
const WALK = 4.3 // blocks per second
const SPRINT = 5.6
const GRAVITY = 32
const JUMP = 9 // about a 1.25-block jump
const DEAD = 0.15 // stick dead zone

// Integer cells a span [a, b] overlaps. Touching a face is not overlapping, so standing on a block is fine.
const cells = (a: number, b: number) => [Math.floor(a + 0.5), Math.floor(b + 0.5 - 1e-9)]

export function collides(b: Body, solid: Solid) {
  const [x0, x1] = cells(b.x - HALF, b.x + HALF)
  const [y0, y1] = cells(b.y, b.y + HEIGHT)
  const [z0, z1] = cells(b.z - HALF, b.z + HALF)
  for (let x = x0; x <= x1; x++)
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (solid(x, y, z)) return true
  return false
}

/** Moves `b` by velocity (vx, vz) for dt seconds, with gravity, jumping, swimming and collision. */
export function step(b: Body, vx: number, vz: number, jump: boolean, dt: number, solid: Solid, waterTop: number) {
  const wet = b.y < waterTop - 0.4
  if (jump && b.ground) b.vy = JUMP
  else if (jump && wet) b.vy = 3 // swim up
  b.vy = Math.max(b.vy - (wet ? GRAVITY / 4 : GRAVITY) * dt, wet ? -3 : -50)
  const slow = wet ? 0.5 : 1
  const dx = vx * slow * dt
  const dz = vz * slow * dt
  const dy = b.vy * dt
  // Small sub-steps, one axis at a time: blocked axes stop, the others still slide along walls.
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) / 0.05))
  b.ground = false
  for (let i = 0; i < n; i++) {
    b.x += dx / n
    if (collides(b, solid)) b.x -= dx / n
    b.z += dz / n
    if (collides(b, solid)) b.z -= dz / n
    b.y += dy / n
    if (collides(b, solid)) {
      b.y -= dy / n
      if (dy < 0) b.ground = true
      b.vy = 0
    }
  }
}

export function createWalker(camera: PerspectiveCamera, solid: Solid, spawn: Body, waterTop: number) {
  const body = { ...spawn }
  let yaw = camera.rotation.y
  let pitch = 0
  let paused = false
  const keys = new Set<string>()
  const clampPitch = (p: number) => Math.max(-1.5, Math.min(1.5, p))

  const onDown = (e: KeyboardEvent) => {
    keys.add(e.code)
    if (e.code === 'Space') e.preventDefault()
  }
  const onUp = (e: KeyboardEvent) => keys.delete(e.code)
  const onLook = (e: MouseEvent) => {
    if (paused || !document.pointerLockElement) return
    yaw -= e.movementX * 0.0025
    pitch = clampPitch(pitch - e.movementY * 0.0025)
  }
  const onBlur = () => keys.clear() // a key released in another window never sends keyup here
  addEventListener('keydown', onDown)
  addEventListener('keyup', onUp)
  addEventListener('mousemove', onLook)
  addEventListener('blur', onBlur)

  return {
    setPaused(p: boolean) {
      paused = p
      keys.clear()
    },
    update(dt: number) {
      let forward = 0
      let right = 0
      let jump = false
      let sprint = false
      if (!paused) {
        forward = +keys.has('KeyW') - +keys.has('KeyS')
        right = +keys.has('KeyD') - +keys.has('KeyA')
        jump = keys.has('Space')
        sprint = keys.has('ShiftLeft') || keys.has('ShiftRight')
        const pad = firstPad()
        if (pad) {
          const [lx = 0, ly = 0, rx = 0, ry = 0] = pad.axes.map((v) => (Math.abs(v) < DEAD ? 0 : v))
          right += lx
          forward -= ly
          yaw -= rx * 2.6 * dt
          pitch = clampPitch(pitch - ry * 2 * dt)
          jump ||= !!pad.buttons[0]?.pressed
          sprint ||= !!pad.buttons[10]?.pressed // left stick click
        }
      }
      const len = Math.hypot(forward, right)
      if (len > 1) {
        forward /= len
        right /= len
      }
      const speed = sprint ? SPRINT : WALK
      // The camera looks down -z at yaw 0.
      const vx = (-Math.sin(yaw) * forward + Math.cos(yaw) * right) * speed
      const vz = (-Math.cos(yaw) * forward - Math.sin(yaw) * right) * speed
      step(body, vx, vz, jump, dt, solid, waterTop)
      camera.position.set(body.x, body.y + EYE, body.z)
      camera.rotation.set(pitch, yaw, 0)
    },
    dispose() {
      removeEventListener('keydown', onDown)
      removeEventListener('keyup', onUp)
      removeEventListener('mousemove', onLook)
      removeEventListener('blur', onBlur)
    },
  }
}
