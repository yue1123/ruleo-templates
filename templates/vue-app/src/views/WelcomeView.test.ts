import { mount } from '@vue/test-utils'

import WelcomeView from './WelcomeView.vue'

describe('WelcomeView', () => {
  it('点选一层后显示它的目录和职责', async () => {
    const wrapper = mount(WelcomeView)
    await wrapper.get('button[aria-label^="components"]').trigger('click')
    expect(wrapper.get('.detail-path').text()).toBe('src/components/')
    expect(wrapper.get('button[aria-label^="components"]').attributes('aria-pressed')).toBe('true')
  })
})
