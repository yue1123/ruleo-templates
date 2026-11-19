import { mount } from '@vue/test-utils'

import WelcomeView from './WelcomeView.vue'

describe('WelcomeView', () => {
  it('显示标题和要编辑的文件', () => {
    const wrapper = mount(WelcomeView)
    expect(wrapper.get('h1').text()).toBe('一切就绪')
    expect(wrapper.get('code').text()).toBe('src/views/WelcomeView.vue')
  })
})
