// The slowly turning block-world behind the main menu. Framework-free: owns one canvas inside `host`.
import * as THREE from 'three'

const SIZE = 112 // world is SIZE x SIZE columns around the camera; every noise cell size divides it
const SEA = 7
const FOG = 0xb9d6ff // matches the bottom of the CSS sky gradient in main.css
const FOG_NIGHT = 0x1b2440 // matches the bottom of the night sky gradient

type RGB = [number, number, number]
type Block = 'grass' | 'dirt' | 'stone' | 'sand' | 'snow' | 'log' | 'leaves'

// Seeded so every visit gets the same, hand-checked world.
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Smooth value noise in [0,1] that tiles every SIZE units, so the cloud layer can wrap seamlessly.
function noise(rand: () => number, cell: number) {
  const n = SIZE / cell
  const g = Array.from({ length: n * n }, rand)
  const at = (i: number, j: number) => g[(((j % n) + n) % n) * n + (((i % n) + n) % n)]
  const s = (t: number) => t * t * (3 - 2 * t)
  return (x: number, z: number) => {
    const i = Math.floor(x / cell), j = Math.floor(z / cell)
    const u = s(x / cell - i), v = s(z / cell - j)
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * u
    const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u
    return a + (b - a) * v
  }
}

function texture(rand: () => number, pick: (x: number, y: number) => RGB) {
  const c = document.createElement('canvas')
  c.width = c.height = 16
  const g = c.getContext('2d')!
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const [r, gr, b] = pick(x, y)
      const k = 0.82 + rand() * 0.3
      g.fillStyle = `rgb(${r * k},${gr * k},${b * k})`
      g.fillRect(x, y, 1, 1)
    }
  const t = new THREE.CanvasTexture(c)
  t.magFilter = THREE.NearestFilter
  t.minFilter = THREE.NearestMipmapLinearFilter
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function materials(rand: () => number): Record<Block, THREE.Material | THREE.Material[]> {
  const GRASS: RGB = [110, 172, 66], DIRT: RGB = [134, 96, 67]
  const m = (pick: (x: number, y: number) => RGB) => new THREE.MeshLambertMaterial({ map: texture(rand, pick) })
  const dirt = m(() => DIRT)
  const edge = Array.from({ length: 16 }, () => 3 + Math.floor(rand() * 3)) // ragged grass overhang
  const side = m((x, y) => (y < edge[x] ? GRASS : DIRT))
  const bark = Array.from({ length: 16 }, () => rand() * 0.4 + 0.8)
  const leaves = new THREE.MeshLambertMaterial({
    map: texture(rand, () => (rand() < 0.2 ? [36, 78, 24] : [62, 128, 40])),
  })
  return {
    grass: [side, side, m(() => GRASS), dirt, side, side], // BoxGeometry face order: ±x, ±y, ±z
    dirt,
    stone: m(() => (rand() < 0.1 ? [92, 92, 92] : [128, 128, 128])),
    sand: m(() => [221, 208, 160]),
    snow: m(() => [242, 246, 252]),
    log: m((x) => [104 * bark[x], 82 * bark[x], 50 * bark[x]]),
    leaves,
  }
}

function build(rand: () => number) {
  const big = noise(rand, 28), mid = noise(rand, 14), small = noise(rand, 7)
  const H: number[] = []
  for (let z = 0; z < SIZE; z++)
    for (let x = 0; x < SIZE; x++)
      H.push(Math.round(big(x, z) ** 1.5 * 26 + mid(x, z) * 7 + small(x, z) * 2))
  const h = (x: number, z: number) => H[Math.min(SIZE - 1, Math.max(0, z)) * SIZE + Math.min(SIZE - 1, Math.max(0, x))]

  const blocks = new Map<Block, number[]>()
  const solid = new Set<string>()
  const put = (b: Block, x: number, y: number, z: number) => {
    const k = `${x},${y},${z}`
    if (solid.has(k)) return
    solid.add(k)
    if (!blocks.has(b)) blocks.set(b, [])
    blocks.get(b)!.push(x - SIZE / 2, y, z - SIZE / 2)
  }

  for (let z = 0; z < SIZE; z++)
    for (let x = 0; x < SIZE; x++) {
      const top = h(x, z)
      const low = Math.min(top, h(x + 1, z) + 1, h(x - 1, z) + 1, h(x, z + 1) + 1, h(x, z - 1) + 1)
      const surface: Block = top <= SEA ? 'sand' : top >= 22 ? 'snow' : top >= 17 ? 'stone' : 'grass'
      for (let y = top; y >= low; y--) {
        const depth = top - y
        put(depth === 0 ? surface : surface === 'grass' && depth < 3 ? 'dirt' : surface === 'sand' && depth < 3 ? 'sand' : 'stone', x, y, z)
      }
      // A tree: trunk then a leaf blob, skipping some corners so it isn't a perfect cube.
      const near = Math.abs(x - SIZE / 2) < 9 && Math.abs(z - SIZE / 2) < 9 // keep the camera's foreground clear
      if (surface === 'grass' && !near && x > 2 && z > 2 && x < SIZE - 3 && z < SIZE - 3 && rand() < 0.018) {
        const t = 4 + Math.floor(rand() * 2)
        for (let y = 1; y <= t; y++) put('log', x, top + y, z)
        for (let dy = t - 2; dy <= t + 1; dy++) {
          const r = dy > t - 1 ? 1 : 2
          for (let dx = -r; dx <= r; dx++)
            for (let dz = -r; dz <= r; dz++)
              if (Math.abs(dx) + Math.abs(dz) < 2 * r || rand() < 0.4) put('leaves', x + dx, top + dy, z + dz)
        }
      }
    }

  let peak = 0 // the camera floats just above the tallest ground near the middle
  for (let z = -6; z <= 6; z++) for (let x = -6; x <= 6; x++) peak = Math.max(peak, h(SIZE / 2 + x, SIZE / 2 + z))
  return { blocks, eye: Math.max(peak, SEA) + 11 }
}

