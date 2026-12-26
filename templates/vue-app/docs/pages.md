# 页面和路由

路由按 `src/pages/` 的目录结构自动生成（vue-router 的约定式路由），不手写路由表：

```
src/pages/
  index.vue              → /
  users/
    index.vue            → /users
    [id].vue             → /users/:id
    __tests__/           测试
    components/          不生成路由：users 下的页面拆出来的组件
      UserTable/
        index.vue
```

新建页面用生成器：`pnpm ruleo generate new page 'users/[id]'`。生成后标题的 key 是路径的小驼峰（`users/[id]` 是 `usersId.title`），用 x18n 加上文案，再跑 `pnpm build` 更新路由类型，漏了 `pnpm verify` 会报。

## 文件放哪

- 不在 `components/` 里的 `.vue` 都是页面，**不能被其他文件 import**。页面写复杂了就拆成组件，放进旁边的 `components/`，由页面拼起来
- `components/` 下每个组件一个目录，目录名是组件名（大驼峰），根组件是 `index.vue`。引用时写全：`@/components/UserCard/index.vue`
- 页面旁边的 `components/` 只给这组页面用，按 `pages/` 下的第一级目录分组；几组页面都要用的挪到 `src/components/`
- 页面目录里不放逻辑：只有一个页面用的也放 `src/composables/`，`@tanstack/vue-query` 只能在那里用

## 路由

- `users.vue` 和 `users/` 同时存在时，`users.vue` 是父路由（这组页面共用的布局），模板里必须有 `<RouterView />`。只是 `/users` 这一个页面，就写成 `users/index.vue`
- 路由名是文件路径的大驼峰：`index.vue` 是 `Root`，`users/index.vue` 是 `Users`，`users/[id].vue` 是 `UsersId`。跳转写 `{ name: 'UsersId', params: { id } }`，读参数写 `useRoute('UsersId')`
- `src/route-map.d.ts` 由 `pnpm dev` / `pnpm build` 生成，要提交，不要手改。增删、改名页面后先跑一次 `pnpm build` 再跑 `pnpm verify`
- 路由的 meta 在页面的 `<script setup>` 里用 `definePage({ meta: { ... } })` 写，不用 `<route>` 块
- `[id].vue`、`(admin)/` 在 shell 里要加引号：`cat 'src/pages/users/[id].vue'`。不加时 zsh 报 `no matches found`，并不是文件不存在
