<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AboutSection from './components/AboutSection.vue'
import ExperienceSection from './components/ExperienceSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import ContactSection from './components/ContactSection.vue'
import FunSection from './components/FunSection.vue'
import { funItems } from './fun'
import TheFooter from './components/TheFooter.vue'
import { createPiano } from './menu/piano'
import type { Panorama } from './menu/panorama'
import { watchPad, type PadAction } from './menu/gamepad'

const pages = {
  about: AboutSection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  fun: FunSection,
  contact: ContactSection,
}
type Page = keyof typeof pages
const items: { label: string; page: Page }[] = [
  { label: 'About Me', page: 'about' },
  { label: 'Experience', page: 'experience' },
  { label: 'Projects', page: 'projects' },
  { label: 'Contact', page: 'contact' },
]
// Long lines shrink with the window to fit beside the logo (see .splash in main.css).
const splashes = [
  'Hire me!',
  'Stony Brook!',
  'Hoops weekly!',
  'Internship ready!',
  'Intramural (almost) Champion!'
]
const splash = splashes[Math.floor(Math.random() * splashes.length)]

const page = ref<Page | null>(null)
const sky = ref<HTMLElement>()
const list = ref<HTMLElement>()
const back = ref<HTMLButtonElement>()
const panel = ref<HTMLElement>()
const pause = ref<HTMLElement>()
const playBtn = ref<HTMLButtonElement>()
let opener: HTMLElement | null = null
let panorama: Panorama | null = null
let gone = false
let stopPad = () => {}

// Walk mode: 'walk' is moving around the world, 'paused' shows the pause menu over it.
const mode = ref<'menu' | 'walk' | 'paused'>('menu')
const pad = ref(false) // a controller is connected
const world = ref(false) // WebGL worked, so there is a world to walk in
// Phones are skipped: walking needs a mouse and keyboard, or a controller.
const canPlay = computed(() => world.value && (pad.value || matchMedia('(pointer: fine)').matches))
watch(mode, (m) => panorama?.setWalk(m === 'menu' ? 'off' : m === 'walk' ? 'on' : 'paused'))

function lockPointer() {
  if (!matchMedia('(pointer: fine)').matches) return
  // Fails without a click (e.g. started from a controller); walking still works, only mouse-look doesn't.
  Promise.resolve(sky.value?.requestPointerLock()).catch(() => {})
}
function play() {
  ;(document.activeElement as HTMLElement | null)?.blur() // or Space would press the hidden Play button again
  mode.value = 'walk'
  lockPointer()
}
function resume() {
  mode.value = 'walk'
  lockPointer()
}
async function exitWalk() {
  mode.value = 'menu'
  if (document.pointerLockElement) document.exitPointerLock()
  await nextTick()
  playBtn.value?.focus()
}
// The browser takes Esc while the pointer is locked and just unlocks it, so losing the lock means "pause".
function onLockChange() {
  if (!document.pointerLockElement && mode.value === 'walk') mode.value = 'paused'
}

// Night follows the system's dark mode until the visitor picks one; then their pick sticks.
// Storage can be blocked (privacy modes), and that must never stop the menu from loading.
const saved = (() => {
  try {
    return localStorage.getItem('night')
  } catch {
    return null
  }
})()
const night = ref(saved ? saved === '1' : matchMedia('(prefers-color-scheme: dark)').matches)
function toggleNight() {
  night.value = !night.value
  try {
    localStorage.setItem('night', night.value ? '1' : '0')
  } catch {}
}
watch(night, (n) => panorama?.setNight(n))

const volume = ref(30)
const gain = (v: number) => (v / 100) ** 2 // loudness is heard logarithmically; squaring makes the slider feel even
const piano = createPiano(gain(volume.value))
watch(volume, (v) => piano.setVolume(gain(v)))
const music = ref(false) // never autoplays: sound starts only from the button
function toggleMusic() {
  music.value = !music.value
  if (music.value) piano.play()
  else piano.stop()
}

