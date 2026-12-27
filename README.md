# ruleo-templates

[ruleo](https://github.com/yue1123/ruleo) 默认的模板仓库，用它创建项目：

```sh
pnpm create @ruleo my-app --template vue-app
```

这里只有模板的内容，读取和组合模板的代码在 npm 包 `@ruleo/templates` 里。CLI 运行时拉取本仓库（默认 `main` 分支），合并到 `main` 后立即生效。

想要一份自己的模板仓库，运行 `ruleo templates init <目录>` 新建一个，创建项目时用 `--source` 指过去。为什么这样设计，见 [架构决策：创建项目](https://github.com/yue1123/ruleo/blob/main/docs/design/decisions/create.md)。

## 结构

```
templates.json        清单：schemaVersion + 每个模板的说明和用到的层
layers/<层>/          几个模板共用的文件
templates/<模板>/     这个模板独有的文件，最后叠加
generators.json       清单：有哪些生成器，名字和选项怎么写
generators/<生成器>/  生成器的模板文件，按框架分目录
```

- 按 `layers` 的顺序叠加，最后叠加 `templates/<模板>/`；本 README 等其他文件不会进入生成的项目
- `package.json`（包括子目录里的）在多个层里出现时深合并；同一个键写了不同的值会报错
- 其他文件只能出现在一处，重复会报错
- `templates.json` 的 `starters` 是起始代码：生成以后归项目的文件和目录。项目改过其中一个，`ruleo upgrade-template` 就整组都不再更新，只提示模板改了哪几个。以后还要靠升级修的（`packages/http`、测试的准备文件、各种配置）不要写进去；新加了示例文件要跟着加
- 生成时根目录 `package.json` 的 `name` 会改成项目名，模板来源写进 `ruleo.config.ts`（模板里没有这个文件，由 ruleo 新建）

| 层          | 内容                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `base`      | TS、ruleo（`@ruleo/cli`，用生成器新建代码）、Prettier、lefthook（@ruleo/lefthook-config）和它扫描密钥用的 secretlint（14 起自带规则集，不装 preset 包）、`prepare` 脚本（装 Git hooks，并让 `git pull` 用 rebase、不产生合并提交）、`.gitignore`、`.nvmrc`（Node 24，fnm / nvm 按它切换）、`pnpm-workspace.yaml`（`packages/*`、Node 版本检查、依赖的供应链防护）、`.vscode/settings.json`（保存时修复和格式化、文件树里按用途折叠配置文件；所有模板共用，Vue、React 的文件类型都列上。推荐扩展 `extensions.json` 按框架不同，留在模板里） |
| `turbo`     | Turborepo 的依赖、`turbo:check` 脚本；`turbo.json` 按用到的层写在模板里，加减层时同步改，再跑 `pnpm ruleo turbo-discover`                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `eslint`    | oxlint + ESLint 的依赖、脚本、`.oxlintrc.json`；`eslint.config.ts` 按框架写在模板里                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `stylelint` | Stylelint 的依赖、脚本、`stylelint.config.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `tailwind`  | Tailwind CSS v4、它的 Vite 插件和 `@ruleo/tailwind-utilities`，`src/style.css`（入口和颜色）。用它的模板要在 `vite.config.ts` 加 `tailwindcss()`、在 `eslint.config.ts` 写 `tailwind`、在 `main.ts` 引入样式                                                                                                                                                                                                                                                                                                                               |
| `depcheck`  | dependency-cruiser 的依赖、脚本；`.dependency-cruiser.ts` 按框架写在模板里                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `knip`      | Knip 的依赖、`knip` 脚本、`knip.config.ts`（没人用的文件、导出和依赖）；`verify` 里的顺序写在模板里                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `i18n`      | x18n（`@x18n/cli`）的依赖和 `i18n` 脚本（`x18n check`：缺的、没人用的、占位符写坏的 key）；i18n 库、`x18n.config.json`（用哪个预设、语言文件在哪）和语言文件按框架写在模板里                                                                                                                                                                                                                                                                                                                                                               |
| `vitest`    | Vitest + jsdom 的依赖和脚本（`test:repeat` 把改动影响到的测试重复跑 10 遍，给 CI 用）；`src/test-setup.ts` 由各模板自己写（要不要启动 MSW 因模板而异）                                                                                                                                                                                                                                                                                                                                                                                     |
| `msw`       | MSW 的依赖、`src/mocks/`（开发用的 worker + 测试用的 server）、`.env` 里的 `VITE_ENABLE_MOCK`；`src/mocks/handlers.ts` 由各模板自己写                                                                                                                                                                                                                                                                                                                                                                                                      |
| `http`      | 请求层：本地包 `packages/http`（`@local/http`，基于 ky，只放机制，测试在 `test/`）、应用对它的 `workspace:*` 依赖、`src/api/http.ts`（本项目的请求实例）。用它的模板要在 `.dependency-cruiser.ts` 写 `httpPackage: 'packages/http'`、在入口配置 QueryClient                                                                                                                                                                                                                                                                                |
| `e2e`       | 用真实浏览器跑的测试：Playwright 的依赖、`test:e2e` 脚本、`playwright.config.ts`、`e2e/smoke.test.ts`（构建后打开每个不带参数的页面）。页面地址从 `src/route-map.d.ts` 读，用它的模板要开约定式路由，并把 `playwright.config.ts` 和 `e2e` 加进 `tsconfig.node.json` 的 `include`                                                                                                                                                                                                                                                           |

质量工具由模板决定，不给使用者开关；按框架不同的配置文件放在模板目录里。

## 给 agent 的说明

每个模板目录里有 `AGENTS.md`（`CLAUDE.md` 只写一行 `@AGENTS.md`）。它每次对话都整份加载，所以只放常用命令、必须遵守的规则和一张索引；具体怎么写按主题放在模板的 `docs/<主题>.md`，agent 做到哪类事才读哪篇。两者都会复制进生成的项目。

改了模板的脚本、目录、写法或 hooks 行为，同步改 `docs/` 里对应的一篇；新加一个主题，在 `AGENTS.md` 的索引里加一行。已有的项目要跑 `ruleo upgrade-template` 才跟上。

## 生成器

`ruleo generate` 按 `generators.json` 新建代码，生成的项目里记下了来源，会自动从这里拉。现在有 `page`、`page-component`、`component`、`hook`、`store`、`api`，都只有 Vue 版本。格式见 ruleo 文档站的「命令参考 → generators.json」。

- 生成的代码要能直接通过项目的 `pnpm verify`，所以每个生成器都带测试。例外是页面：它的标题文案、路由类型要接着补，写在生成器的 `description` 里
- 变量会出现在 import 里时，注意名字长短会影响 import 的排序：同一组里只放一条带变量的
- 目录和命名要过得了 `@ruleo/eslint-config`：组件是 `<组件名>/index.vue`，测试在 `__tests__/`

在生成的项目里调试，`--source` 读工作区，不用先提交：

```sh
pnpm ruleo generate new page users --source ../ruleo-templates --patch   # 只看会生成什么
pnpm ruleo generate new page users --source ../ruleo-templates
```

改完把每个生成器都实际生成一遍，再跑 `pnpm verify`。

## 调试模板

```sh
create-ruleo my-app --template vue-app --source ../ruleo-templates      # 读工作区，不用先提交
create-ruleo my-app --template vue-app --source ../ruleo-templates --ref some-branch
```

## CI 和版本号

| workflow        | 什么时候运行                | 做什么                                                                       |
| --------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `verify`        | PR、合并到 `main` 以后      | 用每个模板生成一个项目，跑 `pnpm verify` 和 `pnpm build`                     |
| `upgrade-ruleo` | 每天，或在 Actions 手动运行 | `@ruleo/*` 出了范围装不到的版本时，提一个 PR 改范围。只提 PR，合不合由你定   |
| `release`       | 合并到 `main` 以后          | 检查通过，就给模板升一个版本号（git tag 和 Release）。只改 README、CI 时不升 |

- `upgrade-ruleo` 提的 PR 要先点「Approve workflows to run」才会跑检查。没过就往它的分支推提交，不想升级就关掉
- 版本号按提交信息算：有 `feat` 升 minor，其余升 patch；1.0 以后不兼容的改动（`feat!:`）升 major。用 `--ref v0.2.0` 可以创建某一版的项目
- 仓库要在 Settings → Actions → General 勾上「Allow GitHub Actions to create and approve pull requests」
- 仓库 60 天没有动静时 GitHub 会停掉定时任务，到 Actions 页面重新启用

脚本在 `.github/scripts/`，改了以后跑 `node --test .github/scripts/*.test.mts`。

## 许可证

[MIT](LICENSE)
