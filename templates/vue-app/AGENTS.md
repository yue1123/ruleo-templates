# AGENTS.md

Vue 3 + Vite + Vue Router + Pinia + TanStack Query + vue-i18n 的单页应用，接口在开发和测试时由 MSW 模拟。质量工具的规则都在 `@ruleo/*` 共享包里，本项目的配置文件只写项目自己的信息。

根目录就是应用；`packages/` 下是项目自己的本地包（pnpm workspace），现在只有请求层 `packages/http`（包名 `@local/http`）。

## 命令

- `pnpm verify`：**改完代码必须跑**，依次执行 typecheck、lint、lint:style、depcheck、knip、i18n、test、test:e2e，覆盖 `packages/` 下的包
- `pnpm test:repeat`：新写或改过测试后跑一次，把还没提交的改动影响到的测试各跑 10 遍，查出时过时不过的（`verify` 只跑一遍）
- `pnpm lint:fix`：自动修复（import 排序等），先跑它再手动改剩下的
- `pnpm dev` / `pnpm build`：开发服务器 / 构建
- `pnpm ruleo generate list`：有哪些生成器，新建页面、组件、接口前先看，见下面的「新建代码用生成器」
- 单项检查：`pnpm typecheck`、`pnpm lint`、`pnpm lint:style`、`pnpm depcheck`、`pnpm knip`（没人用的文件、导出和依赖，一次检查所有包）、`pnpm i18n`（界面文案：缺的、没人用的、占位符写坏的 key）、`pnpm test`、`pnpm test:e2e`（构建后用真实的 Chrome 打开每个页面）。其中 `typecheck` 和 `test` 只查根目录的应用，`packages/` 下的包用 `pnpm --filter @local/http typecheck` / `test`

## 代码放在哪

`src/` 按层组织，依赖只能从上往下，类型引用（`import type`）也算，由 `pnpm depcheck` 检查：

```
router → pages → components → composables → stores → api → types / utils
```

| 目录           | 放什么                          | 注意                                                  |
| -------------- | ------------------------------- | ----------------------------------------------------- |
| `router/`      | 创建路由（路由表自动生成）      | 不手写路由                                            |
| `pages/`       | 页面，组合组件和逻辑            | 见下面的「页面和路由」                                |
| `components/`  | 可复用组件，数据通过 props 传入 | **不能直接调用 api**，经过 composables 或 store       |
| `composables/` | 组合式函数，业务逻辑            | 服务端数据在这里用 TanStack Query 封装                |
| `stores/`      | Pinia store                     | 可以调用 api                                          |
| `api/`         | 请求函数，需要时处理后端数据    | 只能引用 types、utils；请求用 `api/http.ts` 的 `http` |
| `types/`       | 各层共用的类型，包括接口数据    | 不引用任何层                                          |
| `utils/`       | 纯函数                          | 只能引用 types                                        |

`src/mocks/` 不属于任何一层：放 MSW 的接口 mock，业务代码不能引用它，它只能引用 api、types、utils。

用到哪层再建哪个目录。depcheck 的报错写明了该把代码挪到哪一层，照着改，不要关规则。

## 新建代码用生成器

新建下面这几类代码时**先用生成器**，不要从空文件写起：目录、命名、测试的写法都已经对了，再改成要的内容。

| 要新建什么                             | 命令                                                     |
| -------------------------------------- | -------------------------------------------------------- |
| 页面                                   | `pnpm ruleo generate new page 'users/[id]'`              |
| 只给一组页面用的组件                   | `pnpm ruleo generate new page-component users/UserTable` |
| 几组页面都要用的组件                   | `pnpm ruleo generate new component UserCard`             |
| 列表接口：类型、请求函数、`useXxxList` | `pnpm ruleo generate new api user --set url=users`       |
| 组合式函数                             | `pnpm ruleo generate new hook useCounter`                |
| Pinia store（界面状态）                | `pnpm ruleo generate new store sidebar`                  |

- 名字的写法、选项以 `pnpm ruleo generate list --json` 为准
- 只新建文件，不改已有的，有一个文件已经存在就一个都不写。所以剩下的要自己补：
  - 页面：标题的 key 是路径的小驼峰（`users/[id]` 是 `usersId.title`），用 `x18n apply` 加上文案（见「界面文案」），再跑 `pnpm build` 更新路由类型。没补时 `pnpm verify` 会报
  - 接口：按后端改 `src/types/` 里的字段，在 `src/mocks/handlers.ts` 加上 mock；详情、新增、修改照着列表的写法往同一个文件里加
