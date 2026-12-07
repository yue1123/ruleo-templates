import { mount } from '@vue/test-utils'

import HomePage from './index.vue'

describe('起始页', () => {
  it('点击按钮后计数加一', async () => {
    const wrapper = mount(HomePage)
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').text()).toBe('点击次数 1')
  })
})
