# 发请求、mock、上传和失败提示

列表接口用生成器：`pnpm ruleo generate new api user --set url=users`，再按后端改字段、补 mock。

## 加一个接口

1. `types/xxx.ts`：接口数据的类型，字段名和后端一致（后端是 `snake_case` 就写 `snake_case`）
2. `api/xxx.ts`：请求函数，直接返回后端的数据
3. `mocks/handlers.ts`：按上面的类型写 mock，开发和测试都用它
4. `composables/useXxx.ts`：用 `@tanstack/vue-query` 的 `useQuery` / `useMutation` 封装，组件和页面只调用 `useXxx`

```ts
// src/api/users.ts
import type { User } from '@/types/user'

import { http } from '@/api/http'

export async function fetchUsers(signal?: AbortSignal): Promise<User[]> {
  return await http.get('users', { signal }).json<User[]>()
}
```

- 地址不写 `/api` 前缀；`queryFn` 收到的 `signal` 传给请求，查询不再需要时请求会被取消
- 默认直接用后端的字段名。只有数据本身要处理（时间字符串转 `Date`、合并字段），或同一种数据来自多个接口时才转换，只在 `api/` 里做：后端原样的类型叫 `XxxDto`，写在 `api/xxx.ts`
- 变量名仍然用小驼峰，解构时改名：`const { user_name: userName } = user`
- 后端会返回 `null` 的字段类型写 `string | null`；业务代码自己的「没有值」用 `undefined`
- 只用 `api/http.ts` 的实例发请求，不直接用 ky、`fetch`、`XMLHttpRequest`，也不装 axios

## mock

- 开发时用不用 mock 由 `.env.development` 的 `VITE_ENABLE_MOCK` 决定，后端接口能用了就改成 `false`。没写 mock 的请求照常发出
- 接真实后端时，在 `vite.config.ts` 的 `server.proxy` 里把 `/api` 转发过去
- 测试里没写 mock 的请求直接失败；要换一种返回时用 `server.use(...)` 覆盖（`server` 来自 `@/mocks/server`），每个测试结束后自动复原

## 失败时

抛出的是 `RequestError`，用 `error.kind` 判断：

| `kind`     | 意思                              |
| ---------- | --------------------------------- |
| `network`  | 连不上                            |
| `timeout`  | 超时，默认 15 秒                  |
| `aborted`  | 被取消，不算失败                  |
| `http`     | 非 2xx，看 `error.status`         |
| `business` | 后端表示业务失败，看 `error.code` |
| `parse`    | 响应不是约定的格式                |

要用 `RequestError`、`isRequestError` 时，在 `src/api/http.ts` 里从 `@local/http` 转出来（应用里只有 `api/` 能引用这个包）。

- 重试只由 TanStack Query 负责（`main.ts` 的默认值：查询只重试 network 和 5xx，最多 2 次；修改不重试），不要在请求里自己重试
- 模板没有带失败提示。每个请求失败都要让用户看到：页面上按 `isError` 显示，或选定组件库以后在 `main.ts` 统一弹提示：

  ```ts
  const queryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => notify(error) }),
    mutationCache: new MutationCache({ onError: (error) => notify(error) }),
    // …
  })
  ```

- 不要直接显示 `error.message`：除了 `business` 是后端给的提示，其余是给排查问题的人看的英文。按 `kind` 写文案

## 登录、解包

都写在 `src/api/http.ts` 的 `createHttp({ … })` 里：

```ts
export const http = createHttp({
  prefix: '/api',
  baseUrl: location.origin,
  getToken: () => handlers.getToken?.(),
  onUnauthorized: (error) => handlers.onUnauthorized?.(error),
  // 后端统一返回 { code, message, data }：接口函数拿到的就是 data
  unwrap: (body) => {
    const { code, message, data } = body as { code: number; message: string; data: unknown }
    if (code !== 0) throw new RequestError('business', message, { code })
    return data
  },
})
```

token 和 401 之后做什么要用 store、router，`api/` 不能引用它们：在 `http.ts` 里导出一个 `setHttpHandlers(next)`，把回调存进 `handlers`，在 `main.ts` 里调用。几个请求会同时收到 401，跳转登录页只做一次。

## 上传

要显示进度时，在 `src/api/http.ts` 里加上：

```ts
export const upload = createUpload(http)
```

```ts
await upload('uploads/u1/parts/0', { method: 'put', body, signal, onProgress }).json<Part>()
```

- 写法和 `http.post()` 一样，多一个 `onProgress: ({ loaded, total }) => void`。不需要进度的照常用 `http`
- 不要用 ky 的 `onUploadProgress`：接口走 HTTP/1.1 时请求直接失败，开发时的 mock 测不出来
- 它只发一个请求，默认不限时长、不重试。分片、并发、暂停、断点续传写在 `composables/` 里
- 直传云存储（签好名的完整地址）：另建一个 `createUpload(createHttp())`，不带本项目的 token，也不解包

## packages/http

可以改，但只放机制（超时、错误分类、重试判断），改了在 `packages/http/test/` 补测试。地址、响应格式、提示文案写在 `src/api/http.ts`。