- 生成的内容是起点：用不到的部分删掉，测试跟着改
- 报没有配置模板仓库（`GENERATE_NO_SOURCE`）时，照「代码放在哪」手写，并告诉用户

## 页面和路由

路由按 `src/pages/` 的目录结构自动生成（vue-router 的约定式路由），不手写路由表：

```
src/pages/
  index.vue              → /
  users/
    index.vue            → /users
    [id].vue             → /users/:id
    components/          不生成路由：users 下的页面拆出来的组件
      UserTable.vue
```

- 不在 `components/` 里的 `.vue` 都是页面，**不能被其他文件 import**（`pnpm depcheck` 检查）。页面写复杂了就拆成组件，放进旁边的 `components/`，由页面的 `index.vue` 拼起来
- 页面目录里只放 `.vue`：页面和它拆出来的组件。逻辑（包括只有一个页面用的）一律放 `src/composables/`，`@tanstack/vue-query` 也只能在那里用
- 页面目录里的 `components/` 只给这组页面用，按 `pages/` 下的第一级目录分组（`users/` 下的子目录也能用 `users/components/`）；几组页面都要用的组件挪到 `src/components/`
- `users.vue` 和 `users/` 同时存在时，`users.vue` 是父路由（这组页面共用的布局），子页面渲染在它的 `<RouterView />` 里，所以模板里必须有 `<RouterView />`（`pnpm lint` 检查）。只是 `/users` 这一个页面，就写成 `users/index.vue`
- 路由名是文件路径的大驼峰写法：`index.vue` 是 `Root`，`users/index.vue` 是 `Users`，`users/[id].vue` 是 `UsersId`。跳转写 `{ name: 'UsersId', params: { id } }`，读参数写 `useRoute('UsersId')`，名字写错 `pnpm typecheck` 会报。全部路由名见 `src/route-map.d.ts`
- `src/route-map.d.ts` 由 `pnpm dev` / `pnpm build` 生成，要提交，不要手改。新增、删除、改名页面后，先跑一次 `pnpm build`（或开着 `pnpm dev`）再跑 `pnpm verify`，否则 typecheck 会报找不到新的路由名，test 会报这个文件过期
- 路由的 meta（标题、权限、布局）在页面的 `<script setup>` 里用 `definePage({ meta: { ... } })` 写，不用 `<route>` 块
- 动态参数、路由分组的文件名带方括号和圆括号（`[id].vue`、`(admin)/`），在 shell 里要加引号：`cat 'src/pages/users/[id].vue'`。不加引号时 zsh 把它当成通配符，报 `no matches found`，并不是文件不存在

## 接口数据怎么写

一个接口按这个顺序加：

1. `types/xxx.ts`：接口数据的类型，字段名和后端一致（后端是 `snake_case` 就写 `snake_case`）
2. `api/xxx.ts`：请求函数，直接返回后端的数据
3. `mocks/handlers.ts`：按上面的类型写这个接口的 mock，开发和测试都用它
4. `composables/useXxx.ts`：用 `@tanstack/vue-query` 的 `useQuery` / `useMutation` 封装，组件和页面只调用 `useXxx`
5. 测试里需要换一种返回（出错、空列表）时，用 `server.use(...)` 覆盖（`server` 来自 `@/mocks/server`），每个测试结束后自动复原

- **默认直接用后端的字段名**，不为了把 `user_name` 写成 `userName` 做转换。只有两种情况才转换：数据本身要处理（时间字符串转 `Date`、`0` / `1` 转布尔值、合并字段），或同一种数据来自多个接口、字段不一样。转换只在 `api/` 里做：后端原样的类型叫 `XxxDto`，写在 `api/xxx.ts`，mock 按它写；转换后的类型写在 `types/`
- 属性名可以用 `snake_case`，变量名、参数名仍然用小驼峰（`pnpm lint` 检查），解构时改名：`const { user_name: userName } = user`
- 后端会返回 `null` 的字段，类型写 `string | null`，mock 和测试里照样写 `null`；业务代码自己的「没有值」用 `undefined`（`pnpm lint` 检查）
- `@tanstack/vue-query` 只能在 `composables/` 里用（入口 `main.ts`、`App.vue` 除外），由 `pnpm depcheck` 检查。`queryFn` 里用到的变量都要写进 `queryKey`，由 `pnpm lint` 检查
- 开发时是否用 mock 由 `.env.development` 的 `VITE_ENABLE_MOCK` 决定：后端接口能用了就改成 `false`；没写 mock 的请求照常发到真实接口。生产构建里没有 mock 代码
- 测试里没写 mock 的请求直接失败，不会打到真实接口
- 上传文件的测试照常传 `FormData`，在 mock 里用 `await request.formData()` 断言文件名和内容，例子见 `src/api/http.test.ts`
- 开发时页面右下角的按钮打开 TanStack Query 的开发工具，能看到每个查询的缓存和状态

