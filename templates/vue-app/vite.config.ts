// 约定（路径别名读 tsconfig、环境变量类型、构建元数据、约定式路由）和测试默认值来自 @ruleo/vite-config，
// 这里只写本应用自己的配置

import { msw } from 'msw/vite'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

import { conventions } from '@ruleo/vite-config'
import { testing } from '@ruleo/vite-config/vitest'

export default defineConfig({
  plugins: [
    vue(),
    // fileRoutes：约定式路由，src/pages/ 下的 .vue 都是页面，路径按目录结构生成；
    // 页面旁边的 components/ 不生成路由；路由类型写到 src/route-map.d.ts（要提交）
    conventions({ fileRoutes: true }),
    testing(),
    // dev 时提供 MSW 的 worker 脚本（src/mocks/）。worker-only：只提供脚本，由 main.ts 用 setupWorker 启动；
    // 这个模式在 build 时也会把脚本写进 dist/，生产环境用不到，所以只在 dev（serve）时启用
    { ...msw({ mode: 'worker-only' }), apply: 'serve' },
  ],
})
