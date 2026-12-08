// 请求失败时统一抛出的错误：用 kind 判断是哪一类失败，不用分别去认 ky、fetch、DOMException 各自的错误类型

import { isHTTPError, isTimeoutError, isNetworkError } from 'ky'

/**
 * 请求失败的种类：
 * - `network`：没连上服务器（断网、DNS 解析失败、被跨域策略拦下），可以重试
 * - `timeout`：超过 `timeout` 还没有响应
 * - `aborted`：请求被取消（AbortSignal，如 TanStack Query 在查询不再需要时取消），不算失败，不用提示
 * - `http`：服务器返回了非 2xx 的状态码，看 `status`
 * - `business`：HTTP 成功，但响应体表示业务失败（由 `unwrap` 判断），看 `code`
 * - `parse`：响应体不是合法的 JSON，或 `unwrap` 解包时出错
 */
export type RequestErrorKind = 'network' | 'timeout' | 'aborted' | 'http' | 'business' | 'parse'

export interface RequestErrorDetails {
  /** HTTP 状态码（收到响应时才有） */
  status?: number | undefined
  /** 业务错误码：`business` 时由 `unwrap` 给出 */
  code?: string | number | undefined
  /** 响应体：`http` 是 ky 解析好的错误响应体，`business` 是 `unwrap` 收到的整个响应体 */
  data?: unknown
  request?: Request | undefined
  response?: Response | undefined
  /** 原始错误（ky 的 HTTPError、TimeoutError 等） */
  cause?: unknown
}

/** 没有指定 message 时的默认提示，可以直接展示给用户 */
function defaultMessage(kind: RequestErrorKind, status: number | undefined): string {
  switch (kind) {
    case 'network': {
      return '网络连接失败，请检查网络后重试'
    }
    case 'timeout': {
      return '请求超时，请稍后重试'
    }
    case 'aborted': {
      return '请求已取消'
    }
    case 'http': {
      return status !== undefined && status >= 500
        ? `服务器出错了，请稍后重试（HTTP ${status}）`
        : `请求失败（HTTP ${status ?? '未知状态'}）`
    }
    case 'business': {
      return '操作失败'
    }
    case 'parse': {
      return '响应数据格式不正确'
    }
  }
}

export class RequestError extends Error {
  override name = 'RequestError'
  readonly kind: RequestErrorKind
  readonly status: number | undefined
  readonly code: string | number | undefined
  readonly data: unknown
  readonly request: Request | undefined
  readonly response: Response | undefined

  /** `message` 不传时用按 kind 生成的默认提示 */
  constructor(kind: RequestErrorKind, message?: string, details: RequestErrorDetails = {}) {
    super(message ?? defaultMessage(kind, details.status), { cause: details.cause })
    this.kind = kind
    this.status = details.status
    this.code = details.code
    this.data = details.data
    this.request = details.request
    this.response = details.response
  }
}

export function isRequestError(error: unknown): error is RequestError {
  return error instanceof RequestError
}

/** DOMException 在旧环境里不继承 Error，按 name 判断 */
function hasName(error: unknown, name: string): boolean {
  return typeof error === 'object' && error !== null && 'name' in error && error.name === name
}

/**
 * 把请求过程中的错误转成 RequestError：ky 的 HTTPError / TimeoutError / NetworkError、取消请求时的 AbortError、
 * `AbortSignal.timeout()` 的 TimeoutError、JSON 解析失败的 SyntaxError。
 * 认不出的错误（多半是代码 bug，如 hook 里抛的 TypeError）返回 undefined，交给调用方原样抛出
 */
export function toRequestError(error: unknown, request?: Request): RequestError | undefined {
  if (isRequestError(error)) return error
  if (isHTTPError(error)) {
    return new RequestError('http', undefined, {
      status: error.response.status,
      data: error.data,
      request: error.request,
      response: error.response,
      cause: error,
    })
  }
  if (isTimeoutError(error)) {
    return new RequestError('timeout', undefined, { request: error.request, cause: error })
  }
  if (isNetworkError(error)) {
    return new RequestError('network', undefined, { request: error.request, cause: error })
  }
  if (hasName(error, 'AbortError')) {
    return new RequestError('aborted', undefined, { request, cause: error })
  }
  if (hasName(error, 'TimeoutError')) {
    return new RequestError('timeout', undefined, { request, cause: error })
  }
  if (error instanceof SyntaxError) {
    return new RequestError('parse', undefined, { request, cause: error })
  }
  return undefined
}