## 发请求

请求层是本地包 `packages/http`（基于 ky），本项目的实例在 `src/api/http.ts`。接口函数写在 `api/` 里，用这个实例，写法和 ky 一样：

```ts
// src/api/users.ts
import type { User } from '@/types/user'

import { http } from '@/api/http'

export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  return await http.get('users', { signal }).json<User[]>()
}
```

- 地址不写 `/api` 前缀（实例已经加上）；`queryFn` 收到的 `signal` 传给请求，查询不再需要时请求会被取消
- **只用 `api/http.ts` 的 `http` 和 `upload` 发请求**：不要直接用 ky、`fetch`、`XMLHttpRequest`，也不要装 axios 等第二个请求库。`@local/http` 只能在 `api/` 里引用，ky 只能在 `packages/http` 里引用（`pnpm depcheck` 检查）
- 上传要显示进度时用 `upload`，写法和 `http.post()` 一样，多一个 `onProgress`；不要用 ky 的 `onUploadProgress`（接口走 HTTP/1.1 时请求直接失败，开发时的 mock 测不出来）。不需要进度的照常用 `http`

  ```ts
  // src/api/uploads.ts
  export async function uploadPart(id: string, index: number, body: Blob, options: PartOptions) {
    // options：{ signal, onProgress: ({ loaded, total }) => void }
    return await upload(`uploads/${id}/parts/${index}`, {
      method: 'put',
      body,
      ...options,
    }).json<Part>()
  }
  ```

  - 它只发一个请求，默认不限时长、不重试。分片、并发、暂停（`signal`）、重试、断点续传按需求写在 `composables/` 里，不要加进 `packages/http`
  - 直传云存储（后端给签好名的完整地址）：在 `src/api/http.ts` 另建一个 `export const uploadToStorage = createUpload(createHttp())`，它不带本项目的 token，也不解包；`await` 得到 `Response`，`ETag` 从 `response.headers` 里读

- 失败时抛 `RequestError`，用 `error.kind` 判断：`network`（连不上）、`timeout`（超时，默认 15 秒）、`aborted`（被取消，不算失败）、`http`（非 2xx，看 `error.status`）、`business`（后端表示业务失败，看 `error.code`）、`parse`（响应不是约定的格式）。`isRequestError` 从 `@/api/http` 引入
- 重试只由 TanStack Query 负责（`main.ts` 的默认值：查询只重试 network 和 5xx，最多 2 次；修改不重试），不要在请求里自己重试
- 查询和修改失败时 `main.ts` 会在页面顶部统一提示错误；要自己处理错误、不想要提示时写 `meta: { silent: true }`。不经过 TanStack Query 的操作（如分片上传）失败时，自己调 `showError(getErrorMessage(error))`（来自 `@/composables/useToast`、`@/composables/error-message`）或在页面上显示，不要让用户看不到
- 页面上显示错误用 `getErrorMessage(error)`，它按当前语言翻译，业务失败时是后端给的提示；不要直接显示 `error.message`
- 本项目的配置（地址前缀、后端统一的 `{ code, message, data }` 怎么解包、错误上报）写在 `src/api/http.ts`；token 和 401 之后做什么要用 store、router，在 `main.ts` 用 `setHttpHandlers` 注入
- `packages/http` 可以改，但**只放机制**（超时、错误分类、重试判断这类和具体项目无关的东西），改了在包里补测试（`packages/http/src/*.test.ts`，用 MSW）。地址、响应格式、提示文案这些项目相关的内容写在 `src/api/http.ts`

## 界面文案

界面上的文字都写成 key，不直接写在模板里。文案在 `src/locales/<语言>.json`（嵌套的 JSON），以中文 `zh.json` 为准，其他语言和它对齐；`src/locales/index.ts` 是 vue-i18n 的实例，`main.ts` 装上了它。

