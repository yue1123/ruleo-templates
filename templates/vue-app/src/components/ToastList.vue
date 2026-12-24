<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { useToast } from '@/composables/useToast'

const { t } = useI18n()
const { messages, dismiss } = useToast()
</script>

<template>
  <!-- role="alert"：内容变化时读屏软件立即读出来，所以没有提示时容器也留在页面上 -->
  <div class="toasts" role="alert">
    <p v-for="message in messages" :key="message" class="toast">
      {{ message }}
      <button type="button" class="close" :aria-label="t('common.close')" @click="dismiss(message)">
        ×
      </button>
    </p>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  inset: 1rem 1rem auto;
  z-index: 1000;
  display: grid;
  gap: 0.5rem;
  justify-items: center;
  pointer-events: none;
}

/* 文字和背景都写死，浅色、深色模式下都看得清 */
.toast {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  max-width: 32rem;
  padding: 0.6rem 0.75rem 0.6rem 1rem;
  margin: 0;
  font:
    0.9rem/1.5 system-ui,
    sans-serif;
  color: #ffffff;
  overflow-wrap: anywhere;
  pointer-events: auto;
  background: #b42318;
  border-radius: 8px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 25%);
}

.close {
  padding: 0 0.35rem;
  font: inherit;
  font-size: 1.1rem;
  line-height: 1;
  color: inherit;
  cursor: pointer;
  background: none;
  border: 0;
  border-radius: 4px;
}

.close:focus-visible {
  outline: 2px solid currentcolor;
}
</style>
