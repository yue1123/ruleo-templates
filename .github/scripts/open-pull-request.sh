#!/usr/bin/env bash
# 升级 @ruleo/* 的范围并提 PR，由 upgrade-ruleo.yml 运行。
# 每个版本只提一次：PR 还开着时不再推送，免得盖掉人补上去的提交；关掉没合并的，也不再为同一个版本提
set -euo pipefail

version=$(node .github/scripts/upgrade-ruleo.mts)
if [ -z "$version" ]; then
  echo '模板的范围已经包含最新的 @ruleo/*，不用改'
  exit 0
fi

branch="upgrade-ruleo-${version}"
if [ "$(gh pr list --head "$branch" --state all --json number --jq length)" != 0 ]; then
  echo "${version} 已经提过 PR 了"
  exit 0
fi

title="feat: @ruleo/* 升级到 ${version}"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git switch --create "$branch"
git commit --all --message "$title"
# 上次推了分支、没提成 PR 时，分支还在，直接盖掉
git push --force origin "$branch"

gh pr create --base main --head "$branch" --title "$title" --body "@ruleo/* 发布了 ${version}，模板现在的范围装不到它。

更新了什么：https://github.com/yue1123/ruleo/releases/tag/v${version}

1. 点下面的「Approve workflows to run」，会用这个版本生成项目并跑全部检查
2. 检查没过，说明模板要跟着改：直接往这个分支推提交
3. 合并以后，新建的项目用上这个版本，模板自动升一个版本号

不想升级到这个版本，关掉就行，不会再为它提 PR。"
