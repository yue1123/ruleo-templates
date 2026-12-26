// createHttp 的行为说明：每个用例用 MSW 模拟一种服务器响应，看请求实例怎么处理

import { setupServer } from 'msw/node'
import { http, delay, HttpResponse } from 'msw'
import { it, vi, expect, describe, afterAll, afterEach, beforeAll } from 'vitest'

import type { HttpOptions } from '../src/create-http'

import { createHttp } from '../src/create-http'
import { RequestError } from '../src/request-error'

const API = 'http://api.test'

const server = setupServer()

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  server.resetHandlers()
})
afterAll(() => {
  server.close()
})

function client(options: HttpOptions = {}) {
  return createHttp({ prefix: `${API}/api`, ...options })
}

/** 等请求失败，返回抛出的错误 */
async function failure(promise: Promise<unknown>): Promise<RequestError> {
  try {
    await promise
  } catch (error) {
    expect(error).toBeInstanceOf(RequestError)
    return error as RequestError
  }
  throw new Error('请求应当失败')
}

describe('成功的请求', () => {
  it('写法和 ky 一样：prefix 拼在地址前面，.json() 拿到响应体', async () => {
    server.use(http.get(`${API}/api/users`, () => HttpResponse.json([{ id: 1, name: '张三' }])))
    await expect(client().get('users').json()).resolves.toEqual([{ id: 1, name: '张三' }])
  })

  it('空响应体（如 204）的 .json() 是 undefined', async () => {
    server.use(
      http.delete(`${API}/api/users/1`, () => new HttpResponse(undefined, { status: 204 })),
    )
    await expect(client().delete('users/1').json()).resolves.toBeUndefined()
  })
})

it('用了 onUploadProgress 直接报错，提示改用 upload', async () => {
  const request = client().post('files', { body: 'x', onUploadProgress: () => {} })
  await expect(request).rejects.toThrow('要上传进度用 createUpload 生成的 upload')
})

describe('token', () => {
  it('getToken 有值时写进 Authorization', async () => {
    const authorization = vi.fn<(value: string | undefined) => void>()
    server.use(
      http.get(`${API}/api/me`, ({ request }) => {
        authorization(request.headers.get('Authorization') ?? undefined)
        return HttpResponse.json({})
      }),
    )
    await client({ getToken: () => 'abc' })
      .get('me')
      .json()
    await client({ getToken: () => Promise.resolve('') })
      .get('me')
      .json()
    await client({ getToken: () => 'abc' })
      .get('me', { headers: { Authorization: 'Basic xyz' } })
      .json()
    // 有 token 才写（取到空值不写）；请求自己带了 Authorization 时不覆盖
    expect(authorization.mock.calls).toEqual([['Bearer abc'], [undefined], ['Basic xyz']])
  })
})

