/// <reference types="vitest/config" />
// 约定（路径别名读 tsconfig、环境变量类型、构建元数据、约定式路由、测试默认值）来自 @ruleo/vite-config，
// 这里只写本应用自己的配置；第一行给 test 字段带上类型（Vitest 官方写法）

import { msw } from 'msw/vite'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

import { conventions } from '@ruleo/vite-config'

export default defineConfig({
  // vue-i18n 的编译开关：只用 Composition API，组件（I18nT）用到时显式引入、不全局注册，生产构建不带 devtools 支持。
  // 不写时构建照样能用，但这些都会打进包里、开发时控制台有警告。值要写成布尔字面量
  define: {
    __VUE_I18N_FULL_INSTALL__: false,
    __VUE_I18N_LEGACY_API__: false,
    __INTLIFY_PROD_DEVTOOLS__: false,
  },
  plugins: [
    vue(),
    tailwindcss(),
    // fileRoutes：约定式路由，src/pages/ 下的 .vue 都是页面，路径按目录结构生成；
    // 页面旁边的 components/ 不生成路由；路由类型写到 src/route-map.d.ts（要提交）
    conventions({ fileRoutes: true }),
    // dev 时提供 MSW 的 worker 脚本（src/mocks/）。worker-only：只提供脚本，由 main.ts 用 setupWorker 启动；
    // 这个模式在 build 时也会把脚本写进 dist/，生产环境用不到，所以只在 dev（serve）时启用
    { ...msw({ mode: 'worker-only' }), apply: 'serve' },
  ],
})
