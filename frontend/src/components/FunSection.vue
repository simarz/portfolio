<script setup lang="ts">
// Add things to `items`. Put your files in frontend/public/fun/ and set src to '/fun/<file name>'.
//   image: a photo or screenshot, e.g. a Spotify Wrapped card          { kind: 'image', src: '/fun/wrapped.png', caption: '...' }
//   video: an .mp4 or .webm clip, e.g. a game highlight                 { kind: 'video', src: '/fun/clutch.mp4', caption: '...' }
//   embed: a YouTube or Spotify embed link (Share → Embed in either app) { kind: 'embed', src: 'https://www.youtube.com/embed/<id>', caption: '...' }
const items: { kind: 'image' | 'video' | 'embed'; src: string; caption: string }[] = [
  { kind: 'embed', src: 'https://open.spotify.com/embed/playlist/31awTAsBWPhe9MU4SX3H7w', caption: '💫' },
  { kind: 'embed', src: 'https://open.spotify.com/embed/playlist/2UAOPmolOuiRJOI1RavhT3', caption: '😌' },
  { kind: 'image', src: '/fun/knicks-celebration.webp', caption: '"knicks are your 2026 nba champions"' },
  { kind: 'image', src: '/fun/dune-sunset.webp', caption: 'turks and caicos' },
  { kind: 'image', src: '/fun/concert.webp', caption: 'young thug' },
  { kind: 'image', src: '/fun/late-night-fuel.webp', caption: '40k+ rewards points' },
  { kind: 'image', src: '/fun/nyc-night.webp', caption: 'nyc nights' },
  { kind: 'image', src: '/fun/fit-check.webp', caption: 'fit' },
  { kind: 'image', src: '/fun/the-crew.webp', caption: 'shoutout' },
  { kind: 'image', src: '/fun/wolfie.webp', caption: 'wolfie' },
]
</script>

<template>
  <section class="section" id="fun">
    <div class="container">
      <div class="shead reveal">
        <span class="shead__index">05</span>
        <h2 class="shead__title">Off the clock</h2>
        <span class="shead__rule"></span>
      </div>

      <p v-if="!items.length" class="fun__empty">
        Nothing here yet. Spotify Wrapped, game clips and photos are on the way.
      </p>
      <div v-else class="fun__grid">
        <figure v-for="it in items" :key="it.src" class="fun__item">
          <img v-if="it.kind === 'image'" :src="it.src" :alt="it.caption" loading="lazy" />
          <video v-else-if="it.kind === 'video'" :src="it.src" controls preload="metadata" playsinline></video>
          <iframe
            v-else
            :src="it.src"
            :title="it.caption"
            loading="lazy"
            allow="clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            allowfullscreen
          ></iframe>
          <figcaption>{{ it.caption }}</figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
