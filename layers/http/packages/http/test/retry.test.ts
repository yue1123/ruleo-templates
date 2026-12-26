import { it, expect, describe } from 'vitest'

import { RequestError } from '../src/request-error'
import { MAX_RETRIES, shouldRetry } from '../src/retry'

describe('shouldRetry：TanStack Query 的 retry 判断', () => {
  it.each([
    ['连不上服务器', new RequestError('network')],
    ['服务器出错（5xx）', new RequestError('http', undefined, { status: 502 })],
  ])('重试：%s', (_, error) => {
    expect(shouldRetry(0, error)).toBe(true)
    expect(shouldRetry(MAX_RETRIES - 1, error)).toBe(true)
    // 已经重试了 MAX_RETRIES 次
    expect(shouldRetry(MAX_RETRIES, error)).toBe(false)
  })

  it.each([
    ['超时', new RequestError('timeout')],
    ['取消', new RequestError('aborted')],
    ['4xx', new RequestError('http', undefined, { status: 404 })],
    ['业务错误', new RequestError('business', '库存不足', { code: 40_001 })],
    ['解析失败', new RequestError('parse')],
    ['不是请求错误（代码 bug）', new TypeError('x is undefined')],
  ])('不重试：%s', (_, error) => {
    expect(shouldRetry(0, error)).toBe(false)
  })
})
