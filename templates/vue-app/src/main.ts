import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'

import { router } from '@/router'

import App from './App.vue'

/** 开发环境按 .env.development 的 VITE_ENABLE_MOCK 启动 MSW；生产构建里这段连同 mocks/ 整个被去掉 */
async function enableMocking(): Promise<void> {
  if (!import.meta.env.DEV || !import.meta.env.VITE_ENABLE_MOCK) return
  const { worker } = await import('./mocks/browser')
  // 没有 mock 的请求（页面资源、已经能用的真实接口）照常发出
  await worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledFrame: 'bypass',
  })
}

await enableMocking()
createApp(App).use(createPinia()).use(VueQueryPlugin).use(router).mount('#app')