// In-game style tip: drops into the top-left shortly after load and stays.
const toast = ref(false)
const photos = funItems.filter((it) => it.kind === 'image')
const toastTimer = setTimeout(() => {
  toast.value = true
  photos.forEach((p) => (new Image().src = p.src)) // warm the cache so each swap shows at once
}, 1200)
// Cycles through every photo with its caption, starting from a random one.
const photoAt = ref(Math.floor(Math.random() * photos.length))
const toastPhoto = computed(() => photos[photoAt.value])
const photoTimer = setInterval(() => (photoAt.value = (photoAt.value + 1) % photos.length), 7000)

const area = () => (mode.value === 'paused' ? pause.value : list.value)
const first = () => area()?.querySelector<HTMLElement>('.mc-btn')?.focus()

function open(p: Page) {
  opener = document.activeElement as HTMLElement
  page.value = p
}
// Switch pages from inside the open panel (e.g. About's buttons) and start at the top.
function goTo(p: Page) {
  page.value = p
  panel.value?.scrollTo({ top: 0 })
  back.value?.focus() // the clicked button is gone, so keep focus inside the dialog
}
async function close() {
  page.value = null
  await nextTick()
  opener?.focus()
}
// Steps the selection through the current menu's buttons, wrapping at the ends.
function focusStep(d: number) {
  const btns = [...(area()?.querySelectorAll<HTMLElement>('.mc-btn') ?? [])]
  if (btns.length) btns[(btns.indexOf(document.activeElement as HTMLElement) + d + btns.length) % btns.length].focus()
}
function move(e: KeyboardEvent) {
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
  if (!d) return
  e.preventDefault()
  focusStep(d)
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (mode.value !== 'menu') exitWalk()
  else if (page.value) close()
}
watch(mode, (m) => m === 'paused' && nextTick(first))

// Controller: the same moves as the keyboard. Walking reads the sticks itself (menu/walk.ts).
function onPad(a: PadAction) {
  if (mode.value === 'walk') {
    if (a === 'b') exitWalk()
    else if (a === 'start') mode.value = 'paused'
    return
  }
  if (mode.value === 'paused' && (a === 'b' || a === 'start')) return resume()
  if (page.value && (a === 'up' || a === 'down')) return panel.value?.scrollBy({ top: a === 'up' ? -160 : 160, behavior: 'smooth' })
  if (a === 'up' || a === 'down') return focusStep(a === 'up' ? -1 : 1)
  // Left/right only means something on the GitHub | LinkedIn row.
  if ((a === 'left' || a === 'right') && document.activeElement?.closest('.menu__row')) return focusStep(a === 'left' ? -1 : 1)
  if (a === 'a') return (document.activeElement as HTMLElement | null)?.click()
  if (a === 'b' && page.value) return close()
  if (a === 'y' && mode.value === 'menu') return toggleMusic()
  if ((a === 'lb' || a === 'rb') && mode.value === 'menu') return toggleNight()
}

onMounted(async () => {
  document.addEventListener('keydown', onKey)
  document.addEventListener('pointerlockchange', onLockChange)
  stopPad = watchPad(onPad, (yes) => (pad.value = yes))
  first()
  // Lazy: three.js is the heavy chunk, so the menu paints first over the CSS sky.
  const { createPanorama } = await import('./menu/panorama')
  if (gone) return
  panorama = createPanorama(sky.value!)
  panorama?.setNight(night.value)
  world.value = !!panorama
})
onUnmounted(() => {
  gone = true
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('pointerlockchange', onLockChange)
  stopPad()
  clearTimeout(toastTimer)
  clearInterval(photoTimer)
  panorama?.dispose()
  piano.stop()
})
</script>

