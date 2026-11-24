# AGENTS.md

Vue 3 + Vite + Vue Router + Pinia 的单页应用。质量工具的规则都在 `@ruleo/*` 共享包里，本项目的配置文件只写项目自己的信息。

## 命令

- `pnpm verify`：**改完代码必须跑**，依次执行 typecheck、lint、lint:style、depcheck、test
- `pnpm lint:fix`：自动修复（import 排序等），先跑它再手动改剩下的
- `pnpm dev` / `pnpm build`：开发服务器 / 构建
- 单项检查：`pnpm typecheck`、`pnpm lint`、`pnpm lint:style`、`pnpm depcheck`、`pnpm test`

## 代码放在哪

`src/` 按层组织，依赖只能从上往下，类型引用（`import type`）也算，由 `pnpm depcheck` 检查：

```
router → views → components → composables → stores → api → types / utils
```

| 目录           | 放什么                          | 注意                                            |
| -------------- | ------------------------------- | ----------------------------------------------- |
| `router/`      | 路由表                          |                                                 |
| `views/`       | 页面，组合组件和逻辑            | 不同页面之间不能互相引用                        |
| `components/`  | 可复用组件，数据通过 props 传入 | **不能直接调用 api**，经过 composables 或 store |
| `composables/` | 组合式函数，业务逻辑            |                                                 |
| `stores/`      | Pinia store                     | 可以调用 api                                    |
| `api/`         | 请求函数，DTO → 领域模型的转换  | 只能引用 types、utils                           |
| `types/`       | 领域模型类型                    | 不引用任何层                                    |
| `utils/`       | 纯函数                          | 只能引用 types                                  |

用到哪层再建哪个目录。depcheck 的报错写明了该把代码挪到哪一层，照着改，不要关规则。

## 代码约定

- `.vue` 用 `<script setup lang="ts">`
- 只用命名导出，`export default` 只在配置文件和 `.vue` 里出现
- 用 `@/` 引用 `src/`，类型导入用 `import type`
- 测试和源文件放在一起：`Xxx.vue` 旁边放 `Xxx.test.ts`（Vitest + Testing Library）

## 检查没过时

- 修代码，不要放宽检查：不改 lint / tsconfig / 依赖检查的配置，不加 `eslint-disable`（确实需要时必须点名规则并写原因）
- Git hooks 失败时按输出的第一行修改，**不要用 `--no-verify` 或 `LEFTHOOK=0` 跳过**
- 提交被 `risky-paths` 拦下（改了关键配置）：先尝试去掉这些改动；确实需要的，停下来把清单和理由告诉用户，由用户运行 `approve`，**不要自己运行**
- 提交信息用 Conventional Commits（`feat:` / `fix:` / `docs:` …）

## 依赖

- 只用 pnpm
- `pnpm-workspace.yaml` 设置了只安装发布满 1 天的版本：刚发布的版本装不上是预期的，不要调低这个设置
- 新依赖带安装脚本时 `pnpm install` 会失败：告诉用户是哪个包，由用户决定是否运行 `pnpm approve-builds`
