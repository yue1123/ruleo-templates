import { mount } from '@vue/test-utils'

import WelcomeView from './WelcomeView.vue'

describe('WelcomeView', () => {
  it('点击按钮后计数加一', async () => {
    const wrapper = mount(WelcomeView)
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').text()).toBe('点击次数：1')
  })
})
