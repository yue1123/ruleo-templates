import type { Greeting } from '@/types/greeting'

import { http } from '@/api/http'

export async function fetchGreeting(signal?: AbortSignal): Promise<Greeting> {
  return await http.get('greeting', { signal }).json<Greeting>()
}
