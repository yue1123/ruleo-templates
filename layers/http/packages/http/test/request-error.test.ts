import { it, expect, describe } from 'vitest'

import { RequestError, toRequestError } from '../src/request-error'

describe('toRequestError：把请求过程中的各种错误转成 RequestError', () => {
  it.each([
    ['取消请求的 AbortError', new DOMException('aborted', 'AbortError'), 'aborted'],
    [
      'AbortSignal.timeout() 的 TimeoutError',
      new DOMException('timeout', 'TimeoutError'),
      'timeout',
    ],
    ['JSON 解析失败', new SyntaxError('Unexpected token'), 'parse'],
  ])('%s', (_, error, kind) => {
    const converted = toRequestError(error)
    expect(converted).toMatchObject({ kind, cause: error })
  })

  it('已经是 RequestError 的原样返回', () => {
    const error = new RequestError('business', '库存不足')
    expect(toRequestError(error)).toBe(error)
  })

  it('认不出的错误（多半是代码 bug）返回 undefined', () => {
    expect(toRequestError(new TypeError('x is undefined'))).toBeUndefined()
    expect(toRequestError('oops')).toBeUndefined()
  })
})

describe('RequestError', () => {
  it('不传 message 时按 kind 给出便于排查的说明，传了就用传的', () => {
    expect(new RequestError('timeout').message).toBe('Request timed out')
    expect(new RequestError('http', undefined, { status: 500 }).message).toBe('HTTP 500')
    expect(new RequestError('business', '库存不足').message).toBe('库存不足')
  })
})
