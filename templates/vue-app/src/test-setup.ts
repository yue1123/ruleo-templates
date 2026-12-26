// 由 @ruleo/vite-config 的 conventions()（testing 选项）默认加载：DOM 断言 + 加载文案 + 测试期间用 MSW 模拟接口

import '@testing-library/jest-dom/vitest'

// jsdom 的 FormData 和 Node 的 fetch 不兼容，引入后测试里才能上传文件、在 mock 里读 request.formData()
import '@ruleo/vite-config/jsdom-form-data'
import { setLocale } from '@/locales'
import { server } from '@/mocks/server'

// 测试里没有 mock 的请求直接报错：测试不会悄悄打到真实接口
beforeAll(async () => {
  server.listen({ onUnhandledFrame: 'error' })
  await setLocale('zh')
})
afterEach(() => {
  server.resetHandlers()
})
afterAll(() => {
  server.close()
})
