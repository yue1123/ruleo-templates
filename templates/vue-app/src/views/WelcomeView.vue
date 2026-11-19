<!--
  起始页：脚本、模板、样式都在这一个文件里（另有同名的 .test.ts），不依赖其他文件。
  开始写自己的页面时，删掉 WelcomeView.vue 和 WelcomeView.test.ts，再把 src/router/index.ts 里的路由改成你的页面。
-->

<script setup lang="ts">
import { ref } from 'vue'

// TODO: 团队文档站和 GitLab 仓库的地址确定后填在这里
const LINKS = {
  docs: '#',
  repository: '#',
}

const count = ref(0)

/* 图示：三块等轴测的平板，从下到上是团队规范、Vite、Vue */
const CENTER_X = 120
const HALF_WIDTH = 78
const HALF_HEIGHT = 45
const THICKNESS = 10
const PLATE_Y = { base: 216, vite: 136, vue: 56 }

/** 平板顶面（菱形）的四个角 */
function topFace(y: number): string {
  return [
    [CENTER_X, y - HALF_HEIGHT],
    [CENTER_X + HALF_WIDTH, y],
    [CENTER_X, y + HALF_HEIGHT],
    [CENTER_X - HALF_WIDTH, y],
  ].join(' ')
}

/** 平板左右两个侧面，给平板加上厚度 */
function sideFace(y: number, side: 'left' | 'right'): string {
  const edgeX = side === 'left' ? CENTER_X - HALF_WIDTH : CENTER_X + HALF_WIDTH
  return [
    [edgeX, y],
    [CENTER_X, y + HALF_HEIGHT],
    [CENTER_X, y + HALF_HEIGHT + THICKNESS],
    [edgeX, y + THICKNESS],
  ].join(' ')
}

/** 把平面上的内容贴到顶面：x 轴朝右上，y 轴朝右下；图标再转 45° 才是正的 */
function onTop(y: number): string {
  return `translate(${CENTER_X} ${y}) matrix(0.866 -0.5 0.866 0.5 0 0)`
}

/** 上下两块平板之间、左右两角的虚线 */
const GUIDES = [
  [PLATE_Y.vue, PLATE_Y.vite],
  [PLATE_Y.vite, PLATE_Y.base],
].flatMap(([from = 0, to = 0]) =>
  [CENTER_X - HALF_WIDTH, CENTER_X + HALF_WIDTH].map((x) => ({
    x,
    from: from + THICKNESS,
    to,
  })),
)
</script>

<template>
  <div class="welcome">
    <main class="hero">
      <svg class="graphic" viewBox="0 0 240 272" aria-hidden="true">
        <defs>
          <linearGradient id="welcome-vite-edge" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#5b21b6" />
            <stop offset="0.5" stop-color="#c084fc" />
            <stop offset="1" stop-color="#5b21b6" />
          </linearGradient>
          <linearGradient id="welcome-vue-edge" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stop-color="#1f7a57" />
            <stop offset="0.5" stop-color="#42b883" />
            <stop offset="1" stop-color="#1f7a57" />
          </linearGradient>
        </defs>

        <g class="guides">
          <line
            v-for="guide in GUIDES"
            :key="`${guide.x}-${guide.from}`"
            :x1="guide.x"
            :x2="guide.x"
            :y1="guide.from"
            :y2="guide.to"
          />
        </g>

        <!-- 最底层：团队统一的规范和工具 -->
        <g class="plate">
          <polygon class="side side--left" :points="sideFace(PLATE_Y.base, 'left')" />
          <polygon class="side side--right" :points="sideFace(PLATE_Y.base, 'right')" />
          <polygon class="top" :points="topFace(PLATE_Y.base)" />
          <g class="base-text" :transform="onTop(PLATE_Y.base)" text-anchor="middle">
            <text class="base-title" y="-15">团队规范</text>
            <text y="2">TypeScript pnpm</text>
            <text y="14">ESLint Stylelint</text>
            <text y="26">Vitest lefthook</text>
          </g>
        </g>

        <!-- 中间：Vite -->
        <g class="plate">
          <polygon
            class="side"
            fill="url(#welcome-vite-edge)"
            :points="sideFace(PLATE_Y.vite, 'left')"
          />
          <polygon
            class="side"
            fill="url(#welcome-vite-edge)"
            :points="sideFace(PLATE_Y.vite, 'right')"
          />
          <polygon class="top" :points="topFace(PLATE_Y.vite)" />
          <g :transform="`${onTop(PLATE_Y.vite)} rotate(45)`">
            <path class="vite-mark" d="M5 -22 -13 4h12l-4 20 18-28H1z" />
          </g>
        </g>

        <!-- 最上层：Vue -->
        <g class="plate">
          <polygon
            class="side"
            fill="url(#welcome-vue-edge)"
            :points="sideFace(PLATE_Y.vue, 'left')"
          />
          <polygon
            class="side"
            fill="url(#welcome-vue-edge)"
            :points="sideFace(PLATE_Y.vue, 'right')"
          />
          <polygon class="top" :points="topFace(PLATE_Y.vue)" />
          <g :transform="`${onTop(PLATE_Y.vue)} rotate(45)`">
            <path class="vue-outer" d="M-24 -18h11L0 4l13-22h11L0 22z" />
            <path class="vue-inner" d="M-13 -18h6L0 -6l7-12h6L0 4z" />
          </g>
        </g>
      </svg>

      <h1 class="title">开始开发</h1>
      <p class="hint">编辑 <code>src/views/WelcomeView.vue</code> 并保存，页面会立即更新</p>
      <button type="button" class="counter" @click="count += 1">点击次数 {{ count }}</button>
    </main>

    <footer class="footer">
      <section class="column">
        <svg class="column-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
          <path d="M4 21V5M8 7h6M8 11h6" />
        </svg>
        <h2>文档</h2>
        <p>团队规范、工具用法和常见问题</p>
        <div class="chips">
          <a class="chip" :href="LINKS.docs" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
            </svg>
            团队文档
          </a>
          <a class="chip" href="https://vuejs.org/" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path class="chip-vue" d="M2 4h4l6 10 6-10h4L12 21z" />
            </svg>
            Vue 文档
          </a>
        </div>
      </section>

      <section class="column">
        <svg class="column-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="6" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="8" r="2" />
          <path d="M6 8v8M18 10c0 4-6 3-11 6" />
        </svg>
        <h2>代码仓库</h2>
        <p>模板和共享配置的源码，问题和建议也提在这里</p>
        <div class="chips">
          <a class="chip" :href="LINKS.repository" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="6" cy="6" r="2" />
              <circle cx="6" cy="18" r="2" />
              <path d="M6 8v8" />
            </svg>
            GitLab 仓库
          </a>
        </div>
      </section>
    </footer>
  </div>
