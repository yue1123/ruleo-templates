// 接口 mock：开发环境（mocks/browser.ts）和测试（mocks/server.ts）共用。
// 按 api/ 里的 DTO 类型返回数据，和真实接口保持一致，例如：
//
//   http.get('/api/users', () => HttpResponse.json<UserDto[]>([{ id: 1, name: '张三' }]))

import type { HttpHandler } from 'msw'

export const handlers: HttpHandler[] = []
