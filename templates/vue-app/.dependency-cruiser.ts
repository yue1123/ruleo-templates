// Vue 预设：分层依赖方向（router → pages → components → composables → stores → api → types / utils）、
// 禁止循环依赖、依赖卫生和 Vue 特有的约束。违规时 `pnpm depcheck` 的报错写明了应该怎么改

import { defineConfig } from '@ruleo/depcruise-config'

export default defineConfig({
  framework: 'vue',
  // 路径别名 @/ 写在这份里，tsconfig.json 只是入口
  tsConfig: 'tsconfig.app.json',
  // 请求层是本地包 packages/http：请求库（ky 等）只能在包里用，应用里只有 api 层能引用这个包
  httpPackage: 'packages/http',
})
