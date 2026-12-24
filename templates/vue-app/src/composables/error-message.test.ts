import { RequestError } from '@local/http'

import { i18n } from '@/locales'

import { getErrorMessage } from './error-message'

describe('getErrorMessage', () => {
  afterEach(() => {
    i18n.global.locale.value = 'zh'
  })

  it('按当前语言给出文案', () => {
    const error = new RequestError('http', undefined, { status: 503 })
    expect(getErrorMessage(error)).toBe('服务器出错了，请稍后重试（HTTP 503）')
    i18n.global.locale.value = 'en'
    expect(getErrorMessage(error)).toBe('Server error, please try again later (HTTP 503)')
  })

  it('业务失败显示后端给的提示', () => {
    expect(getErrorMessage(new RequestError('business', '库存不足'))).toBe('库存不足')
  })

  it('不是请求错误（多半是代码 bug）时只说出错了', () => {
    expect(getErrorMessage(new TypeError('x is undefined'))).toBe('出错了，请稍后重试')
  })
})
