// vue-i18n 的实例：main.ts 装上它，页面和组件里用 useI18n() 的 t，文案里夹着标签时用 I18nT。
// 文案在 lang/<语言>.json，以 zh.json 为准；不要手改，用 x18n 的命令增删改

import { createI18n } from 'vue-i18n'

/** 文案的结构以中文为准：其他语言缺了、多了 key，pnpm i18n 会报 */
import type zh from './lang/zh.json'

type Messages = typeof zh
export type Locale = 'en' | 'zh'

const FALLBACK_LOCALE = 'zh'

/** 每种语言单独打包，用到时才下载 */
const loaders = import.meta.glob<Messages>('./lang/*.json', { import: 'default' })

export const i18n = createI18n<[Messages], Locale, false>({
  // 只用 Composition API（useI18n），vite.config.ts 里关掉了 Legacy API
  legacy: false,
  locale: FALLBACK_LOCALE,
  fallbackLocale: FALLBACK_LOCALE,
})

/** 已经下载过的语言。不看 i18n 的 availableLocales：没下载时它也列出当前语言 */
const loaded = new Set<Locale>()

async function loadMessages(locale: Locale): Promise<void> {
  if (loaded.has(locale)) return
  const messages = await loaders[`./lang/${locale}.json`]?.()
  if (!messages) return
  i18n.global.setLocaleMessage(locale, messages)
  loaded.add(locale)
}

/** 切换语言：先下载文案再切，页面上不会闪过 key。没翻译的 key 显示中文，所以中文总会加载 */
export async function setLocale(locale: Locale): Promise<void> {
  const needed = new Set([FALLBACK_LOCALE, locale] as const)
  await Promise.all(Array.from(needed, (each) => loadMessages(each)))
  i18n.global.locale.value = locale
  document.documentElement.lang = locale
}