```vue
<script setup lang="ts">
import { I18nT, useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>

<template>
  <h1>{{ t('users.title') }}</h1>
  <p>{{ t('users.count', { count }) }}</p>
  <!-- 文案里夹着标签：{link} 换成插槽 -->
  <I18nT keypath="users.hint" tag="p" scope="global">
    <template #link>
      <a href="/help">{{ t('users.help') }}</a>
    </template>
  </I18nT>
</template>
```

**不要手改语言文件**，用 x18n 的命令（`pnpm exec x18n <命令>`；全局装了 ruleo 时 `ruleo i18n <命令>` 一样）。它们保持文件的格式、顺序和缩进，并检查占位符：

| 要做什么                     | 命令                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| 用之前先找有没有同样的文案   | `pnpm exec x18n search "保存" --json`，找到意思相同的就复用它的 key                        |
| 看一个 key 在各语言的值      | `pnpm exec x18n get users.title --json`                                                    |
| 新增、修改                   | `pnpm exec x18n apply -`，几个 key、几种语言一次写完，见下面的例子                         |
| 改名（语言文件和代码一起改） | `pnpm exec x18n rename users.title users.heading --dry-run --json`，看过再去掉 `--dry-run` |
| 删掉没人用的                 | `pnpm exec x18n delete --unused --dry-run --json`，把清单给用户看过再执行                  |
| 哪些语言还缺                 | `pnpm exec x18n keys --missing en --json`                                                  |

新增文案用 `apply`，从标准输入读，一次写完：

```sh
printf '%s' '{"zh":{"users.title":"用户列表","users.empty":"-"},"en":{"users.title":"Users","users.empty":"-"}}' | pnpm exec x18n apply - --json
```

不要循环调用 `x18n set`：慢，而且值是 `-` 时它会当成「从标准输入读」一直等下去。

- key 按页面或功能分组：`home.title`、`users.table.empty`。几个页面共用的放 `common.*`
- 占位符写成 `{name}`，翻译时保留源文案里的每一个占位符；文案里要写 `@`、`{`、`}`、`|` 时写成 `{'@'}` 这样的字面量
- 用 `useI18n()` 的 `t`；`I18nT` 要从 `vue-i18n` 引入（没有全局注册，`pnpm lint` 会报没定义的组件），并写 `scope="global"`（不写时控制台警告找不到父级作用域）
- 测试里挂载用到文案的组件，要装上 i18n：`mount(Xxx, { global: { plugins: [i18n] } })`，`i18n` 从 `@/locales` 引入
- `pnpm i18n` 报错（代码用了不存在的 key、占位符和源文案不一致）时修代码或文案，不要改 `x18n.config.json` 放宽检查；警告（没人用的 key、别的语言还没翻译）不让检查失败，但要清理

## 颜色

应用默认只有深色：深色背景和浅色文字写在 `src/App.vue` 的 `:where(html)` 里，新页面不写颜色也看得清。写颜色时按深色背景配，不写 `prefers-color-scheme`；要浅色或切换主题时，由本项目自己实现。

## 动画

- 普通的界面动画（显示隐藏、展开收起、hover）用 CSS transition、Vue 的 `<Transition>` 或 `element.animate()`，浏览器能在主线程之外执行，不要写逐帧的 JS
- 必须逐帧执行时（跟随指针、拖拽、滚动联动、canvas），用 `@ruleo/frame`，不要直接调 `requestAnimationFrame`（`pnpm lint` 会拦下）：
  - 读 DOM（`getBoundingClientRect`、`offsetWidth`、`scrollTop`）放 `frame.read`，写 DOM（`style`、`classList`）放 `frame.render`，计算放 `frame.update`。所有组件的读都排在写前面，浏览器每帧只算一次布局
  - 第二个参数传 `true` 每帧都执行，组件卸载时用 `cancelFrame(同一个函数)` 取消，回调写成具名函数，不要写成内联箭头函数
  - 用法和 Motion 的 `frame`（https://motion.dev/docs/frame）一样；一个回调抛错不影响其他回调
- 测试里用 `vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })`，再用 `vi.advanceTimersToNextFrame()` 一帧一帧地推进

## 工具函数

