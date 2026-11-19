import { createRouter, createWebHistory } from 'vue-router'

// 起始页，开始写自己的页面时换掉（见 WelcomeView.vue 开头的说明）
import WelcomeView from '@/views/WelcomeView.vue'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [{ path: '/', name: 'home', component: WelcomeView }],
})
