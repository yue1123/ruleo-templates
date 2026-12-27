# 依赖、环境变量和模板升级

## 依赖

- 只用 pnpm。应用的依赖在根目录 `pnpm add`，请求层的用 `pnpm --filter @local/http add`；检查工具和 MSW 只装在根目录
- 同一件事只用一个库：文案用 vue-i18n，请求用 `@/api/http`，请求缓存用 TanStack Query，mock 用 MSW，样式用 Tailwind，逐帧动画用 `@ruleo/frame`
- 工具函数先用原生 API（到 ES2023 为止，`toSorted`、`structuredClone` 等），没有的（`debounce`、`isEqual`、`groupBy` 等）用 `es-toolkit`，不自己手写，也不装 lodash
- 刚发布不到 1 天的版本装不上是预期的，不要改 `pnpm-workspace.yaml` 的设置
- 新依赖带安装脚本时 `pnpm install` 会失败：告诉用户是哪个包、脚本做什么，由用户决定是否运行 `pnpm approve-builds`

## 升级依赖

不要逐个手改版本号，用 ruleo：它会避开和别的依赖冲突的版本，装不上时自动还原。

1. `pnpm ruleo deps list` 看能升什么，不改文件
2. `pnpm ruleo deps update --minor` 升级全部不跨大版本的，会自己运行 `pnpm install`
3. 跑 `pnpm verify`

- 只升其中几个：`pnpm ruleo deps update <名字> --minor`
- 大版本先看 changelog、和用户确认，再 `pnpm ruleo deps update <名字>`。不写 `--minor` 就是升到最新，会跨大版本
- 列在「暂时不能升」里的不要强行升，后面写着是谁不允许

## 环境变量

- 团队共用、可以公开的写进 `.env` 或 `.env.<环境>`，会提交；类型由 `pnpm dev` / `pnpm build` 生成到 `src/environment.d.ts`，不要手改
- 密钥和只在自己机器上用的写进 `.env.local`，不提交

## 跟上新的模板

项目创建以后，模板的改动用 `pnpm ruleo upgrade-template` 合并进来，项目自己的改动会保留。用户要求时才做：

1. 工作区要干净，先提交或挪走没提交的改动
2. `pnpm ruleo upgrade-template --patch` 看会改什么，不写文件；再去掉 `--patch` 升级
3. 退出码是 `1` 说明有冲突：能合并的已经写进文件了，**不要重新运行**。`pnpm ruleo upgrade-template --conflicts` 列出还没处理完的和两边各是什么，处理好一个就 `git add` 那一个文件，不要用 `git add -A`
4. `pnpm install`，再跑 `pnpm verify`

它会改到 lint、hooks 这些关键配置，提交前让用户看过。
