import { defineConfig } from '@ruleo/eslint-config'

// 本包没有 .vue，也不用 TanStack Query：只用默认规则
export default defineConfig({ tsconfigRootDir: import.meta.dirname })
