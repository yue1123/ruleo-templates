import './style.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'

import { router } from '@/router'
import { shouldRetry } from '@/api/http'
import { i18n, setLocale } from '@/locales'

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

const queryClient = new QueryClient({
  // 查询只重试连不上服务器和 5xx，最多 2 次；修改不是幂等的，不重试
  defaultOptions: { queries: { retry: shouldRetry }, mutations: { retry: false } },
})

await Promise.all([enableMocking(), setLocale('zh')])
createApp(App)
  .use(createPinia())
  .use(VueQueryPlugin, { queryClient })
  .use(router)
  .use(i18n)
  .mount('#app')
