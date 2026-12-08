<script setup lang="ts">
// Pointer glow: track the cursor's horizontal position as a percentage so the
// radial highlight on each card follows the mouse (matches the design).
function onMove(e: PointerEvent) {
  const card = e.currentTarget as HTMLElement
  const r = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
}
</script>

<template>
  <section class="section" id="projects">
    <div class="container">
      <div class="shead reveal">
        <span class="shead__index">03</span>
        <h2 class="shead__title">Things I've built</h2>
        <span class="shead__rule"></span>
      </div>

      <div class="projects__grid">

        <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="https://github.com/CyberKoyo/WorkToday" target="_blank" rel="noopener">GitHub ↗</a>
              <span class="card__idx">PROJ_06</span>
            </div>
          </div>
          <h3 class="card__title">WorkToday</h3>
          <p class="card__tagline">A Chrome &amp; Firefox extension that autofills job applications from a reviewed resume profile and logs every one.</p>
          <ul class="card__points">
            <li>Autofills applications on Workday, Greenhouse, iCIMS, Lever, Ashby, SuccessFactors, Oracle Recruiting Cloud and 20+ other applicant tracking systems, with a toolbar fallback for any other site.</li>
            <li>Maps arbitrary form labels to resume profile keys with a Cloudflare Worker running Llama 3.1 8B on Workers AI, sharing a typed request/response contract with the extension.</li>
            <li>Everything else runs in the browser: Gemini or Claude calls go out with the user's own key, and application logs optionally sync to Google Sheets.</li>
            <li>A "job loop" mode works through a job board's Apply buttons and pauses after 25 jobs; nothing is submitted unless the user opts in.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">TypeScript</span><span class="chip">WXT</span><span class="chip">Cloudflare Workers</span><span class="chip">Workers AI</span><span class="chip">Gemini API</span><span class="chip">Claude API</span><span class="chip">Google Sheets API</span>
          </div>
        </article>

        <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h14M17 5h-5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h5" /><g fill="currentColor"><circle cx="19" cy="5" r="2" /><circle cx="19" cy="12" r="2" /><circle cx="19" cy="19" r="2" /></g></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="https://github.com/simarz/espn_fantasy_mcp" target="_blank" rel="noopener">GitHub ↗</a>
              <span class="card__idx">PROJ_05</span>
            </div>
          </div>
          <h3 class="card__title">ESPN Fantasy MCP</h3>
          <p class="card__tagline">An MCP server that lets Claude read and advise on an ESPN fantasy basketball points league.</p>
          <ul class="card__points">
            <li>Exposes seven read-only tools to Claude: roster, matchup, weekly schedule, games-left comparison, free-agent search, player lookup, and streaming suggestions.</li>
            <li>Streaming suggestions never drop your top 6 players, and the server never changes your roster or lineup.</li>
            <li>Installs as a Claude Desktop extension (.mcpb), via <code>claude mcp add</code> for Claude Code, or as a single-user Render deployment for the Claude mobile app.</li>
            <li>Supports private leagues through ESPN session cookies that are sent only to ESPN.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">Python</span><span class="chip">MCP</span><span class="chip">Claude</span><span class="chip">ESPN API</span><span class="chip">Render</span>
          </div>
        </article>

        <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 3v18" /><path d="M3 12h18" /><path d="M5.64 5.64A12.7 12.7 0 0 1 12 12a12.7 12.7 0 0 1-6.36 6.36" /><path d="M18.36 5.64A12.7 12.7 0 0 0 12 12a12.7 12.7 0 0 0 6.36 6.36" /></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="https://github.com/simarz/HoopPulse" target="_blank" rel="noopener">GitHub ↗</a>
              <span class="card__idx">PROJ_04</span>
            </div>
          </div>
          <h3 class="card__title">HoopPulse</h3>
          <p class="card__tagline">A full-stack NBA analytics dashboard with live scores, player &amp; team stats, and data-backed betting prop picks.</p>
          <ul class="card__points">
            <li>Built a full-stack NBA analytics dashboard, a React 19 + TypeScript front end (Vite, TanStack Query, React Router) on a Python (FastAPI) back end. Streams live play-by-play over WebSockets with win-probability updates, alongside league-wide player/team stats and betting prop recommendations.</li>
            <li>Engineered a prop recommendation engine that scores each player line by how often the player cleared it across their last 5 games, fanning out the per-player game-log lookups concurrently with asyncio and a bounded semaphore to stay within NBA API limits.</li>
            <li>Aggregates two live third-party feeds stats.nba.com (via nba_api) and The Odds API offloading their blocking calls to worker threads so they never stall the async event loop.</li>
            <li>Cut repeat latency with a thread-safe, disk-backed cache (atomic writes, tiered TTLs: 30 min for stats, 5 min for odds) and background cache-warming on startup, so the first visitor after a restart still hits warm data.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">Python</span><span class="chip">FastAPI</span><span class="chip">React 19</span><span class="chip">TypeScript</span><span class="chip">Vite</span><span class="chip">TanStack Query</span><span class="chip">WebSockets</span><span class="chip">NBA API</span>
          </div>
        </article>

        <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18" /><path d="M6.5 6.5h.01M9 6.5h.01" /></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="https://github.com/simarz/portfolio" target="_blank" rel="noopener">GitHub ↗</a>
              <span class="card__idx">PROJ_03</span>
            </div>
          </div>
          <h3 class="card__title">This Website</h3>
          <p class="card__tagline">A Minecraft-style portfolio with a walkable 3D world, served from a single Rust binary: the site you're on now.</p>
          <ul class="card__points">
            <li>Built a Vue 3 + TypeScript front end and a Rust (Axum) back end that serves both the single-page app and a JSON API from one statically linked binary.</li>
            <li>Generated a seeded 3D block world in Three.js as the main menu that visitors can walk around in first person, with collision physics, day and night modes, Xbox controller support, and an original piano soundtrack synthesized live with the Web Audio API.</li>
            <li>Shipped a contact form that emails each message through the Resend API and blocks spam with a honeypot field and a per-IP rate limiter.</li>
            <li>Set up CI/CD with GitHub Actions: every push to main runs the backend tests, builds, and deploys to AWS EC2 over SSH, rolling back automatically if the health check fails. Served behind Caddy with automatic HTTPS and Cloudflare DNS.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">Rust</span><span class="chip">Axum</span><span class="chip">Vue 3</span><span class="chip">TypeScript</span><span class="chip">Three.js</span><span class="chip">Web Audio API</span><span class="chip">GitHub Actions</span><span class="chip">AWS EC2</span><span class="chip">Caddy</span>
          </div>
        </article>
         <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4 17 6-6-6-6" /><path d="M12 19h8" /></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="https://github.com/simarz/founder-outreach-agent" target="_blank" rel="noopener">GitHub ↗</a>
              <span class="card__idx">PROJ_02</span>
            </div>
          </div>
          <h3 class="card__title">Founder Follow-up Agent</h3>
          <p class="card__tagline">A zero-touch daily agent that tracks outreach and follow-ups from your inbox.</p>
          <ul class="card__points">
            <li>Automated a manual outreach-tracking workflow into a zero-touch daily process, eliminating all manual logging of sent emails and follow-ups.</li>
            <li>Scans Gmail threads via the Gmail API, extracts contact and timestamp metadata, and persists state programmatically.</li>
            <li>Runs unattended in the cloud at ~$0 infra cost (Azure free grant) via a timer-triggered serverless function with state in Blob Storage.</li>
            <li>Reply detection keys off the most recent sent message, auto-resetting the 7-day reminder window to avoid false flags.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">Python</span><span class="chip">Azure Functions</span><span class="chip">Gmail API</span><span class="chip">OAuth 2.0</span><span class="chip">Blob Storage</span>
          </div>
        </article>
        <article class="card reveal" @pointermove="onMove">
          <div class="card__top">
            <div class="card__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M14 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0" /><path d="M7.5 16.5c4.5 1.5 7.5 0 9-.5" /><path d="M16 18a14 14 0 0 0 2.4-9 7 7 0 0 0-3.4-1.7l-.7 1.4a12 12 0 0 0-4.6 0L9 7.3A7 7 0 0 0 5.6 9 14 14 0 0 0 8 18l.9-1.3" /></svg>
            </div>
            <div class="card__links">
              <a class="card__link" href="#" title="GitHub not available" aria-label="GitHub not available" @click.prevent>GitHub not available</a>
              <span class="card__idx">PROJ_01</span>
            </div>
          </div>
          <h3 class="card__title">Discord Bot</h3>
          <p class="card__tagline">A moderation, entertainment, and polling bot running in 200+ communities.</p>
          <ul class="card__points">
            <li>Built a Python Discord bot used in 200+ communities for moderation, entertainment, and polling — verified by Discord.</li>
          </ul>
          <div class="card__stack">
            <span class="chip">Python</span><span class="chip">discord.py</span><span class="chip">Git</span>
          </div>
        </article>

        
      </div>
    </div>
  </section>
</template>
