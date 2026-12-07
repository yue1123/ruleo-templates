// Vue 预设：分层依赖方向（router → pages → components → composables → stores → api → types / utils）、
// 禁止循环依赖、依赖卫生和 Vue 特有的约束。违规时 `pnpm depcheck` 的报错写明了应该怎么改

import { defineConfig } from '@ruleo/depcruise-config'

export default defineConfig({ framework: 'vue' })