- 能用原生 API 的直接用原生（数组、对象、字符串的方法，`toSorted`、`structuredClone` 等，到 ES2023 为止）
- 原生没有的（`debounce`、`throttle`、`isEqual`、`pick`、`groupBy` 等）用 `es-toolkit`，不要自己手写，也不要装 lodash：`pnpm lint` 会拦下 lodash、lodash-es、underscore、ramda 和 `es-toolkit/compat`

## 代码约定

- `.vue` 用 `<script setup lang="ts">`
- 只用命名导出，`export default` 只在配置文件和 `.vue` 里出现
- 用 `@/` 引用 `src/`，类型导入用 `import type`
- 测试和源文件放在一起：`Xxx.vue` 旁边放 `Xxx.test.ts`，页面 `index.vue` 旁边放 `index.test.ts`（Vitest + Vue Test Utils）。测试的默认配置来自 `vite.config.ts` 里 `conventions()` 的 `testing` 选项，要改测试配置就写在 `vite.config.ts` 的 `test` 字段，不要另建 `vitest.config.ts`。用到 TanStack Query 的组件，测试里每个用例新建一个 `QueryClient`（`retry: false`），通过 `VueQueryPlugin` 装上
- `pnpm test:repeat` 失败的测试要改稳定，不要加 `retry` 或调低次数。常见原因：点按钮之前没等数据加载完（先 `vi.waitFor` 等到按钮可点）；用到了上一遍留下的状态（准备工作写在 `beforeEach` 里）

- `e2e/` 放用真实浏览器跑的测试（Playwright），`smoke.test.ts` 检查每个不带参数的页面能打开、有内容、没有未处理的错误，新增页面自动检查到，不用改它

## 检查没过时

- `pnpm test:e2e` 报「是空白页」：应用没启动起来，先看 `main.ts` 和这个页面的 `<script setup>` 顶层有没有一直等不到的 `await`；报找不到 Chrome 时，告诉用户运行 `pnpm exec playwright install chrome`，不要跳过这项检查
- 修代码，不要放宽检查：不改 lint / tsconfig / 依赖检查 / Knip 的配置，不加 `eslint-disable`（确实需要时必须点名规则并写原因）
- `pnpm knip` 报没人用的文件、导出或依赖：删掉它们；只在同一文件里用到的导出，去掉 `export`。不要为了通过检查在 `knip.config.ts` 里加忽略，也不要给导出加 JSDoc 的 `@public`（Knip 不报带它的导出，只有 `src/api/http.ts` 里模板预留的出口用它）
- Git hooks 失败时按输出的第一行修改，**不要用 `--no-verify` 或 `LEFTHOOK=0` 跳过**
- 提交被 `risky-paths` 拦下（改了关键配置）：先尝试去掉这些改动；确实需要的，停下来把清单和理由告诉用户，由用户运行 `approve`，**不要自己运行**
- 提交信息用 Conventional Commits（`feat:` / `fix:` / `docs:` …），简单改动只写一行标题；要写正文时和标题空一行，每行以 `- ` 开头，最多 5 条；不加 `Co-Authored-By` 署名行
- 提交历史保持一条直线：同步主分支用 `git fetch origin && git rebase origin/main`，**不要 `git merge`**；分支里有合并提交时，推送会被 `linear-history` 拦下，照同样的命令 rebase。rebase 之后要强推的，先告诉用户，用 `--force-with-lease`，不用 `--force`

## 依赖

- 环境变量：团队共用、可以公开的值写进 `.env` 或 `.env.<环境>`（会提交，类型自动生成到 `src/environment.d.ts`）；密钥和只在自己机器上用的值写进 `.env.local`（不提交，提交时会被拦下）
- 只用 pnpm
- `pnpm-workspace.yaml` 设置了只安装发布满 1 天的版本：刚发布的版本装不上是预期的，不要调低这个设置
- 新依赖带安装脚本时 `pnpm install` 会失败：告诉用户是哪个包，由用户决定是否运行 `pnpm approve-builds`
- 界面文案只用 vue-i18n，工具函数库只用 es-toolkit，发请求只用 `@/api/http` 的实例，请求缓存只用 TanStack Query，接口 mock 只用 MSW，逐帧执行只用 `@ruleo/frame`：不要引入做同样事情的第二个库
- 依赖装在用到它的包里：应用的依赖在根目录 `pnpm add`，`packages/http` 的依赖用 `pnpm --filter @local/http add`。检查工具（TypeScript、Vitest、ESLint）和 MSW 只装在根目录，各包共用
