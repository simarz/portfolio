<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import AboutSection from './components/AboutSection.vue'
import ExperienceSection from './components/ExperienceSection.vue'
import ProjectsSection from './components/ProjectsSection.vue'
import ContactSection from './components/ContactSection.vue'
import FunSection from './components/FunSection.vue'
import TheFooter from './components/TheFooter.vue'
import { resumes } from './components/ResumeMenu.vue'
import { createPiano } from './menu/piano'
import type { Panorama } from './menu/panorama'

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
// Keep each under ~17 characters so the tilted line fits beside the logo on any width.
const splashes = [
  'Now with Rust!',
  'Hire me!',
  'Powered by Axum!',
  'Stony Brook!',
  'Built with Vue!',
  'Hoops weekly!',
  '200+ Discords!',
  'Internship ready!',
  'Blocks by hand!',
  'Ships projects!',
]
const splash = splashes[Math.floor(Math.random() * splashes.length)]

const page = ref<Page | null>(null)
const sub = ref<'main' | 'resume'>('main')
const sky = ref<HTMLElement>()
const list = ref<HTMLElement>()
const back = ref<HTMLButtonElement>()
let opener: HTMLElement | null = null
let panorama: Panorama | null = null
let gone = false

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

const first = () => list.value?.querySelector<HTMLElement>('.mc-btn')?.focus()

function open(p: Page) {
  opener = document.activeElement as HTMLElement
  page.value = p
}
async function close() {
  page.value = null
  await nextTick()
  opener?.focus()
}
// Up/down walks the buttons like a controller would, wrapping at the ends.
function move(e: KeyboardEvent) {
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
  if (!d || !list.value) return
  e.preventDefault()
  const btns = [...list.value.querySelectorAll<HTMLElement>('.mc-btn')]
  btns[(btns.indexOf(document.activeElement as HTMLElement) + d + btns.length) % btns.length].focus()
}
function onKey(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (page.value) close()
  else if (sub.value === 'resume') sub.value = 'main'
}
watch(sub, () => nextTick(first))

onMounted(async () => {
  document.addEventListener('keydown', onKey)
  first()
  // Lazy: three.js is the heavy chunk, so the menu paints first over the CSS sky.
  const { createPanorama } = await import('./menu/panorama')
  if (gone) return
  panorama = createPanorama(sky.value!)
  panorama?.setNight(night.value)
})
onUnmounted(() => {
  gone = true
  document.removeEventListener('keydown', onKey)
  panorama?.dispose()
  piano.stop()
})
</script>

<template>
  <div ref="sky" class="sky" :data-night="night" aria-hidden="true"></div>
  <main class="menu" :inert="page !== null">
    <h1 class="logo">
      Gursimar Gill
      <span class="splash" aria-hidden="true">{{ splash }}</span>
    </h1>
    <nav ref="list" class="menu__list" aria-label="Main menu" @keydown="move">
      <template v-if="sub === 'main'">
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
        <button
          type="button"
          class="mc-btn"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
          @click="sub = 'resume'"
        >
          Resume
        </button>
        <button
          type="button"
          class="mc-btn"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
          @click="open('fun')"
        >
          Fun Stuff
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
      </template>
      <template v-else>
        <a
          v-for="r in resumes"
          :key="r.file"
          class="mc-btn"
          :href="encodeURI('/' + r.file)"
          target="_blank"
          rel="noopener"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
        >
          {{ r.label }} Resume ↗
        </a>
        <button
          type="button"
          class="mc-btn"
          @mouseenter="($event.currentTarget as HTMLElement).focus()"
          @click="sub = 'main'"
        >
          Back
        </button>
      </template>
    </nav>
    <p class="hints" aria-hidden="true">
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
    <p class="disclaimer">NOT AN OFFICIAL MINECRAFT WEBSITE. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.</p>
  </main>

  <Transition name="panel" @after-enter="back?.focus()">
    <div v-if="page" class="scrim" @click.self="close">
      <aside class="panel" role="dialog" aria-modal="true" :aria-label="page">
        <div class="panel__bar">
          <button ref="back" type="button" class="mc-btn mc-btn--small" @click="close">
            <i class="pad pad--b" aria-hidden="true">B</i> Back
          </button>
        </div>
        <component :is="pages[page]" />
        <TheFooter />
      </aside>
    </div>
  </Transition>
</template>
