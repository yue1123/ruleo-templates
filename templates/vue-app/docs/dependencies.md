# 依赖和环境变量

## 依赖

- 只用 pnpm。应用的依赖在根目录 `pnpm add`，请求层的用 `pnpm --filter @local/http add`；检查工具和 MSW 只装在根目录
- 同一件事只用一个库：文案用 vue-i18n，请求用 `@/api/http`，请求缓存用 TanStack Query，mock 用 MSW，样式用 Tailwind，逐帧动画用 `@ruleo/frame`
- 工具函数先用原生 API（到 ES2023 为止，`toSorted`、`structuredClone` 等），没有的（`debounce`、`isEqual`、`groupBy` 等）用 `es-toolkit`，不自己手写，也不装 lodash
- 刚发布不到 1 天的版本装不上是预期的，不要改 `pnpm-workspace.yaml` 的设置
- 新依赖带安装脚本时 `pnpm install` 会失败：告诉用户是哪个包、脚本做什么，由用户决定是否运行 `pnpm approve-builds`

## 环境变量

- 团队共用、可以公开的写进 `.env` 或 `.env.<环境>`，会提交；类型由 `pnpm dev` / `pnpm build` 生成到 `src/environment.d.ts`，不要手改
- 密钥和只在自己机器上用的写进 `.env.local`，不提交
