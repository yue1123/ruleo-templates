// 把错误变成给用户看的一句话，按当前语言翻译。全局的错误提示（main.ts）和页面里的「加载失败」都用它，
// 不要直接显示 error.message：除了后端给的提示，它是给排查问题的人看的英文

import { i18n } from '@/locales'
import { isRequestError } from '@/api/http'

export function getErrorMessage(error: unknown): string {
  const { t } = i18n.global
  if (!isRequestError(error)) return t('errors.unknown')
  if (error.status === 401) return t('errors.unauthorized')
  switch (error.kind) {
    case 'network': {
      return t('errors.network')
    }
    case 'timeout': {
      return t('errors.timeout')
    }
    case 'http': {
      const status = error.status ?? 0
      return t(status >= 500 ? 'errors.server' : 'errors.http', { status })
    }
    case 'parse': {
      return t('errors.parse')
    }
    case 'business': {
      // 后端给的提示原样显示
      return error.message
    }
    case 'aborted': {
      return t('errors.aborted')
    }
  }
}
