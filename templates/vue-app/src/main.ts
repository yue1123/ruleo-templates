import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { QueryCache, QueryClient, MutationCache, VueQueryPlugin } from '@tanstack/vue-query'

import { i18n } from '@/locales'
import { router } from '@/router'
import { shouldRetry, isRequestError, setHttpHandlers } from '@/api/http'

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

/** 显示错误提示。TODO: 组件库定下来后换成它的消息提示（如 ElMessage.error(message)） */
function showError(message: string): void {
  // eslint-disable-next-line no-console -- 组件库还没定，先输出到控制台占位
  console.error(message)
}

/** 查询和修改失败时的全局提示；不想要提示的查询或修改写 meta: { silent: true }，自己处理错误 */
function notifyError(error: Error, silent: boolean | undefined): void {
  if (silent) return
  if (!isRequestError(error)) {
    showError('出错了，请稍后重试')
    return
  }
  // 取消的请求不算失败；401 由下面的 onUnauthorized 处理
  if (error.kind === 'aborted' || error.status === 401) return
  showError(error.message)
}

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      notifyError(error, query.meta?.silent)
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _onMutateResult, mutation) => {
      notifyError(error, mutation.meta?.silent)
    },
  }),
  defaultOptions: {
    // 查询只重试连不上服务器和 5xx，最多 2 次（请求层的 ky 不重试）；修改不是幂等的，不重试
    queries: { retry: shouldRetry },
    mutations: { retry: false },
  },
})

// 几个请求同时收到 401 时只处理第一个：已经处理过就跳过，下一次页面跳转完成后再重新处理
const unauthorized = { isHandled: false }
router.afterEach(() => {
  unauthorized.isHandled = false
})

// 请求层要用 store、router 的部分在这里注入（api 层不能引用它们）
setHttpHandlers({
  onUnauthorized: () => {
    if (unauthorized.isHandled) return
    unauthorized.isHandled = true
    // TODO: 有登录页后跳转过去并带上当前地址（已经在登录页时不要再跳），如
    // void router.replace({ name: '/login', query: { redirect: router.currentRoute.value.fullPath } })
    showError('登录已失效，请重新登录')
  },
})

await enableMocking()
createApp(App)
  .use(createPinia())
  .use(VueQueryPlugin, { queryClient })
  .use(router)
  .use(i18n)
  .mount('#app')
