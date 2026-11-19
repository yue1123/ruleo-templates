<script setup lang="ts">
import { useCounterStore } from '@/stores/counter.ts'

const counter = useCounterStore()
</script>

<template>
  <main class="home">
    <h1>Hello</h1>
    <button type="button" @click="counter.increment()">count is {{ counter.count }}</button>
  </main>
</template>

<style scoped>
.home {
  padding: 2rem;
}
</style>
