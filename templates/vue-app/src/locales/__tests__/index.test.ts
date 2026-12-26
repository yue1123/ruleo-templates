import { i18n, setLocale } from '@/locales'

describe('setLocale', () => {
  afterEach(async () => {
    await setLocale('zh')
  })

  it('切换语言时下载文案，再切换', async () => {
    expect(i18n.global.t('home.title')).toBe('开始开发')
    expect(i18n.global.getLocaleMessage('en')).toEqual({})
    await setLocale('en')
    expect(i18n.global.t('home.title')).toBe('Start building')
    expect(document.documentElement.lang).toBe('en')
  })
})
