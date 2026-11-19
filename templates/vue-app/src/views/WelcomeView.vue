<!--
  起始页：脚本、模板、样式都在这一个文件里（另有同名的 .test.ts），不依赖其他文件。
  开始写自己的页面时，删掉 WelcomeView.vue 和 WelcomeView.test.ts，再把 src/router/index.ts 里的路由改成你的页面。
-->

<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)

const commands = [
  { name: 'pnpm dev', description: '启动开发服务器' },
  { name: 'pnpm verify', description: '类型检查、lint、样式检查、依赖检查和测试' },
  { name: 'pnpm lint:fix', description: '自动修复 import 排序等可修复的问题' },
]

const links = [
  { title: 'Vue', description: '组件、响应式和组合式 API', href: 'https://vuejs.org/' },
  { title: 'Vite', description: '开发服务器和构建', href: 'https://vite.dev/' },
  { title: 'Vue Router', description: '路由表在 src/router/', href: 'https://router.vuejs.org/' },
  { title: 'Pinia', description: '只放客户端 UI 状态', href: 'https://pinia.vuejs.org/' },
]
</script>

<template>
  <main class="welcome">
    <section class="hero">
      <svg class="logo" viewBox="0 0 64 64" aria-hidden="true">
        <path class="logo-layer logo-layer--bottom" d="M32 40 6 27v10l26 13 26-13V27z" />
        <path class="logo-layer logo-layer--middle" d="M32 30 6 17v10l26 13 26-13V17z" />
        <path class="logo-layer logo-layer--top" d="M32 4 6 17l26 13 26-13z" />
      </svg>
      <h1 class="title">项目已就绪</h1>
      <p class="subtitle">
        Vue + Vite，带上了团队统一的 TypeScript、lint、样式检查、依赖检查、Git hooks 和测试配置。
      </p>
      <button type="button" class="counter" @click="count += 1">点击次数：{{ count }}</button>
      <p class="hint">编辑 <code>src/views/WelcomeView.vue</code>，保存后页面会自动更新。</p>
    </section>

    <section class="panel" aria-labelledby="commands-title">
      <h2 id="commands-title" class="panel-title">常用命令</h2>
      <ul class="commands">
        <li v-for="command in commands" :key="command.name" class="command">
          <code>{{ command.name }}</code>
          <span>{{ command.description }}</span>
        </li>
      </ul>
    </section>

    <nav class="links" aria-label="文档">
      <a
        v-for="link in links"
        :key="link.title"
        class="link"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        <strong>{{ link.title }}</strong>
        <span>{{ link.description }}</span>
      </a>
    </nav>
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
  --text: #1f2328;
  --muted: #59636e;
  --surface: #ffffff;
  --border: #d8dee4;
  --accent: #42b883;
  --accent-strong: #2f9e6e;
  --accent-soft: rgb(66 184 131 / 12%);
  box-sizing: border-box;

  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
  min-height: 100vh;
  padding: 4rem 1.5rem;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  line-height: 1.6;
  color: var(--text);
  background: radial-gradient(circle at 50% 0%, var(--accent-soft), transparent 60%), #f6f8fa;
}

@media (prefers-color-scheme: dark) {
  .welcome {
    --text: #e6edf3;
    --muted: #9198a1;
    --surface: #151b23;
    --border: #3d444d;
    --accent-soft: rgb(66 184 131 / 18%);

    background: radial-gradient(circle at 50% 0%, var(--accent-soft), transparent 60%), #0d1117;
  }
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  max-width: 40rem;
  text-align: center;
}

.logo {
  width: 5rem;
  height: 5rem;
  filter: drop-shadow(0 8px 24px rgb(66 184 131 / 35%));
}

.logo-layer--top {
  fill: var(--accent);
}

.logo-layer--middle {
  opacity: 0.75;
  fill: var(--accent-strong);
}

.logo-layer--bottom {
  opacity: 0.6;
  fill: #35495e;
}

.title {
  margin: 0;
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1.2;
}

.subtitle {
  margin: 0;
  color: var(--muted);
}

.counter {
  padding: 0.6rem 1.4rem;
  font: inherit;
  font-weight: 600;
  color: #ffffff;
  cursor: pointer;
  background: var(--accent);
  border: none;
  border-radius: 999px;
}

.counter:hover {
  background: var(--accent-strong);
}

.counter:focus-visible,
.link:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.hint {
  margin: 0;
  font-size: 0.9rem;
  color: var(--muted);
}

code {
  padding: 0.1rem 0.4rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.875em;
  background: var(--accent-soft);
  border-radius: 4px;
}

.panel {
  box-sizing: border-box;
  width: 100%;
  max-width: 40rem;
  padding: 1.25rem 1.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.panel-title {
  margin: 0 0 0.75rem;
  font-size: 1rem;
}

.commands {
  display: grid;
  gap: 0.5rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.command {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  align-items: baseline;
  color: var(--muted);
}

.command code {
  color: var(--text);
}

.links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1rem;
  width: 100%;
  max-width: 40rem;
}

.link {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1rem;
  color: inherit;
  text-decoration: none;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}

.link span {
  font-size: 0.85rem;
  color: var(--muted);
}

.link:hover {
  border-color: var(--accent);
}

@media (prefers-reduced-motion: no-preference) {
  .counter {
    transition: background 0.2s;
  }

  .link {
    transition:
      border-color 0.2s,
      transform 0.2s;
  }

  .link:hover {
    transform: translateY(-2px);
  }
}
</style>
