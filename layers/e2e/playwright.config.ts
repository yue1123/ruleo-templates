// 用真实浏览器跑的测试（pnpm test:e2e，e2e/ 目录）：先构建，再打开构建出来的应用

import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.cache/playwright',
  reporter: 'list',
  use: {
    // 用机器上装好的 Chrome，不另外下载浏览器；没有 Chrome 的机器（如 CI）先跑一次 pnpm exec playwright install chrome
    channel: 'chrome',
    // 由下面的 wait 从 vite preview 的输出里取得
    baseURL: process.env.PREVIEW_URL,
  },
  webServer: {
    command: 'vite build && vite preview',
    // 不带颜色，下面的正则才认得出地址。Playwright 会另外设 FORCE_COLOR，Node 为此反复警告，一并关掉
    env: { NO_COLOR: '1', NODE_NO_WARNINGS: '1' },
    // 端口被占用时 vite preview 会换一个，所以从输出里读地址，不写死端口
    wait: { stdout: /Local:\s+(?<preview_url>http:\S+)/ },
  },
})
