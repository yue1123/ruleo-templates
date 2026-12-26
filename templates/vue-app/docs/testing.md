# 测试

Vitest + Vue Test Utils，接口由 MSW 模拟。

- 测试放在源文件旁边的 `__tests__/`：`composables/useCounter.ts` 的测试是 `composables/__tests__/useCounter.test.ts`，组件的是 `components/UserCard/__tests__/index.test.ts`。`packages/` 下的包放各自的 `test/`
- 测试配置写在 `vite.config.ts` 的 `test` 字段，不另建 `vitest.config.ts`
- 用到文案的组件要装上 i18n：`mount(Xxx, { global: { plugins: [i18n] } })`，`i18n` 从 `@/locales` 引入。中文在测试开始前已经加载，要测别的语言先 `await setLocale('en')`
- 用到 TanStack Query 的，每个用例新建一个 `QueryClient`（`retry: false`），通过 `VueQueryPlugin` 装上，例子见 `src/pages/__tests__/index.test.ts`
- 单个测试要换一种接口返回时用 `server.use(...)`；上传文件照常传 `FormData`，在 mock 里用 `await request.formData()` 断言
- 用了 `@ruleo/frame` 的：`vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })`，再用 `vi.advanceTimersToNextFrame()` 一帧一帧推进
- 只跑一个文件：`pnpm test src/composables/__tests__/useCounter.test.ts`。`packages/http` 的用 `pnpm --filter @local/http test`

新写或改过测试后跑一次 `pnpm test:repeat`，把改动影响到的测试各跑 10 遍。失败的要改稳定，不要加 `retry`：多半是点按钮之前没等数据加载完（先 `vi.waitFor`），或用到了上一遍留下的状态（准备工作写在 `beforeEach` 里）。

`e2e/` 用真实浏览器跑：`smoke.test.ts` 打开每个不带参数的页面，新增页面自动检查到，不用改它。
