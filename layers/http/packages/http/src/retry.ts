// 重试只由 TanStack Query 负责（ky 的 retry 固定为 0），这里是它的 retry 判断

import { isRequestError } from './request-error'

/** 最多重试几次（不含第一次请求） */
export const MAX_RETRIES = 2

/**
 * 给 TanStack Query 的 `retry` 用：只重试连不上服务器（network）和服务器出错（5xx），最多 MAX_RETRIES 次。
 * 超时、4xx、业务错误、取消、解析失败重试也不会变好，不重试。
 * 只用于查询（queries）：mutation 不是幂等的，不要重试
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_RETRIES || !isRequestError(error)) return false
  if (error.kind === 'network') return true
  return error.kind === 'http' && error.status !== undefined && error.status >= 500
}
