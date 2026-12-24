<script setup lang="ts">
import { RouterView } from 'vue-router'
import { VueQueryDevtools } from '@tanstack/vue-query-devtools'

import ToastList from '@/components/ToastList.vue'
</script>

<template>
  <RouterView />
  <ToastList />
  <!-- TanStack Query 开发工具：只在开发环境出现，生产构建里是空组件 -->
  <VueQueryDevtools />
</template>

<!-- 整个应用默认是深色，新页面不写颜色也看得清。:where() 的优先级是 0，在别处写的任何样式都能盖过它 -->
<style>
:where(html) {
  color: #f3f4f6;
  color-scheme: dark;
  background: #16171d;
}
</style>
