// 由 @ruleo/vite-config 的 conventions()（testing 选项）默认加载：DOM 断言 + 测试期间用 MSW 模拟接口

import '@testing-library/jest-dom/vitest'

import { server } from '@/mocks/server'

// 测试里没有 mock 的请求直接报错：测试不会悄悄打到真实接口
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  server.resetHandlers()
})
afterAll(() => {
  server.close()
})
