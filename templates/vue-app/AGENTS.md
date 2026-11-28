# AGENTS.md

Vue 3 + Vite + Vue Router + Pinia + TanStack Query 的单页应用，接口在开发和测试时由 MSW 模拟。质量工具的规则都在 `@ruleo/*` 共享包里，本项目的配置文件只写项目自己的信息。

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
| `composables/` | 组合式函数，业务逻辑            | 服务端数据在这里用 TanStack Query 封装          |
| `stores/`      | Pinia store                     | 可以调用 api                                    |
| `api/`         | 请求函数，DTO → 领域模型的转换  | 只能引用 types、utils                           |
| `types/`       | 领域模型类型                    | 不引用任何层                                    |
| `utils/`       | 纯函数                          | 只能引用 types                                  |

`src/mocks/` 不属于任何一层：放 MSW 的接口 mock，业务代码不能引用它，它只能引用 api（DTO 类型）、types、utils。

用到哪层再建哪个目录。depcheck 的报错写明了该把代码挪到哪一层，照着改，不要关规则。

## 接口数据怎么写

一个接口按这个顺序加：

1. `api/xxx.ts`：DTO 类型（和后端字段一致）+ 请求函数，返回前把 DTO 转成 `types/` 里的领域模型
2. `mocks/handlers.ts`：按 DTO 类型写这个接口的 mock，开发和测试都用它
3. `composables/useXxx.ts`：用 `@tanstack/vue-query` 的 `useQuery` / `useMutation` 封装，组件和页面只调用 `useXxx`
4. 测试里需要换一种返回（出错、空列表）时，用 `server.use(...)` 覆盖（`server` 来自 `@/mocks/server`），每个测试结束后自动复原

- `@tanstack/vue-query` 只能在 `composables/` 里用（入口 `main.ts`、`App.vue` 除外），由 `pnpm depcheck` 检查。`queryFn` 里用到的变量都要写进 `queryKey`，由 `pnpm lint` 检查
- 开发时是否用 mock 由 `.env.development` 的 `VITE_ENABLE_MOCK` 决定：后端接口能用了就改成 `false`；没写 mock 的请求照常发到真实接口。生产构建里没有 mock 代码
- 测试里没写 mock 的请求直接失败，不会打到真实接口
- 开发时页面右下角的按钮打开 TanStack Query 的开发工具，能看到每个查询的缓存和状态

## 动画

- 普通的界面动画（显示隐藏、展开收起、hover）用 CSS transition、Vue 的 `<Transition>` 或 `element.animate()`，浏览器能在主线程之外执行，不要写逐帧的 JS
- 必须逐帧执行时（跟随指针、拖拽、滚动联动、canvas），用 `@ruleo/frame`，不要直接调 `requestAnimationFrame`（`pnpm lint` 会拦下）：
  - 读 DOM（`getBoundingClientRect`、`offsetWidth`、`scrollTop`）放 `frame.read`，写 DOM（`style`、`classList`）放 `frame.render`，计算放 `frame.update`。所有组件的读都排在写前面，浏览器每帧只算一次布局
  - 第二个参数传 `true` 每帧都执行，组件卸载时用 `cancelFrame(同一个函数)` 取消，回调写成具名函数，不要写成内联箭头函数
  - 用法和 Motion 的 `frame`（https://motion.dev/docs/frame）一样；一个回调抛错不影响其他回调
- 测试里用 `vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })`，再用 `vi.advanceTimersToNextFrame()` 一帧一帧地推进

## 工具函数

- 能用原生 API 的直接用原生（数组、对象、字符串的方法，`structuredClone`、`Object.groupBy` 等）
- 原生没有的（`debounce`、`throttle`、`isEqual`、`pick` 等）用 `es-toolkit`，不要自己手写，也不要装 lodash：`pnpm lint` 会拦下 lodash、lodash-es、underscore、ramda 和 `es-toolkit/compat`

## 代码约定

- `.vue` 用 `<script setup lang="ts">`
- 只用命名导出，`export default` 只在配置文件和 `.vue` 里出现
- 用 `@/` 引用 `src/`，类型导入用 `import type`
- 测试和源文件放在一起：`Xxx.vue` 旁边放 `Xxx.test.ts`（Vitest + Vue Test Utils）。用到 TanStack Query 的组件，测试里每个用例新建一个 `QueryClient`（`retry: false`），通过 `VueQueryPlugin` 装上

## 检查没过时

- 修代码，不要放宽检查：不改 lint / tsconfig / 依赖检查的配置，不加 `eslint-disable`（确实需要时必须点名规则并写原因）
- Git hooks 失败时按输出的第一行修改，**不要用 `--no-verify` 或 `LEFTHOOK=0` 跳过**
- 提交被 `risky-paths` 拦下（改了关键配置）：先尝试去掉这些改动；确实需要的，停下来把清单和理由告诉用户，由用户运行 `approve`，**不要自己运行**
- 提交信息用 Conventional Commits（`feat:` / `fix:` / `docs:` …）

## 依赖

- 环境变量：团队共用、可以公开的值写进 `.env` 或 `.env.<环境>`（会提交，类型自动生成到 `src/environment.d.ts`）；密钥和只在自己机器上用的值写进 `.env.local`（不提交，提交时会被拦下）
- 只用 pnpm
- `pnpm-workspace.yaml` 设置了只安装发布满 1 天的版本：刚发布的版本装不上是预期的，不要调低这个设置
- 新依赖带安装脚本时 `pnpm install` 会失败：告诉用户是哪个包，由用户决定是否运行 `pnpm approve-builds`
- 工具函数库只用 es-toolkit，请求、缓存只用 TanStack Query，接口 mock 只用 MSW，逐帧执行只用 `@ruleo/frame`：不要引入做同样事情的第二个库
