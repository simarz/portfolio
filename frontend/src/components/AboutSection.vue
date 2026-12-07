<script setup lang="ts">
const emit = defineEmits<{ go: [page: 'experience' | 'fun'] }>()
const groups = [
  { label: 'Languages', items: ['Rust', 'C++', 'Python', 'Java', 'TypeScript', 'JavaScript', 'HTML', 'CSS'] },
  { label: 'Frameworks', items: ['React.js', 'Vue.js', 'Node.js', 'FastAPI', 'Axum', 'SCSS'] },
  {
    label: 'Tools & Tech',
    items: ['Claude AI', 'Git / GitHub', 'Microsoft Azure', 'AWS', 'Cloudflare', 'REST APIs', 'OpenAPI/Swagger'],
  },
]
</script>

<template>
  <section class="section section--first" id="about">
    <div class="container">
      <div class="shead reveal">
        <span class="shead__index">01</span>
        <h2 class="shead__title">A bit about me</h2>
        <span class="shead__rule"></span>
      </div>

      <div class="about__grid">
        <div class="about__text reveal">
          <p class="about__p">
            I'm Gursimar, a Computer Science student at Stony Brook University who builds AI that
            takes the repetitive work off people's plates.
          </p>
          <p class="about__p">
            At Waresport I built a pipeline that reads 2,500+ news articles to find new youth sports clubs,
            and an AI phone receptionist that answers parents' questions and takes messages for staff.
          </p>
          <p class="about__p">
            On my own time I build agents and tools like a Gmail follow-up agent for founder outreach,
            an ESPN fantasy basketball MCP server, and this Minecraft-based portfolio.
          </p>
          <p class="about__p">
            Off the keyboard I play basketball at least once a week, and I still think like as if I'm in a game:
            every problem is a level with a trick to find.
          </p>
          <div class="quick_links">
          
          
        </div>
          <div class="about__actions">
            <a class="btn" href="https://linkedin.com/in/gursimargill" target="_blank" rel="noopener">LinkedIn ↗</a>
            <a class="btn" href="https://github.com/simarz" target="_blank" rel="noopener">GitHub ↗</a>
            <button type="button" class="btn" @click="emit('go', 'experience')">Experience →</button>
            <button type="button" class="btn" @click="emit('go', 'fun')">Fun Stuff →</button>

          </div>
        </div>
        
        <aside class="spec" aria-hidden="true">
          <div class="spec__bar">
            <span class="spec__lights"><i></i><i></i><i></i></span>
            gursimar@portfolio: ~ $ whoami
          </div>
          <div class="spec__body">
            <div class="spec__row"><span class="spec__k">name</span><span class="spec__v">Gursimar Gill</span></div>
            <div class="spec__row"><span class="spec__k">school</span><span class="spec__v">Stony Brook University</span></div>
            <div class="spec__row"><span class="spec__k">focus</span><span class="spec__v">AI/<span class="accent">Machine Learning</span></span></div>
            <div class="spec__sep"></div>
            <div class="spec__row"><span class="spec__k">grad</span><span class="spec__v">May 2028 · GPA <span class="accent">3.84</span></span></div>
          </div>
        </aside>
      </div>

      <h3 class="about__sub reveal">Tools I work with</h3>
      <div class="skills__grid reveal">
        <div v-for="g in groups" :key="g.label" class="skillcol">
          <p class="skillcol__label">
            {{ g.label }} <i>// {{ String(g.items.length).padStart(2, '0') }}</i>
          </p>
          <div class="skillcol__items">
            <span v-for="item in g.items" :key="item" class="tag">{{ item }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
