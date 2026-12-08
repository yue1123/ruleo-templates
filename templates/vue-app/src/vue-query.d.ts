// TanStack Query 的类型扩展：查询和修改的 meta 里能写哪些字段

import '@tanstack/vue-query'

interface RequestMeta extends Record<string, unknown> {
  /** 失败时不显示全局错误提示（main.ts 的 QueryCache / MutationCache），由调用方自己处理错误 */
  silent?: boolean
}

declare module '@tanstack/vue-query' {
  interface Register {
    queryMeta: RequestMeta
    mutationMeta: RequestMeta
  }
}