<template>
  <div
    ref="sky"
    class="sky"
    :data-night="night"
    aria-hidden="true"
    @click="mode === 'walk' && lockPointer()"
  ></div>
  <main v-show="mode === 'menu'" class="menu" :inert="page !== null">
    <h1 class="logo">
      Gursimar Gill
      <span class="splash" aria-hidden="true" :style="{ '--len': splash.length || 1 }">{{ splash }}</span>
    </h1>
    <nav ref="list" class="menu__list" aria-label="Main menu" @keydown="move">
      <button
        v-for="it in items"
        :key="it.page"
        type="button"
        class="mc-btn"
        @mouseenter="($event.currentTarget as HTMLElement).focus()"
        @click="open(it.page)"
      >
        {{ it.label }}
      </button>
      <a
        class="mc-btn"
        href="/Gursimar_Gill_Resume.pdf"
        target="_blank"
        rel="noopener"
        @mouseenter="($event.currentTarget as HTMLElement).focus()"
      >
        Resume ↗
      </a>
      <button
        type="button"
        class="mc-btn"
        @mouseenter="($event.currentTarget as HTMLElement).focus()"
        @click="open('fun')"
      >
        Fun Stuff
      </button>
      <button
        v-if="canPlay"
        ref="playBtn"
        type="button"
        class="mc-btn"
        @mouseenter="($event.currentTarget as HTMLElement).focus()"
        @click="play"
      >
        Play
      </button>
      <div class="menu__row">
        <a
          class="mc-btn"
          href="https://github.com/simarz"
          target="_blank"
          rel="noopener"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
        >
          GitHub ↗
        </a>
        <a
          class="mc-btn"
          href="https://www.linkedin.com/in/gursimargill/"
          target="_blank"
          rel="noopener"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
        >
          LinkedIn ↗
        </a>
      </div>
    </nav>
    <p class="hints" aria-hidden="true">
      <span v-if="!pad" class="hints__try">Try with a controller!</span>
      <span><i class="pad pad--a">A</i> Select</span>
      <span><i class="pad pad--b">B</i> Back</span>
    </p>
    <div class="music">
      <button type="button" class="mc-btn mc-btn--small" :aria-pressed="night" @click="toggleNight">
        <span aria-hidden="true">{{ night ? '☾' : '☀' }}</span> Time: {{ night ? 'Night' : 'Day' }}
      </button>
      <label class="slider">
        <span>Volume: {{ volume }}%</span>
        <input v-model.number="volume" type="range" min="0" max="100" step="5" aria-label="Music volume" />
      </label>
      <button type="button" class="mc-btn mc-btn--small" :aria-pressed="music" @click="toggleMusic">
        <span aria-hidden="true">♪</span> Music: {{ music ? 'On' : 'Off' }}
      </button>
    </div>
  </main>
  <p class="disclaimer">NOT AN OFFICIAL MINECRAFT WEBSITE. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p>

  <template v-if="mode === 'walk'">
    <div class="crosshair" aria-hidden="true"></div>
    <p class="walk-hint">
      {{ pad ? 'Left stick move · Right stick look · A jump · Start pause · B menu' : 'WASD move · Mouse look · Space jump · Shift sprint · Esc pause' }}
    </p>
  </template>
  <div v-else-if="mode === 'paused'" ref="pause" class="pause" role="dialog" aria-label="Paused" @keydown="move">
    <h2 class="pause__title">Paused</h2>
    <button type="button" class="mc-btn" @mouseenter="($event.currentTarget as HTMLElement).focus()" @click="resume">
      Back to World
    </button>
    <button type="button" class="mc-btn" @mouseenter="($event.currentTarget as HTMLElement).focus()" @click="exitWalk">
      Exit to Menu
    </button>
  </div>

  <Transition name="panel" @after-enter="back?.focus()">
    <div v-if="page" class="scrim" @click.self="close">
      <aside ref="panel" class="panel" role="dialog" aria-modal="true" :aria-label="page">
        <div class="panel__bar">
          <button ref="back" type="button" class="mc-btn mc-btn--small" @click="close">
            <i class="pad pad--b" aria-hidden="true">B</i> Back
          </button>
        </div>
        <component :is="pages[page]" @go="goTo" />
        <TheFooter />
      </aside>
    </div>
  </Transition>

  <!-- The live region stays mounted so screen readers announce the tip when it appears. -->
  <div class="toasts" aria-live="polite">
    <Transition name="toast">
      <div v-if="toast" class="toast">
        <!-- aria-hidden: inside the live region, every swap would otherwise be read aloud -->
        <figure v-if="toastPhoto" :key="photoAt" class="toast__photo" aria-hidden="true">
          <img class="toast__icon" :src="toastPhoto.src" alt="" />
          <figcaption class="toast__caption">{{ toastPhoto.caption }}</figcaption>
        </figure>
        <p class="toast__title">Hi! I'm Gursimar Gill, CS Student @ Stony Brook</p>
        <p class="toast__body">
          I build AI that takes the repetitive work off people's plates. Off the keyboard, I'm playing basketball at least
          once a week.
        </p>
      </div>
    </Transition>
  </div>
</template>