function clouds(rand: () => number) {
  const n = noise(rand, 16)
  const spots: number[] = []
  for (let z = 0; z < SIZE; z += 4)
    for (let x = 0; x < SIZE; x += 4) if (n(x, z) > 0.6) spots.push(x, z)
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(4, 1.2, 4),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
    (spots.length / 2) * 3,
  )
  const m = new THREE.Matrix4()
  let i = 0
  // Three copies side by side: the layer drifts one SIZE then snaps back, which looks identical.
  for (const copy of [-2, -1, 0])
    for (let s = 0; s < spots.length; s += 2) mesh.setMatrixAt(i++, m.makeTranslation(spots[s] + copy * SIZE, 34, spots[s + 1] - SIZE / 2))
  return mesh
}

// Optional: six square screenshots in public/panorama/, panorama_0..5.png = front, right, back, left, up, down.
// When they exist they become the backdrop and the generated world is hidden.
async function useScreenshots(scene: THREE.Scene, redraw: () => void) {
  const res = await fetch('/panorama/panorama_0.png', { method: 'HEAD' }).catch(() => null)
  // The dev server answers missing files with index.html, so check the type, not just the status.
  if (!res?.ok || !res.headers.get('content-type')?.startsWith('image/')) return
  // three.js wants +x, -x, +y, -y, +z, -z and mirrors background cubes, so +x shows on the viewer's left.
  const order = [3, 1, 4, 5, 2, 0] // the camera starts facing -z (front)
  new THREE.CubeTextureLoader().load(
    order.map((i) => `/panorama/panorama_${i}.png`),
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      scene.background = tex
      scene.fog = null
      for (const o of scene.children) if (o instanceof THREE.Mesh) o.visible = false
      redraw()
    },
  )
}

// A dome of fixed-size points above the horizon, shown only at night.
function stars(rand: () => number) {
  const p: number[] = []
  for (let i = 0; i < 500; i++) {
    const a = rand() * Math.PI * 2
    const h = 0.08 + rand() * 0.92 // height above the horizon, as a fraction of the radius
    const r = Math.sqrt(1 - h * h)
    p.push(Math.cos(a) * r * 150, h * 150, Math.sin(a) * r * 150)
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, fog: false }))
}

export interface Panorama {
  setNight(night: boolean): void
  dispose(): void
}

export function createPanorama(host: HTMLElement): Panorama | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true })
  } catch {
    return null // no WebGL: the CSS sky behind the menu is the fallback
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  host.appendChild(renderer.domElement)

  const rand = rng(20)
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(FOG, 26, 58)
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a6a, 1.6)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xffffff, 1.4)
  sun.position.set(0.6, 1, 0.35)
  scene.add(sun)

  const { blocks, eye } = build(rand)
  const mats = materials(rand)
  const cube = new THREE.BoxGeometry(1, 1, 1)
  const m = new THREE.Matrix4()
  for (const [b, p] of blocks) {
    const mesh = new THREE.InstancedMesh(cube, mats[b], p.length / 3)
    for (let i = 0; i < p.length; i += 3) mesh.setMatrixAt(i / 3, m.makeTranslation(p[i], p[i + 1], p[i + 2]))
    scene.add(mesh)
  }
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: 0x3f76e4, transparent: true, opacity: 0.72 }),
  )
  water.position.y = SEA + 0.4
  scene.add(water)
  const sky = clouds(rand)
  scene.add(sky)
  const starfield = stars(rand)
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0xf4f1dc, fog: false }))
  moon.position.set(60, 110, -90)
  moon.lookAt(0, 0, 0)
  scene.add(starfield, moon)

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 200)
  camera.position.set(0, eye, 0)
  camera.rotation.order = 'YXZ'
  camera.rotation.x = -0.18

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const draw = (t: number) => {
    camera.rotation.y = -t * 0.00002 // about one full turn every five minutes
    sky.position.x = (t * 0.0006) % SIZE
    renderer.render(scene, camera)
  }
  const resize = () => {
    renderer.setSize(host.clientWidth, host.clientHeight)
    camera.aspect = host.clientWidth / host.clientHeight
    camera.updateProjectionMatrix()
    if (still) draw(0)
  }
  const watch = new ResizeObserver(resize)
  watch.observe(host)
  resize()
  if (!still) renderer.setAnimationLoop(draw)
  useScreenshots(scene, () => still && draw(0)) // reduced motion only redraws on change

  return {
    setNight(night) {
      if (scene.fog instanceof THREE.Fog) scene.fog.color.set(night ? FOG_NIGHT : FOG)
      hemi.intensity = night ? 0.45 : 1.6
      hemi.color.set(night ? 0x8fa6ff : 0xffffff)
      sun.intensity = night ? 0.3 : 1.4 // moonlight
      ;(sky.material as THREE.MeshBasicMaterial).color.set(night ? 0x4a5268 : 0xffffff)
      starfield.visible = night
      moon.visible = night && !scene.background // screenshots bring their own sky
      scene.backgroundIntensity = night ? 0.3 : 1
      if (still) draw(0)
    },
    dispose() {
      watch.disconnect()
      renderer.setAnimationLoop(null)
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh || o instanceof THREE.Points)) return
        o.geometry.dispose()
        for (const mat of [o.material].flat()) {
          mat.map?.dispose()
          mat.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
