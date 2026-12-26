<!--
  起始页（路由 /）：文案在 src/locales/lang/ 的 home 下，样式是 Tailwind 的类名，颜色在 src/style.css。
  「Hello World」按钮走完整的请求流程：types/greeting.ts → api/greeting.ts → composables/useGreeting.ts → 本页，由 mocks/handlers.ts 模拟。
  开始写自己的首页时直接改写它和 __tests__/index.test.ts，用不到的请求示例一起删掉。
-->

<script setup lang="ts">
import { computed } from 'vue'
import { I18nT, useI18n } from 'vue-i18n'

import { useGreeting } from '@/composables/useGreeting'

const { t } = useI18n()
const { data: greeting, isFetching, isError, refetch } = useGreeting()

/** 按钮上的字：还没点时是 Hello World，点了以后换成接口返回的内容 */
const greetingText = computed(() => {
  if (isFetching.value) return t('home.greeting.loading')
  if (isError.value) return t('home.greeting.error')
  return greeting.value?.message ?? t('home.greeting.idle')
})

// TODO: 团队文档站和 GitLab 仓库的地址确定后填在这里
const LINKS = {
  docs: '#',
  repository: '#',
}

/** 图示从下到上：pnpm 的橙色过渡到 Vite 的紫色，再到 Vue 的绿色。只是装饰，鼠标移上去时稍微展开 */
const PLATE_COLORS = ['#f69220', '#d667b4', '#9a5cf6', '#6e8cbf', '#42b883']
</script>

<template>
  <div class="flex min-h-screen flex-col px-6 pb-10">
    <main class="flex flex-1 flex-col items-center justify-center gap-4 pt-16 pb-12 text-center">
      <div
        class="group relative isolate mb-4 grid h-44 w-48 place-items-center perspective-[900px]"
        aria-hidden="true"
      >
        <!-- 平板周围淡淡的光晕，颜色和平板一样从下到上是 pnpm、Vite、Vue -->
        <div
          class="absolute inset-x-[-25%] top-[-15%] bottom-[-10%] -z-10 bg-[radial-gradient(circle_at_50%_30%,rgb(66_184_131/55%),transparent_55%),radial-gradient(circle_at_35%_60%,rgb(154_92_246/45%),transparent_55%),radial-gradient(circle_at_60%_85%,rgb(246_146_32/45%),transparent_55%)] opacity-65 blur-[32px]"
        />
        <div
          class="relative size-30 translate-y-7 rotate-x-58 -rotate-z-45 [--gap:16px] transform-3d group-hover:[--gap:26px]"
        >
          <span
            v-for="(color, index) in PLATE_COLORS"
            :key="color"
            class="absolute inset-0 translate-z-[calc(var(--depth)*var(--gap))] rounded-xl border border-(--color)/85 bg-(--color)/55 duration-500 last:bg-(--color) last:shadow-[0_18px_36px_-10px] last:shadow-(color:--color)/70 motion-safe:transition-transform"
            :style="{ '--depth': index, '--color': color }"
          />
        </div>
      </div>

      <h1 class="text-[clamp(2.5rem,7vw,3.5rem)] leading-[1.1] font-medium tracking-[-0.02em]">
        {{ t('home.title') }}
      </h1>
      <!-- 文案里夹着标签时用 I18nT：{file} 换成下面的插槽。scope="global"：文案都在全局的 src/locales/ 里 -->
      <I18nT keypath="home.hint" tag="p" class="text-muted" scope="global">
        <template #file>
          <code class="rounded-sm bg-surface px-1.5 py-0.5 text-sm text-foreground">
            src/pages/index.vue
          </code>
        </template>
      </I18nT>
      <!-- 宽度按最长的那句留好，换文字时按钮不会忽宽忽窄 -->
      <button
        type="button"
        class="mt-2 flex min-w-64 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent bg-accent/16 px-3 py-1.5 font-mono text-accent outline-offset-2 outline-accent hover:border-accent focus-visible:outline-2 active:scale-98 disabled:cursor-default disabled:border-transparent disabled:text-accent/70 motion-safe:transition-transform"
        :disabled="isFetching"
        @click="refetch()"
      >
        <span
          v-if="isFetching"
          class="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin"
          aria-hidden="true"
        />
        {{ greetingText }}
      </button>
    </main>

    <nav
      class="mx-auto grid w-full max-w-176 grid-cols-1 gap-4 sm:grid-cols-2"
      :aria-label="t('home.links')"
    >
      <a
        class="flex flex-col gap-1 rounded-xl border border-border bg-surface px-6 py-5 outline-offset-2 outline-accent hover:border-accent focus-visible:outline-2 motion-safe:transition-colors"
        :href="LINKS.docs"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          class="mb-2 size-5.5 fill-none stroke-accent stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" />
          <path d="M4 21V5M8 7h6M8 11h6" />
        </svg>
        <span class="text-lg font-medium">{{ t('home.docs.title') }}</span>
        <span class="text-sm text-muted">{{ t('home.docs.text') }}</span>
      </a>
      <a
        class="flex flex-col gap-1 rounded-xl border border-border bg-surface px-6 py-5 outline-offset-2 outline-accent hover:border-accent focus-visible:outline-2 motion-safe:transition-colors"
        :href="LINKS.repository"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          class="mb-2 size-5.5 fill-none stroke-accent stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="6" cy="6" r="2" />
          <circle cx="6" cy="18" r="2" />
          <circle cx="18" cy="8" r="2" />
          <path d="M6 8v8M18 10c0 4-6 3-11 6" />
        </svg>
        <span class="text-lg font-medium">{{ t('home.repository.title') }}</span>
        <span class="text-sm text-muted">{{ t('home.repository.text') }}</span>
      </a>
    </nav>
  </div>
</template>
