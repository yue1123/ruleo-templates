// 本项目的请求实例：api/ 里的接口函数都用它发请求，写法和 ky 一样，如
//
//   export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
//     return await http.get('users', { signal }).json<User[]>()
//   }
//
// 请求层的机制（超时、错误分类、重试判断）在 packages/http（@local/http），这里只写本项目的配置。
// 应用里只有这个文件引用 @local/http，其他地方要用的（判断错误的 isRequestError、重试判断）从这里导出

import type { RequestError } from '@local/http'

import { createHttp, createUpload } from '@local/http'

/**
 * 给业务代码判断请求错误用。`@public`：模板预留的出口，还没用到时 Knip 也不报未使用
 * @public
 */
export type { RequestError, RequestErrorKind } from '@local/http'
export { shouldRetry, isRequestError } from '@local/http'

/** 由 main.ts 注入的回调：要用 Pinia store、router 的部分，api 层不能直接引用 */
export interface HttpHandlers {
  /** 取当前登录用户的 token（如从 store 里读），有值时写进 Authorization */
  getToken?: () => string | null | undefined
  /** 收到 401（登录失效）时做什么，如跳转登录页 */
  onUnauthorized?: (error: RequestError) => void
}

const handlers: HttpHandlers = {}

export function setHttpHandlers(next: HttpHandlers): void {
  Object.assign(handlers, next)
}

/**
 * api/ 里的接口函数都用它发请求。`@public`：模板预留的出口，还没用到时 Knip 也不报未使用
 * @public
 */
export const http = createHttp({
  // 接口地址都以 /api 开头：开发时由 MSW 模拟（src/mocks/handlers.ts 里写 '/api/xxx'），
  // 接真实后端时在 vite.config.ts 的 server.proxy 里把 /api 转发过去
  prefix: '/api',
  // 浏览器按当前页面解析相对地址，测试用的 Node 不认相对地址：写明以当前页面的源为准，两边行为一致
  baseUrl: location.origin,
  getToken: () => handlers.getToken?.(),
  onUnauthorized: (error) => handlers.onUnauthorized?.(error),
  // 后端统一返回 { code, message, data } 时，传 unwrap 解包：接口函数拿到的就是 data，
  // code 表示失败时抛 kind 为 business 的错误（要 import { RequestError }），页面上会显示后端给的 message：
  //
  //   unwrap: (body) => {
  //     const { code, message, data } = body as { code: number; message: string; data: unknown }
  //     if (code !== 0) throw new RequestError('business', message, { code })
  //     return data
  //   },
  //
  // 错误上报（接入监控后）：onError: (error) => report(error)
})

/**
 * 要显示上传进度时用它发请求，用法和 `http.post()` 一样，多一个 `onProgress`；不需要进度的直接用 `http`。
 * 它只发一个请求：分片、并发、暂停、重试写在 composables/ 里。
 *
 *   await upload('uploads/u1/parts/0', { method: 'put', body: chunk, signal, onProgress }).json<Part>()
 *
 * 直传云存储（地址是后端签好名的完整 URL）时，在这个文件里另建一个，不会带上本项目的 token，也不解包：
 *
 *   export const uploadToStorage = createUpload(createHttp())
 *
 * `@public`：模板预留的出口，还没用到时 Knip 也不报未使用
 * @public
 */
export const upload = createUpload(http)
