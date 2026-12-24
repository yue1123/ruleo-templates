import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'

import { i18n } from '@/locales'
import { showError } from '@/composables/useToast'

import ToastList from './ToastList.vue'

describe('错误提示', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.runAllTimers()
    vi.useRealTimers()
  })

  it('显示提示，同样的文字只显示一条，过几秒自动消失', async () => {
    const wrapper = mount(ToastList, { global: { plugins: [i18n] } })
    showError('库存不足')
    showError('库存不足')
    await nextTick()
    expect(wrapper.findAll('p')).toHaveLength(1)
    expect(wrapper.get('[role=alert]').text()).toContain('库存不足')

    vi.runAllTimers()
    await nextTick()
    expect(wrapper.find('p').exists()).toBe(false)
  })

  it('可以手动关掉', async () => {
    const wrapper = mount(ToastList, { global: { plugins: [i18n] } })
    showError('网络连接失败')
    await nextTick()
    await wrapper.get('button').trigger('click')
    expect(wrapper.find('p').exists()).toBe(false)
  })
})
