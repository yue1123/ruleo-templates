<!--
  起始页：模板和样式都在这一个文件里（另有同名的 .test.ts），不依赖其他文件。
  开始写自己的页面时，删掉 WelcomeView.vue 和 WelcomeView.test.ts，再把 src/router/index.ts 里的路由改成你的页面。
-->

<script setup lang="ts">
/** 图形只是装饰：几层叠放的平板，鼠标移上去时稍微展开 */
const PLATES = 5
</script>

<template>
  <main class="welcome">
    <div class="graphic" aria-hidden="true">
      <div class="stack">
        <span
          v-for="index in PLATES"
          :key="index"
          class="plate"
          :style="{ '--depth': PLATES - index, '--hue': 200 - index * 10 }"
        />
      </div>
    </div>

    <div class="greeting">
      <h1>一切就绪</h1>
      <h3>项目已经创建好了。编辑 <code>src/views/WelcomeView.vue</code> 开始写你的页面。</h3>
    </div>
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
  --text: #2c3e50;
  --background: #ffffff;
  --code-background: #f2f2f2;
  --green: hsl(160deg 100% 37%);

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 2rem;
  font-family:
    Inter,
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    Roboto,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
  text-align: center;
  background: var(--background);
}

@media (prefers-color-scheme: dark) {
  .welcome {
    --text: rgb(235 235 235 / 64%);
    --background: #181818;
    --code-background: #282828;
  }
}

@media (width >= 1024px) {
  .welcome {
    flex-direction: row;
    gap: 3rem;
    text-align: left;
  }
}

h1 {
  margin: 0 0 0.5rem;
  font-size: 2.6rem;
  font-weight: 500;
  line-height: 1.2;
  color: var(--green);
}

h3 {
  max-width: 32rem;
  margin: 0;
  font-size: 1.2rem;
  font-weight: 400;
}

code {
  padding: 0.1rem 0.35rem;
  font-family: ui-monospace, sfmono-regular, menlo, consolas, monospace;
  font-size: 0.85em;
  background: var(--code-background);
  border-radius: 4px;
}

/* 叠放的平板 */

.graphic {
  display: grid;
  place-items: center;
  width: 10rem;
  height: 10rem;
  perspective: 900px;
}

.stack {
  --gap: 12px;

  position: relative;
  width: 6.5rem;
  height: 6.5rem;
  transform: translateY(1.5rem) rotateX(58deg) rotateZ(-45deg);
  transform-style: preserve-3d;
}

.graphic:hover .stack {
  --gap: 20px;
}

.plate {
  position: absolute;
  inset: 0;
  background: hsl(var(--hue) 70% 45% / 55%);
  border: 1px solid hsl(var(--hue) 70% 60% / 70%);
  border-radius: 10px;
  transform: translateZ(calc(var(--depth) * var(--gap)));
}

.plate:first-child {
  background: var(--green);
  border-color: var(--green);
}

@media (prefers-reduced-motion: no-preference) {
  .plate {
    transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
}
</style>
