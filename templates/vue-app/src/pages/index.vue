<!--
  起始页（路由 /）：脚本、模板、样式都在这一个文件里（另有同名的 .test.ts），文案在 src/locales/ 的 home 下。
  路由按 src/pages/ 的目录结构自动生成，这个文件就是首页：开始写自己的首页时直接改写它和 index.test.ts，
  其他页面在 src/pages/ 下按访问路径新建（见 AGENTS.md「页面和路由」）。
-->

<script setup lang="ts">
import { ref } from 'vue'
import { I18nT, useI18n } from 'vue-i18n'

const { t } = useI18n()

// TODO: 团队文档站和 GitLab 仓库的地址确定后填在这里
const LINKS = {
  docs: '#',
  repository: '#',
}

/** 图示从下到上：pnpm 的橙色过渡到 Vite 的紫色，再到 Vue 的绿色。只是装饰，鼠标移上去时稍微展开 */
const PLATE_COLORS = ['#f69220', '#d667b4', '#9a5cf6', '#6e8cbf', '#42b883']

const count = ref(0)
</script>

<template>
  <div class="welcome">
    <main class="hero">
      <div class="graphic" aria-hidden="true">
        <div class="stack">
          <span
            v-for="(color, index) in PLATE_COLORS"
            :key="color"
            class="plate"
            :style="{ '--depth': index, '--color': color }"
          />
        </div>
      </div>

      <h1 class="title">{{ t('home.title') }}</h1>
      <!-- 文案里夹着标签时用 I18nT：{file} 换成下面的插槽。scope="global"：文案都在全局的 src/locales/ 里 -->
      <I18nT keypath="home.hint" tag="p" class="hint" scope="global">
        <template #file><code>src/pages/index.vue</code></template>
      </I18nT>
      <button type="button" class="counter" @click="count += 1">
        {{ t('home.counter', { count }) }}
      </button>
    </main>

    <nav class="cards" :aria-label="t('home.links')">
      <a class="card" :href="LINKS.docs" target="_blank" rel="noopener noreferrer">
        <svg class="card-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
          <path d="M4 21V5M8 7h6M8 11h6" />
        </svg>
        <span class="card-title">{{ t('home.docs.title') }}</span>
        <span class="card-text">{{ t('home.docs.text') }}</span>
      </a>
      <a class="card" :href="LINKS.repository" target="_blank" rel="noopener noreferrer">
        <svg class="card-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="6" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="8" r="2" />
          <path d="M6 8v8M18 10c0 4-6 3-11 6" />
        </svg>
        <span class="card-title">{{ t('home.repository.title') }}</span>
        <span class="card-text">{{ t('home.repository.text') }}</span>
      </a>
    </nav>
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
  --muted: #6b6375;
  --background: #ffffff;
  --surface: #f7f6f9;
  --border: #e5e4e7;
  --accent: #2f9e6e;
  --accent-soft: rgb(66 184 131 / 14%);
  --glow: 0.5;

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 0 1.5rem 2.5rem;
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
    --text: #f3f4f6;
    --muted: #9ca3af;
    --background: #16171d;
    --surface: #1d1e25;
    --border: #2e303a;
    --accent: #42b883;
    --accent-soft: rgb(66 184 131 / 16%);
    --glow: 0.65;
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
  padding: 4rem 0 3rem;
  text-align: center;
}

.graphic {
  position: relative;
  display: grid;
  place-items: center;
  width: 12rem;
  height: 11rem;
  margin-bottom: 1rem;
  isolation: isolate;
  perspective: 900px;
}

.graphic::before {
  /* 平板周围淡淡的光晕，颜色和平板一样从下到上是 pnpm、Vite、Vue */
  position: absolute;
  inset: -15% -25% -10%;
  z-index: -1;
  content: '';
  background:
    radial-gradient(circle at 50% 30%, rgb(66 184 131 / 55%), transparent 55%),
    radial-gradient(circle at 35% 60%, rgb(154 92 246 / 45%), transparent 55%),
    radial-gradient(circle at 60% 85%, rgb(246 146 32 / 45%), transparent 55%);
  filter: blur(32px);
  opacity: var(--glow);
}

.stack {
  --gap: 16px;

  position: relative;
  width: 7.5rem;
  height: 7.5rem;
  transform: translateY(1.75rem) rotateX(58deg) rotateZ(-45deg);
  transform-style: preserve-3d;
}

.graphic:hover .stack {
  --gap: 26px;
}

.plate {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--color) 55%, transparent);
  border: 1px solid color-mix(in srgb, var(--color) 85%, transparent);
  border-radius: 12px;
  transform: translateZ(calc(var(--depth) * var(--gap)));
}

.plate:last-child {
  background: var(--color);
  box-shadow: 0 18px 36px -10px color-mix(in srgb, var(--color) 70%, transparent);
}

.title {
  margin: 0;
  font-size: clamp(2.5rem, 7vw, 3.5rem);
  font-weight: 500;
  line-height: 1.1;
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
  color: var(--text);
  background: var(--surface);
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

/* 底部的两张卡片 */

.cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  width: 100%;
  max-width: 44rem;
  margin: 0 auto;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.25rem 1.5rem;
  color: inherit;
  text-decoration: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.card:hover {
  border-color: var(--accent);
}

.card-icon {
  width: 1.4rem;
  height: 1.4rem;
  margin-bottom: 0.5rem;
  fill: none;
  stroke: var(--accent);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
}

.card-title {
  font-size: 1.1rem;
  font-weight: 500;
}

.card-text {
  font-size: 0.9rem;
  color: var(--muted);
}

.counter:focus-visible,
.card:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

@media (width <= 640px) {
  .cards {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .plate {
    transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  .card {
    transition: border-color 0.2s;
  }
}
</style>
