// @vitest-environment jsdom
// createUpload 的行为说明。上传用 XMLHttpRequest，Node 里没有，所以这个文件在 jsdom 里跑

import { setupServer } from 'msw/node'
import { http, delay, HttpResponse } from 'msw'
import { it, vi, expect, describe, afterAll, afterEach, beforeAll } from 'vitest'

import type { HttpOptions } from '../src/create-http'
import type { Upload, UploadProgress } from '../src/create-upload'

import { createHttp } from '../src/create-http'
import { RequestError } from '../src/request-error'
import { createUpload } from '../src/create-upload'

// 和页面同源：jsdom 的 XMLHttpRequest 照浏览器的规则执行，跨域要先发预检请求
const API = location.origin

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

function client(options: HttpOptions = {}): Upload {
  return createUpload(createHttp({ prefix: `${API}/api`, ...options }))
}

/** 等上传失败，返回抛出的错误 */
async function failure(promise: Promise<unknown>): Promise<RequestError> {
  try {
    await promise
  } catch (error) {
    expect(error).toBeInstanceOf(RequestError)
    return error as RequestError
  }
  throw new Error('上传应当失败')
}

describe('发送', () => {
  it('默认用 POST，请求体原样发出，.json() 拿到响应体', async () => {
    server.use(
      http.post(`${API}/api/files`, async ({ request }) =>
        HttpResponse.json({ received: await request.text() }),
      ),
    )
    await expect(client()('files', { body: new Blob(['hello']) }).json()).resolves.toEqual({
      received: 'hello',
    })
  })

  it('方法、请求头、查询参数和 ky 的写法一样', async () => {
    server.use(
      http.put(`${API}/api/parts/0`, ({ request }) =>
        HttpResponse.json([
          request.headers.get('X-Checksum'),
          new URL(request.url).searchParams.get('id'),
        ]),
      ),
    )
    const result = client()('parts/0', {
      method: 'put',
      body: new Blob(['x']),
      headers: { 'X-Checksum': 'abc' },
      searchParams: { id: 'u1' },
    })
    await expect(result.json()).resolves.toEqual(['abc', 'u1'])
  })

  it('FormData 由浏览器写 Content-Type，带上分隔符', async () => {
    server.use(
      http.post(`${API}/api/avatar`, ({ request }) =>
        HttpResponse.json(request.headers.get('Content-Type')),
      ),
    )
    const body = new FormData()
    body.append('file', new Blob(['x']), 'a.png')
    await expect(client()('avatar', { body }).json()).resolves.toMatch(
      /^multipart\/form-data; boundary=/,
    )
  })

  it('直接 await 拿到 Response，可以读响应头', async () => {
    server.use(
      http.put(
        `${API}/api/parts/0`,
        () => new HttpResponse(undefined, { status: 204, headers: { ETag: '"e1"' } }),
      ),
    )
    const response = await client()('parts/0', { method: 'put', body: new Blob(['x']) })
    expect(response.status).toBe(204)
    expect(response.headers.get('ETag')).toBe('"e1"')
  })

  it('onProgress 报告已经发出的字节数，最后等于总数', async () => {
    server.use(http.post(`${API}/api/files`, () => HttpResponse.json({})))
    const onProgress = vi.fn<(progress: UploadProgress) => void>()
    await client()('files', { body: new Blob(['hello']), onProgress })
    expect(onProgress).toHaveBeenLastCalledWith({ loaded: 5, total: 5 })
  })
})

describe('token、401、解包、上报沿用传进来的实例', () => {
  it('带上 token，解包后返回 data', async () => {
    server.use(
      http.post(`${API}/api/files`, ({ request }) =>
        HttpResponse.json({ code: 0, data: request.headers.get('Authorization') }),
      ),
    )
    const upload = client({
      getToken: () => 'abc',
      unwrap: (body) => (body as { data: unknown }).data,
    })
    await expect(upload('files', { body: new Blob(['x']) }).json()).resolves.toBe('Bearer abc')
  })

  it('收到 401 时调用 onUnauthorized 和 onError', async () => {
    server.use(http.post(`${API}/api/files`, () => new HttpResponse(undefined, { status: 401 })))
    const onUnauthorized = vi.fn<(error: RequestError) => void>()
    const onError = vi.fn<(error: RequestError) => void>()
    const upload = client({ onUnauthorized, onError })
    const error = await failure(upload('files', { body: new Blob(['x']) }))
    expect(onUnauthorized).toHaveBeenCalledExactlyOnceWith(error)
    expect(onError).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('直传云存储：用不带配置的实例，地址写完整，不会带上自己的 token', async () => {
    // 云存储跨域：浏览器先发 OPTIONS 预检，两个响应都要允许跨域
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'PUT',
    }
    server.use(
      http.options('http://oss.test/bucket/a.png', () => new HttpResponse(undefined, { headers })),
      http.put('http://oss.test/bucket/a.png', ({ request }) =>
        HttpResponse.text(request.headers.get('Authorization') ?? '没有 token', { headers }),
      ),
    )
    const uploadToStorage = createUpload(createHttp())
    const result = uploadToStorage('http://oss.test/bucket/a.png?sign=1', {
      method: 'put',
      body: new Blob(['x']),
    })
    await expect(result.text()).resolves.toBe('没有 token')
  })
})

describe('失败时抛的错误和 http 一样', () => {
  it('HTTP 错误：kind 是 http，带状态码和响应体', async () => {
    server.use(
      http.post(`${API}/api/files`, () =>
        HttpResponse.json({ message: '文件太大' }, { status: 413 }),
      ),
    )
    const error = await failure(client()('files', { body: new Blob(['x']) }))
    expect(error).toMatchObject({ kind: 'http', status: 413, data: { message: '文件太大' } })
  })

  it('连不上服务器：kind 是 network', async () => {
    server.use(http.post(`${API}/api/files`, () => HttpResponse.error()))
    const error = await failure(client()('files', { body: new Blob(['x']) }))
    expect(error.kind).toBe('network')
  })

  it.each([
    ['传到一半取消', false],
    ['开始前就已经取消', true],
  ])('%s：kind 是 aborted', async (_, isAbortedEarly) => {
    server.use(
      http.post(`${API}/api/files`, async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    const controller = new AbortController()
    if (isAbortedEarly) controller.abort()
    const request = client()('files', { body: new Blob(['x']), signal: controller.signal })
    setTimeout(() => {
      controller.abort()
    }, 20)
    expect(await failure(request)).toMatchObject({ kind: 'aborted' })
  })

  it('写了 timeout 才限时：kind 是 timeout', async () => {
    server.use(
      http.post(`${API}/api/files`, async () => {
        await delay(1000)
        return HttpResponse.json({})
      }),
    )
    const error = await failure(client()('files', { body: new Blob(['x']), timeout: 50 }))
    expect(error.kind).toBe('timeout')
  })
})
