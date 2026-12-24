// 冒烟测试：每个页面都能打开、有内容、没有未处理的错误。
// 类型检查、lint 和组件测试都不经过 main.ts，应用启动不了（整页白屏）只有这里查得出来

import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'

/** 不带参数的页面地址，取自构建时生成的路由类型：新增页面自动检查到 */
function staticPaths(): string[] {
  const routes = readFileSync('src/route-map.d.ts', 'utf8').matchAll(
    /RouteRecordInfo<\s*'[^']*',\s*'(?<path>[^':]*)'/g,
  )
  return [...new Set(Array.from(routes, (route) => route.groups?.path ?? '/'))]
}

test('每个页面都能打开', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => {
    errors.push(error.message)
  })
  // 没有后端，生产构建里也没有 mock：接口一律当作连不上，页面这时也要有内容（如「加载失败，重试」）
  await page.route(
    (url) => url.pathname.startsWith('/api/'),
    (route) => route.abort(),
  )

  for (const path of staticPaths()) {
    await test.step(path, async () => {
      await page.goto(`.${path}`)
      await expect(page.locator('#app'), `${path} 是空白页`).not.toBeEmpty()
      expect(errors, `${path} 有未处理的错误`).toEqual([])
    })
  }
})
