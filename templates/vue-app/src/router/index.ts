import { createRouter, createWebHistory } from 'vue-router'
import { routes, handleHotUpdate } from 'vue-router/auto-routes'

/** 路由表由 vite.config.ts 里的 conventions({ fileRoutes: true }) 按 src/pages/ 的目录结构生成，不要在这里手写路由 */
export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 增删页面时不刷新页面就更新路由
if (import.meta.hot) {
  handleHotUpdate(router)
}
