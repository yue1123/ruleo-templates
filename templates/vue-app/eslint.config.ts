import { defineConfig } from '@ruleo/eslint-config'

// tanstackQuery：检查 queryKey 漏写依赖等 TanStack Query 的用法
export default defineConfig({
  tsconfigRootDir: import.meta.dirname,
  vue: true,
  tanstackQuery: true,
})
