import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'

import HomeView from './HomeView.vue'

describe('HomeView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('点击按钮后计数加一', async () => {
    const wrapper = mount(HomeView)
    await wrapper.get('button').trigger('click')
    expect(wrapper.get('button').text()).toBe('count is 1')
  })
})
