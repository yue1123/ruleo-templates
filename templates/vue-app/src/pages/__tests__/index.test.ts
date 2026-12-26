import { mount } from '@vue/test-utils'
import { http, HttpResponse } from 'msw'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'

import { i18n } from '@/locales'
import { server } from '@/mocks/server'

import HomePage from '../index.vue'

function mountPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return mount(HomePage, { global: { plugins: [i18n, [VueQueryPlugin, { queryClient }]] } })
}

describe('起始页', () => {
  it('点击后先显示请求中，再换成接口返回的内容，每次都不一样', async () => {
    const wrapper = mountPage()
    const button = wrapper.get('button')
    expect(button.text()).toBe('Hello World')

    await button.trigger('click')
    expect(button.text()).toBe('请求中…')
    expect(button.attributes('disabled')).toBeDefined()
    await vi.waitFor(() => {
      expect(button.text()).toContain('from ruleo')
    })
    expect(button.attributes('disabled')).toBeUndefined()

    const first = button.text()
    await button.trigger('click')
    await vi.waitFor(() => {
      expect(button.text()).toContain('from ruleo')
    })
    expect(button.text()).not.toBe(first)
  })

  it('接口出错时说明请求失败，再点一次重新请求', async () => {
    server.use(
      http.get('/api/greeting', () => new HttpResponse(null, { status: 500 }), { once: true }),
    )
    const wrapper = mountPage()
    const button = wrapper.get('button')
    await button.trigger('click')
    await vi.waitFor(() => {
      expect(button.text()).toBe('请求失败，点击重试')
    })

    await button.trigger('click')
    await vi.waitFor(() => {
      expect(button.text()).toContain('from ruleo')
    })
  })
})
