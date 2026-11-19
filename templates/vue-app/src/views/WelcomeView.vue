<!--
  起始页：脚本、模板、样式都在这一个文件里（另有同名的 .test.ts），不依赖其他文件。
  开始写自己的页面时，删掉 WelcomeView.vue 和 WelcomeView.test.ts，再把 src/router/index.ts 里的路由改成你的页面。
-->

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

/** 本项目的分层，从上到下；上层可以依赖下层，反过来不行（由 pnpm depcheck 检查） */
const LAYERS = [
  { name: 'router', path: 'src/router/', role: '路由表' },
  { name: 'views', path: 'src/views/', role: '页面，组合组件和逻辑' },
  { name: 'components', path: 'src/components/', role: '可复用组件，数据从 props 传入' },
  { name: 'composables', path: 'src/composables/', role: '业务逻辑' },
  { name: 'stores', path: 'src/stores/', role: '客户端 UI 状态' },
  { name: 'api', path: 'src/api/', role: '请求和数据转换' },
  { name: 'types / utils', path: 'src/types/、src/utils/', role: '类型和纯函数' },
] as const

const FILE = 'src/views/WelcomeView.vue'

const selectedIndex = ref(1)
const selected = computed(() => LAYERS[selectedIndex.value] ?? LAYERS[0])

/** 选中的层抬起一格，它上面的层再抬一格，选中的层上下都留出空隙 */
function liftOf(index: number): number {
  if (index < selectedIndex.value) return 2
  return index === selectedIndex.value ? 1 : 0
}

const isSpread = ref(false)
const isReady = ref(false)
const tilt = ref({ x: 0, y: 0 })

function handlePointerMove(event: PointerEvent): void {
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  tilt.value = {
    x: (event.clientY - bounds.top) / bounds.height - 0.5,
    y: (event.clientX - bounds.left) / bounds.width - 0.5,
  }
}

function handlePointerLeave(): void {
  tilt.value = { x: 0, y: 0 }
  isSpread.value = false
}

const isCopied = ref(false)
const copiedTimer: { id?: ReturnType<typeof setTimeout> } = {}

async function copyFile(): Promise<void> {
  try {
    await navigator.clipboard.writeText(FILE)
  } catch {
    return
  }
  isCopied.value = true
  clearTimeout(copiedTimer.id)
  copiedTimer.id = setTimeout(() => {
    isCopied.value = false
  }, 1600)
}

onMounted(() => {
  // 稍等一下再展开，层叠起来的过程才有过渡。不用 requestAnimationFrame：页面在后台标签页里打开时它不会执行，平板会一直叠在一起
  setTimeout(() => {
    isReady.value = true
  }, 80)
})

onBeforeUnmount(() => clearTimeout(copiedTimer.id))
</script>

<template>
  <main class="welcome">
    <div
      class="scene"
      :class="{ 'is-spread': isSpread, 'is-ready': isReady }"
      :style="{ '--tilt-x': tilt.x, '--tilt-y': tilt.y }"
      @pointerenter="isSpread = true"
      @pointermove="handlePointerMove"
      @pointerleave="handlePointerLeave"
    >
      <div class="stack">
        <button
          v-for="(layer, index) in LAYERS"
          :key="layer.name"
          type="button"
          class="plate"
          :class="{ 'is-selected': index === selectedIndex }"
          :style="{
            '--depth': LAYERS.length - 1 - index,
            '--lift': liftOf(index),
            '--hue': 235 - index * 13,
          }"
          :aria-label="`${layer.name}：${layer.role}`"
          :aria-pressed="index === selectedIndex"
          @click="selectedIndex = index"
          @focus="selectedIndex = index"
        />
      </div>
    </div>

    <section class="copy">
      <h1 class="title">一切就绪</h1>
      <p class="lead">从这个文件开始改：</p>
      <button type="button" class="file" @click="copyFile">
        <code>{{ FILE }}</code>
        <span class="file-state" aria-live="polite">{{ isCopied ? '已复制' : '复制' }}</span>
      </button>

      <div class="detail" aria-live="polite">
        <p class="detail-name">{{ selected.name }}</p>
        <p class="detail-path">{{ selected.path }}</p>
        <p class="detail-role">{{ selected.role }}</p>
      </div>
      <p class="note">点选这些层看看各放什么。上层可以依赖下层，反过来不行。</p>
    </section>
  </main>
</template>

