// 本项目的请求实例：api/ 里的接口函数都用它发请求，写法和 ky 一样。
// 请求层的机制（超时、错误分类、重试判断）在 packages/http（@local/http），这里只写本项目的配置

import { createHttp } from '@local/http'

export { shouldRetry } from '@local/http'

export const http = createHttp({
  // 接口地址都以 /api 开头：开发和测试时由 MSW 模拟（src/mocks/handlers.ts）
  prefix: '/api',
  // 浏览器按当前页面解析相对地址，测试用的 Node 不认相对地址：写明以当前页面的源为准
  baseUrl: location.origin,
})
