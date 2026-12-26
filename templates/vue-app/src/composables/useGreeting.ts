import { useQuery } from '@tanstack/vue-query'

import { fetchGreeting } from '@/api/greeting'

/** 点按钮才请求：enabled 为 false 时不会自动发，调用返回的 refetch() 才发。打开页面就要的数据去掉这一项 */
export function useGreeting() {
  return useQuery({
    queryKey: ['greeting'],
    queryFn: ({ signal }) => fetchGreeting(signal),
    enabled: false,
  })
}
