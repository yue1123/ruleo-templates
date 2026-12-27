# AGENTS.md

Vue 3 + Vite 单页应用。这里只有命令、必须遵守的规则和索引；每一类代码怎么写在 `docs/` 里，做到哪类事先看右边那篇，不用一次全看。

## 命令

- `pnpm verify`：**改完代码必须跑**，跑全部检查
- `pnpm lint:fix`：自动修复，先跑它再手动改剩下的
- `pnpm dev` / `pnpm build`：开发服务器 / 构建

## 动手之前先看

| 要做什么                                     | 先看                                         |
| -------------------------------------------- | -------------------------------------------- |
| 新建页面、组件、接口、组合式函数、store      | `pnpm ruleo generate list`，有生成器就用它   |
| 不确定代码放哪一层、能引用谁                 | `pnpm ruleo info layers`                     |
| 加页面、改路由                               | [docs/pages.md](docs/pages.md)               |
| 请求接口、写 mock、上传、处理失败            | [docs/http.md](docs/http.md)                 |
| 改界面上的文字                               | [docs/i18n.md](docs/i18n.md)                 |
| 写样式、动画                                 | [docs/styling.md](docs/styling.md)           |
| 写测试                                       | [docs/testing.md](docs/testing.md)           |
| 加、升级依赖，加环境变量，跟上新的模板       | [docs/dependencies.md](docs/dependencies.md) |
| 同步团队的 AI 规则，把改动推回团队           | `pnpm ruleo ai --help`                       |
| 检查没过、提交被拦下、改 package.json 的脚本 | [docs/checks.md](docs/checks.md)             |

## 必须遵守

- 修代码，不要放宽检查：不改 lint、tsconfig、依赖检查、Knip 的配置，不加 `eslint-disable`，不用 `--no-verify` 跳过 hooks
- 提交被 `risky-paths` 拦下时停下来告诉用户，**不要自己运行 `approve`**
- 请求只用 `@/api/http`，文案只用 vue-i18n，样式只用 Tailwind，工具函数只用 es-toolkit：不引入做同样事情的第二个库
- 语言文件用 `pnpm exec x18n` 改，不要手改
- 提交信息用 Conventional Commits，不加 `Co-Authored-By`

## 本项目的约定

（业务术语、接口规范等写在这里，内容多了另建 `docs/<主题>.md` 再加进上面的索引。`docs/` 里模板自带的几篇会随模板更新，不要改：和项目对不上时在这里写明以哪个为准）