describe('失败的请求都抛 RequestError，用 kind 区分', () => {
  it('HTTP 4xx：kind 是 http，带状态码和错误响应体', async () => {
    server.use(
      http.get(`${API}/api/users/9`, () =>
        HttpResponse.json({ message: '用户不存在' }, { status: 404 }),
      ),
    )
    const error = await failure(client().get('users/9').json())
    expect(error).toMatchObject({ kind: 'http', status: 404, data: { message: '用户不存在' } })
    expect(error.message).toBe('HTTP 404')
  })

  it('HTTP 5xx：kind 是 http；ky 不重试，重试交给 TanStack Query', async () => {
    const handler = vi.fn(() => new HttpResponse(undefined, { status: 503 }))
    server.use(http.get(`${API}/api/users`, handler))
    const error = await failure(client().get('users').json())
    expect(error).toMatchObject({ kind: 'http', status: 503 })
    expect(error.message).toBe('HTTP 503')
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it('连不上服务器：kind 是 network', async () => {
    server.use(http.get(`${API}/api/users`, () => HttpResponse.error()))
    const error = await failure(client().get('users').json())
    expect(error.kind).toBe('network')
  })

  it('超过 timeout 没有响应：kind 是 timeout', async () => {
    server.use(
      http.get(`${API}/api/slow`, async () => {
        await delay(1000)
        return HttpResponse.json({})
      }),
    )
    const error = await failure(client({ timeout: 50 }).get('slow').json())
    expect(error.kind).toBe('timeout')
  })

  it('取消请求（TanStack Query 会传 signal）：kind 是 aborted', async () => {
    server.use(
      http.get(`${API}/api/slow`, async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    const controller = new AbortController()
    const request = client().get('slow', { signal: controller.signal }).json()
    controller.abort()
    const error = await failure(request)
    expect(error.kind).toBe('aborted')
  })

  it('响应体不是 JSON：kind 是 parse', async () => {
    server.use(http.get(`${API}/api/users`, () => HttpResponse.text('<html>')))
    const error = await failure(client().get('users').json())
    expect(error).toMatchObject({ kind: 'parse', status: 200 })
  })
})

describe('401 和错误上报', () => {
  it('收到 401 时调用 onUnauthorized，错误照常抛出', async () => {
    server.use(http.get(`${API}/api/me`, () => new HttpResponse(undefined, { status: 401 })))
    const onUnauthorized = vi.fn<(error: RequestError) => void>()
    const error = await failure(client({ onUnauthorized }).get('me').json())
    expect(error).toMatchObject({ kind: 'http', status: 401 })
    expect(onUnauthorized).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('其他状态码不调用 onUnauthorized', async () => {
    server.use(http.get(`${API}/api/me`, () => new HttpResponse(undefined, { status: 403 })))
    const onUnauthorized = vi.fn<(error: RequestError) => void>()
    await failure(client({ onUnauthorized }).get('me').json())
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('每个失败的请求调用一次 onError，取消的不算', async () => {
    server.use(
      http.get(`${API}/api/broken`, () => HttpResponse.error()),
      http.get(`${API}/api/text`, () => HttpResponse.text('oops')),
      http.get(`${API}/api/slow`, async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    const onError = vi.fn<(error: RequestError) => void>()
    const api = client({ onError })
    await failure(api.get('broken').json())
    await failure(api.get('text').json())
    const controller = new AbortController()
    const aborted = api.get('slow', { signal: controller.signal }).json()
    controller.abort()
    await failure(aborted)
    expect(onError.mock.calls.map(([error]) => error.kind)).toEqual(['network', 'parse'])
  })

  it('回调自己抛错时，请求照常抛 RequestError，回调的错误只输出到控制台', async () => {
    server.use(
      http.get(`${API}/api/me`, () => new HttpResponse(undefined, { status: 401 })),
      http.get(`${API}/api/text`, () => HttpResponse.text('oops')),
    )
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const broken = () => {
      throw new TypeError('监控还没初始化')
    }
    const api = client({ onError: broken, onUnauthorized: broken })
    // 经过 ky 的 beforeError 的失败，和 parseJson 里自己处理的失败
    expect(await failure(api.get('me').json())).toMatchObject({ kind: 'http', status: 401 })
    expect(await failure(api.get('text').json())).toMatchObject({ kind: 'parse' })
    expect(consoleError).toHaveBeenCalledTimes(3)
    consoleError.mockRestore()
  })
})

describe('unwrap：解包后端统一的响应格式', () => {
  interface Envelope {
    code: number
    message: string
    data?: unknown
  }

  // 后端统一返回 { code, message, data }、code 为 0 表示成功时，应用传入的解包函数
  function unwrap(body: unknown): unknown {
    const { code, message, data } = body as Envelope
    if (code !== 0) throw new RequestError('business', message, { code })
    return data
  }

  it('成功时 .json() 拿到的是 data', async () => {
    server.use(
      http.get(`${API}/api/users`, () =>
        HttpResponse.json<Envelope>({ code: 0, message: 'ok', data: [{ id: 1 }] }),
      ),
    )
    await expect(client({ unwrap }).get('users').json()).resolves.toEqual([{ id: 1 }])
  })

  it('业务失败：kind 是 business，带业务错误码、后端的提示和整个响应体，并上报', async () => {
    const body: Envelope = { code: 40_001, message: '库存不足' }
    server.use(http.post(`${API}/api/orders`, () => HttpResponse.json(body)))
    const onError = vi.fn<(error: RequestError) => void>()
    const error = await failure(client({ unwrap, onError }).post('orders').json())
    expect(error).toMatchObject({ kind: 'business', code: 40_001, status: 200, data: body })
    expect(error.message).toBe('库存不足')
    expect(onError).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('解包函数抛的不是 RequestError（如响应体不是约定的格式）：kind 是 parse', async () => {
    server.use(http.get(`${API}/api/users`, () => HttpResponse.json([])))
    const cause = new TypeError('响应体不是 { code, message, data }')
    const error = await failure(
      client({
        unwrap: () => {
          throw cause
        },
      })
        .get('users')
        .json(),
    )
    expect(error).toMatchObject({ kind: 'parse', cause, data: [] })
  })

  it('只作用于成功响应的 .json()：错误响应体和 .text() 都不解包', async () => {
    server.use(
      http.get(`${API}/api/users`, () =>
        HttpResponse.json<Envelope>({ code: 500, message: '出错了' }, { status: 500 }),
      ),
      http.get(`${API}/api/plain`, () => HttpResponse.text('hello')),
    )
    const error = await failure(client({ unwrap }).get('users').json())
    expect(error).toMatchObject({ kind: 'http', data: { code: 500, message: '出错了' } })
    await expect(client({ unwrap }).get('plain').text()).resolves.toBe('hello')
  })
})
