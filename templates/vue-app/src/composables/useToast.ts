// 页面顶部的错误提示：showError 在哪里都能调用（main.ts 的全局错误处理、composables 里自己处理的错误），由 App.vue 里的 ToastList 显示。
// 选定组件库以后，把 showError 改成调用它的消息提示（如 ElMessage.error(message)），删掉 useToast 和 ToastList.vue

import { ref, readonly } from 'vue'

/** 多久之后自动消失（毫秒） */
const DURATION = 5000

const messages = ref<string[]>([])

function dismiss(message: string): void {
  messages.value = messages.value.filter((item) => item !== message)
}

/** 显示一条错误提示。同样的文字正在显示时不重复弹（几个请求同时失败） */
export function showError(message: string): void {
  if (messages.value.includes(message)) return
  messages.value.push(message)
  setTimeout(() => {
    dismiss(message)
  }, DURATION)
}

export function useToast() {
  return { messages: readonly(messages), dismiss }
}