<!-- 只给起始页用的全局样式：删掉本文件后随之消失 -->
<style>
body {
  margin: 0;
}
</style>

<style scoped>
.welcome {
  --ink: #18202b;
  --muted: #6b7684;
  --base: #eceff3;
  --line: rgb(24 32 43 / 12%);
  --plate-light: 80%;
  --plate-alpha: 72%;
  --mono: ui-monospace, sfmono-regular, menlo, consolas, monospace;
  box-sizing: border-box;

  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  gap: clamp(2rem, 6vw, 6rem);
  align-items: center;
  min-height: 100vh;
  padding: clamp(2rem, 6vw, 6rem);
  font-family:
    system-ui,
    -apple-system,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  color: var(--ink);
  background: var(--base);
}

@media (prefers-color-scheme: dark) {
  .welcome {
    --ink: #e8ecf1;
    --muted: #8b95a3;
    --base: #12161c;
    --line: rgb(232 236 241 / 14%);
    --plate-light: 34%;
    --plate-alpha: 70%;
  }
}

/* 层叠的平板 */

.scene {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  perspective: 1400px;
}

.stack {
  --gap: 0px;

  position: relative;
  width: min(15rem, 55vw);
  aspect-ratio: 1;
  transform: rotateX(calc(58deg - var(--tilt-x) * 12deg))
    rotateZ(calc(-45deg + var(--tilt-y) * 14deg));
  transform-style: preserve-3d;
}

.is-ready .stack {
  --gap: 16px;
}

.is-ready.is-spread .stack {
  --gap: 34px;
}

.plate {
  position: absolute;
  inset: 0;
  padding: 0;
  cursor: pointer;
  background: hsl(var(--hue) 55% var(--plate-light) / var(--plate-alpha));
  border: 1px solid hsl(var(--hue) 55% 50% / 70%);
  border-radius: 14px;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 25%) inset;
  transform: translateZ(calc(var(--depth) * var(--gap) + var(--lift) * 18px));
}

.plate:hover {
  border-color: hsl(var(--hue) 60% 50%);
}

.plate.is-selected {
  background: hsl(var(--hue) 62% 52%);
  border-color: hsl(var(--hue) 62% 45%);
  box-shadow: 0 24px 40px -12px hsl(var(--hue) 60% 40% / 55%);
}

.plate:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 4px;
}

/* 文字 */

.copy {
  max-width: 30rem;
}

.title {
  margin: 0 0 1.25rem;
  font-size: clamp(2.75rem, 7vw, 5rem);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.03em;
}

.lead {
  margin: 0 0 0.75rem;
  font-size: 1.125rem;
  color: var(--muted);
}

.file {
  display: inline-flex;
  gap: 0.6rem;
  align-items: baseline;
  max-width: 100%;
  padding: 0.5rem 0.85rem;
  font: inherit;
  color: var(--ink);
  cursor: pointer;
  background: transparent;
  border: 1px solid var(--line);
  border-radius: 8px;
}

.file code {
  font-family: var(--mono);
  font-size: 0.9em;
}

.file-state {
  font-size: 0.75em;
  color: var(--muted);
}

.file:hover {
  border-color: var(--ink);
}

.file:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 3px;
}

.detail {
  padding-top: 1.5rem;
  margin-top: 3rem;
  border-top: 1px solid var(--line);
}

.detail-name {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.detail-path {
  margin: 0.25rem 0 0;
  font-family: var(--mono);
  font-size: 0.875rem;
  color: var(--muted);
}

.detail-role {
  margin: 0.75rem 0 0;
}

.note {
  margin: 2rem 0 0;
  font-size: 0.8125rem;
  color: var(--muted);
}

/* 触屏没有悬停：平板默认展开，每一层都点得到 */
@media (hover: none) {
  .is-ready .stack {
    --gap: 34px;
  }
}

@media (width <= 720px) {
  .welcome {
    grid-template-columns: 1fr;
    gap: 1rem;
    align-content: start;
  }

  /* 平板向上展开，底部对齐才不会被顶出屏幕 */
  .scene {
    box-sizing: border-box;
    place-items: end center;
    height: 25rem;
    aspect-ratio: auto;
    padding-bottom: 2.5rem;
  }

  .stack {
    width: min(11rem, 46vw);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .stack {
    transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  .plate {
    transition:
      transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1),
      background 0.3s,
      border-color 0.3s,
      box-shadow 0.3s;
  }
}
</style>
