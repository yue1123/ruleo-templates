// 接口 mock：开发环境（mocks/browser.ts）和测试（mocks/server.ts）共用，按 types/ 里的类型返回数据

import type { HttpHandler } from 'msw'

import { http, delay, HttpResponse } from 'msw'

import type { Greeting } from '@/types/greeting'

/**
 * 每请求一次换下一句，轮完从头来：点按钮时看得出是新的响应
 * @yields 下一句问候语
 */
function* rotateGreetings(): Generator<string, never> {
  while (true) yield* ['Hello World', '你好，世界', 'Hola Mundo', 'こんにちは世界', 'Hallo Welt']
}
const greetings = rotateGreetings()

export const handlers: HttpHandler[] = [
  http.get('/api/greeting', async () => {
    // 模拟真实接口的耗时：浏览器里随机 100～400 毫秒，测试里几乎不等
    await delay()
    return HttpResponse.json<Greeting>({ message: `${greetings.next().value} from ruleo` })
  }),
]
