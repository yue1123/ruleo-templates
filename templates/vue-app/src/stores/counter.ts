import { ref } from 'vue'
import { defineStore } from 'pinia'

/** 客户端 UI 状态；服务端数据不要放在 store 里 */
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  function increment(): void {
    count.value += 1
  }
  return { count, increment }
})
