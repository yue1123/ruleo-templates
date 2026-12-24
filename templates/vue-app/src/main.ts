import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { QueryCache, QueryClient, MutationCache, VueQueryPlugin } from '@tanstack/vue-query'

import { i18n } from '@/locales'
import { router } from '@/router'
import { showError } from '@/composables/useToast'
import { getErrorMessage } from '@/composables/error-message'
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

/** 查询和修改失败时的全局提示；不想要提示的查询或修改写 meta: { silent: true }，自己处理错误 */
function notifyError(error: Error, silent: boolean | undefined): void {
  if (silent) return
  if (!isRequestError(error)) {
    // 不是请求失败，多半是代码 bug：页面上只说出错了，具体的错误留在控制台
    // eslint-disable-next-line no-console -- 给开发者排查用
    console.error(error)
  } else if (error.kind === 'aborted' || error.status === 401) {
    // 取消的请求不算失败；401 由下面的 onUnauthorized 处理
    return
  }
  showError(getErrorMessage(error))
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
  onUnauthorized: (error) => {
    if (unauthorized.isHandled) return
    unauthorized.isHandled = true
    // TODO: 有登录页后跳转过去并带上当前地址（已经在登录页时不要再跳），如
    // void router.replace({ name: 'Login', query: { redirect: router.currentRoute.value.fullPath } })
    showError(getErrorMessage(error))
  },
})

await enableMocking()
createApp(App)
  .use(createPinia())
  .use(VueQueryPlugin, { queryClient })
  .use(router)
  .use(i18n)
  .mount('#app')
