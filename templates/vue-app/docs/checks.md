# 检查没过、提交被拦下

修代码，不要放宽检查。报错写明了怎么改，先照着改。

`pnpm verify` 用 Turborepo 同时跑下面几项，没变的用上次的结果。只打印失败的，`lint:style`、`depcheck`、`i18n` 通过时也打印，因为可能有警告。改的时候单独跑其中一项更快：

| 命令               | 查什么                             | 报错时                                                                                                                                    |
| ------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`   | 类型                               | 找不到路由名时先跑一次 `pnpm build` 更新 `src/route-map.d.ts`                                                                             |
| `pnpm lint`        | 代码规则                           | 先 `pnpm lint:fix`。确实要 `eslint-disable` 时必须点名规则并写原因                                                                        |
| `pnpm lint:style`  | CSS                                | 照报错改                                                                                                                                  |
| `pnpm depcheck`    | 分层和依赖方向                     | 报错写明该挪到哪一层，照着挪，不要关规则                                                                                                  |
| `pnpm knip`        | 没人用的文件、导出、依赖           | 删掉；只在同一文件里用的导出去掉 `export`。不要在 `knip.config.ts` 里加忽略，也不要加 `@public`                                           |
| `pnpm i18n`        | 缺的、没人用的 key，对不上的占位符 | 改代码或文案，见 [i18n.md](i18n.md)                                                                                                       |
| `pnpm test`        | 测试                               | 见 [testing.md](testing.md)                                                                                                               |
| `pnpm test:e2e`    | 用真实的 Chrome 打开每个页面       | 「是空白页」说明应用没启动起来，看 `main.ts` 有没有一直等不到的 `await`。找不到 Chrome 时让用户运行 `pnpm exec playwright install chrome` |
| `pnpm turbo:check` | `turbo.json` 有没有配错            | 照报告里的改法改 `turbo.json`                                                                                                             |

单独跑的 `typecheck` 和 `test` 只查根目录的应用，`packages/` 下的包用 `pnpm --filter @local/http typecheck` / `test`；`pnpm verify` 两边都查。

## 新增或改了 package.json 的脚本

跑 `pnpm ruleo turbo-discover`，按它说的改 `turbo.json`：根目录的脚本写 `//#脚本名`，`packages/` 下的包写脚本名。要进完整检查的，再加进 `verify` 的任务列表。怀疑缓存不对时用 `pnpm verify --force` 全部重跑。

## 提交

- hook 失败时按输出的第一行修改，不要用 `--no-verify` 或 `LEFTHOOK=0` 跳过
- 被 `conflict-markers` 拦下：冲突没处理完就 `git add` 了，合并两边、删掉 `<<<<<<<` 等标记再提交
- 被 `risky-paths` 拦下（改了关键配置）：先尝试去掉这些改动；确实需要的，停下来把清单和理由告诉用户，由用户运行 `approve`
- 提交信息用 Conventional Commits。要写正文时和标题空一行，每行以 `- ` 开头，最多 5 条；不加 `Co-Authored-By`
- 提交历史保持一条直线：同步主分支用 `git fetch origin && git rebase origin/main`，不要 `git merge`。rebase 之后要强推的先告诉用户，用 `--force-with-lease`
