import { defineConfig } from '@ruleo/eslint-config'

// tailwind：按 src/style.css 检查类名；tanstackQuery：检查 queryKey 漏写依赖等 TanStack Query 的用法
export default defineConfig({
  tsconfigRootDir: import.meta.dirname,
  vue: true,
  tailwind: { entryPoint: 'src/style.css' },
  tanstackQuery: true,
})
