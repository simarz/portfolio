<script setup lang="ts">
import { funItems as items } from '../fun'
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
