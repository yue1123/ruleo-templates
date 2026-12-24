import { http as mock, HttpResponse } from 'msw'

import { server } from '@/mocks/server'

import { http, upload } from './http'

// 接口测试的写法示例，也守着请求实例的配置：地址写成 '/api/xxx' 的 mock 要能接住
describe('请求实例', () => {
  it('http：相对地址的请求能被 mock 接住', async () => {
    server.use(mock.get('/api/ping', () => HttpResponse.json({ ok: true })))
    await expect(http.get('ping').json()).resolves.toEqual({ ok: true })
  })

  it('upload：发出请求体，返回响应', async () => {
    server.use(
      mock.post('/api/files', async ({ request }) => HttpResponse.json(await request.text())),
    )
    await expect(upload('files', { body: new Blob(['hello']) }).json()).resolves.toBe('hello')
  })

  it.each([
    ['http', (body: FormData) => http.post('files', { body })],
    ['upload', (body: FormData) => upload('files', { body })],
  ])('%s：上传 FormData，mock 里能读到文件名和内容', async (_name, send) => {
    server.use(
      mock.post('/api/files', async ({ request }) => {
        const formData = await request.formData()
        const file = formData.get('file') as File
        return HttpResponse.json({ name: file.name, text: await file.text() })
      }),
    )
    const body = new FormData()
    body.append('file', new File(['你好'], '头像.txt'))
    await expect(send(body).json()).resolves.toEqual({ name: '头像.txt', text: '你好' })
  })
})
