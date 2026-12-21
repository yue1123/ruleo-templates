import { mount } from '@vue/test-utils'

import { i18n } from '@/locales'

import HomePage from './index.vue'

describe('起始页', () => {
  it('点击按钮后计数加一', async () => {
    // 用到 $t、useI18n() 的组件，挂载时要装上 i18n
    const wrapper = mount(HomePage, { global: { plugins: [i18n] } })
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').text()).toBe('点击次数 1')
  })
})
