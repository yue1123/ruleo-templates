// 创建请求实例：ky 加上统一的错误、token、401 和解包。写法和 ky 一样：http.get('users').json<User[]>()

import type { Options, KyInstance } from 'ky'

import ky from 'ky'

import { RequestError, toRequestError } from './request-error'

/** 默认超时（毫秒）：超过它还没有响应就抛 kind 为 timeout 的 RequestError */
export const DEFAULT_TIMEOUT = 15_000

/**
 * ky 的选项（`prefix`、`timeout`、`headers`、`hooks` 等，写法见 ky 文档），加上几个由应用注入的回调。
 * 不能设置 `retry`（固定为 0，重试只由 TanStack Query 负责）、`parseJson`（解包用 `unwrap`）和
 * `onUploadProgress`（HTTP/1.1 下请求会失败，要进度用 `createUpload`）
 */
export interface HttpOptions extends Omit<Options, 'retry' | 'parseJson' | 'onUploadProgress'> {
  /** 每次请求前取 token，有值时写进 `Authorization: Bearer <token>`；请求自己带了 Authorization 时不覆盖 */
  getToken?: () => string | null | undefined | Promise<string | null | undefined>
  /** 收到 401 时调用（如跳转登录页）。错误照常抛出 */
  onUnauthorized?: (error: RequestError) => void
  /**
   * 解包成功响应的 JSON（只作用于 `.json()`）：返回值就是 `.json()` 的结果。
   * 后端统一返回 `{ code, message, data }` 时，在这里返回 `data`，业务失败时抛 `new RequestError('business', message, { code })`。
   * 不传时按 HTTP 状态码判断成败，响应体原样返回
   */
  unwrap?: (body: unknown, context: { request: Request; response: Response }) => unknown
  /** 每个失败的请求调用一次（取消的除外），用来上报错误 */
  onError?: (error: RequestError) => void
}

export function createHttp(options: HttpOptions = {}): KyInstance {
  const { hooks, unwrap, onError, getToken, onUnauthorized, ...kyOptions } = options

  /** 调用应用注入的回调：回调自己出错时只输出到控制台，不能顶替请求的错误（否则 kind、重试判断都失效） */
  function notify(callback: ((error: RequestError) => void) | undefined, error: RequestError) {
    try {
      callback?.(error)
    } catch (callbackError) {
      // eslint-disable-next-line no-console -- 回调出错不影响请求的结果，只留一条记录
      console.error('请求层的回调出错了', callbackError)
    }
  }

  /** 所有失败都经过这里：401 回调、上报 */
  function fail(error: RequestError): RequestError {
    if (error.kind === 'http' && error.status === 401) notify(onUnauthorized, error)
    if (error.kind !== 'aborted') notify(onError, error)
    return error
  }

  /** 解析成功响应的 JSON 并解包。这里抛的错误不经过 ky 的 beforeError，自己调 fail */
  function parseJson(
    text: string,
    { request, response }: { request: Request; response: Response },
  ) {
    // 错误响应：ky 用它填 HTTPError.data，原样解析即可，解析失败时 ky 自己处理
    if (!response.ok) return JSON.parse(text) as unknown
    // 空响应体（如 204）：结果是 undefined
    if (text === '') return
    const context = { status: response.status, request, response }
    let body: unknown
    try {
      body = JSON.parse(text)
    } catch (error) {
      throw fail(new RequestError('parse', undefined, { ...context, cause: error }))
    }
    if (!unwrap) return body
    try {
      return unwrap(body, { request, response })
    } catch (error) {
      // unwrap 抛的 RequestError 补上请求和响应；其他错误（解包代码出错）算 parse
      throw fail(
        error instanceof RequestError
          ? new RequestError(error.kind, error.message, {
              ...context,
              code: error.code,
              data: error.data ?? body,
              cause: error.cause,
            })
          : new RequestError('parse', undefined, { ...context, data: body, cause: error }),
      )
    }
  }

  return ky.create({
    timeout: DEFAULT_TIMEOUT,
    ...kyOptions,
    retry: 0,
    parseJson,
    hooks: {
      ...hooks,
      init: [
        ({ onUploadProgress }) => {
          if (!onUploadProgress) return
          throw new Error(
            '不要用 onUploadProgress：接口走 HTTP/1.1 时 Chromium 会让请求直接失败（开发时的 mock 测不出来）。要上传进度用 createUpload 生成的 upload（src/api/http.ts），写 onProgress',
          )
        },
        ...(hooks?.init ?? []),
      ],
      beforeRequest: [
        async ({ request }) => {
          if (!getToken || request.headers.has('Authorization')) return
          const token = await getToken()
          if (token) request.headers.set('Authorization', `Bearer ${token}`)
        },
        ...(hooks?.beforeRequest ?? []),
      ],
      // 排在最前面：应用自己的 beforeError 拿到的已经是 RequestError
      beforeError: [
        ({ error, request }) => {
          const converted = toRequestError(error, request)
          return converted ? fail(converted) : error
        },
        ...(hooks?.beforeError ?? []),
      ],
    },
  })
}
