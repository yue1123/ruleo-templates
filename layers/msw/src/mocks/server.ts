import { setupServer } from 'msw/node'

import { handlers } from './handlers'

/** 测试用的 mock：由 test-setup.ts 启动；单个测试要换一种返回时用 server.use(...) 覆盖 */
export const server = setupServer(...handlers)
