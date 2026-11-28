<script setup lang="ts">
import { RouterView } from 'vue-router'
import { VueQueryDevtools } from '@tanstack/vue-query-devtools'
</script>

<template>
  <RouterView />
  <!-- TanStack Query 开发工具：只在开发环境出现，生产构建里是空组件 -->
  <VueQueryDevtools />
</template>
