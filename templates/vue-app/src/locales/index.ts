// vue-i18n 的实例：main.ts 装上它，页面和组件里用 useI18n() 的 t，文案里夹着标签时用 I18nT。
// 文案在同目录的 <语言>.json，以 zh.json 为准；不要手改，用 x18n 的命令增删改（见 AGENTS.md「界面文案」）

import { createI18n } from 'vue-i18n'

import en from './en.json'
import zh from './zh.json'

/** 文案的结构以中文为准：其他语言缺了、多了 key，pnpm i18n 会报 */
type MessageSchema = typeof zh

export const i18n = createI18n<[MessageSchema], 'en' | 'zh', false>({
  // 只用 Composition API（useI18n），vite.config.ts 里关掉了 Legacy API
  legacy: false,
  locale: 'zh',
  fallbackLocale: 'zh',
  messages: { zh, en },
})