</template>

<!-- 只给起始页用的全局样式：删掉本文件后随之消失 -->
<style>
body {
  margin: 0;
}
</style>

<style scoped>
.welcome {
  --text: #08060d;
  --heading: #08060d;
  --muted: #6b6375;
  --background: #ffffff;
  --border: #e5e4e7;
  --chip: #f4f3f6;
  --code: #f4f3f6;
  --accent: #2f9e6e;
  --accent-soft: rgb(66 184 131 / 14%);
  --plate-top: #ffffff;
  --plate-edge: #c9c6cf;
  --plate-side-left: #e6e4ea;
  --plate-side-right: #d6d3db;
  --plate-text: #3f3a48;
  --guide: #b4b0bb;

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  line-height: 1.5;
  color: var(--text);
  background: var(--background);
}

@media (prefers-color-scheme: dark) {
  .welcome {
    --text: #9ca3af;
    --heading: #f3f4f6;
    --muted: #9ca3af;
    --background: #16171d;
    --border: #2e303a;
    --chip: #1f2028;
    --code: #1f2028;
    --accent: #42b883;
    --accent-soft: rgb(66 184 131 / 16%);
    --plate-top: #1d1e25;
    --plate-edge: #4a4c57;
    --plate-side-left: #2a2c35;
    --plate-side-right: #23242c;
    --plate-text: #c9cdd4;
    --guide: #4a4c57;
  }
}

/* 上半部分 */

.hero {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  padding: 4rem 1.5rem;
  text-align: center;
}

.graphic {
  width: 15rem;
  height: auto;
  margin-bottom: 1.5rem;
  overflow: visible;
}

.guides line {
  stroke: var(--guide);
  stroke-dasharray: 2 3;
  stroke-width: 0.8;
}

.top {
  fill: var(--plate-top);
  stroke: var(--plate-edge);
  stroke-width: 0.8;
}

.side--left {
  fill: var(--plate-side-left);
}

.side--right {
  fill: var(--plate-side-right);
}

.base-text {
  font-family: ui-monospace, sfmono-regular, menlo, consolas, monospace;
  font-size: 7.2px;
  fill: var(--plate-text);
}

.base-title {
  font-family:
    system-ui,
    -apple-system,
    'PingFang SC',
    sans-serif;
  font-size: 10.5px;
  font-weight: 600;
}

.vite-mark {
  fill: #a855f7;
}

.vue-outer {
  fill: #42b883;
}

.vue-inner {
  fill: #35495e;
}

.title {
  margin: 0;
  font-size: clamp(2.5rem, 7vw, 3.5rem);
  font-weight: 500;
  line-height: 1.1;
  color: var(--heading);
  letter-spacing: -0.02em;
}

.hint {
  margin: 0;
  color: var(--muted);
}

code,
.counter {
  font-family: ui-monospace, sfmono-regular, menlo, consolas, monospace;
}

code {
  padding: 0.15rem 0.4rem;
  font-size: 0.875em;
  color: var(--heading);
  background: var(--code);
  border-radius: 4px;
}

.counter {
  padding: 0.35rem 0.8rem;
  margin-top: 0.5rem;
  font-size: 0.95rem;
  color: var(--accent);
  cursor: pointer;
  background: var(--accent-soft);
  border: 1px solid transparent;
  border-radius: 6px;
}

.counter:hover {
  border-color: var(--accent);
}

/* 底部 */

.footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-top: 1px solid var(--border);
}

.column {
  padding: 2rem 1.5rem 2.5rem;
  text-align: left;
}

.column + .column {
  border-left: 1px solid var(--border);
}

.column-icon {
  width: 1.4rem;
  height: 1.4rem;
  fill: none;
  stroke: var(--accent);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
}

.column h2 {
  margin: 1rem 0 0.25rem;
  font-size: 1.4rem;
  font-weight: 500;
  color: var(--heading);
}

.column p {
  margin: 0;
  color: var(--muted);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.chip {
  display: inline-flex;
  gap: 0.5rem;
  align-items: center;
  padding: 0.45rem 0.8rem;
  color: var(--heading);
  text-decoration: none;
  background: var(--chip);
  border: 1px solid transparent;
  border-radius: 6px;
}

.chip:hover {
  border-color: var(--border);
}

.chip svg {
  width: 1rem;
  height: 1rem;
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.chip .chip-vue {
  fill: #42b883;
  stroke: none;
}

.counter:focus-visible,
.chip:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (width <= 720px) {
  .footer {
    grid-template-columns: 1fr;
  }

  .column + .column {
    border-top: 1px solid var(--border);
    border-left: none;
  }
}
</style>
