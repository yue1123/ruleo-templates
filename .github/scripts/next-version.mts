/**
 * 算出模板的下一个版本号：`node .github/scripts/next-version.mts`。不用发新版本时什么都不打印。
 *
 * 版本号只记在 git tag 上（v0.1.0），不写进文件：写进文件的话，CI 每次都要往 main 上再提交一次。
 * 从上一个 tag 以来的提交信息里取升级类型，和 Conventional Commits 一致。
 */

import { execFileSync } from 'node:child_process'

/** 会进入生成的项目、或决定怎么生成的文件。只改 README、CI 时不发新版本 */
const CONTENT = ['layers', 'templates', 'generators', 'templates.json', 'generators.json']

const FIRST = '0.1.0'

/** `messages`：每个提交的完整信息 */
export function nextVersion(current: string | undefined, messages: readonly string[]): string {
  if (current === undefined) return FIRST
  const [major = 0, minor = 0, patch = 0] = current.split('.').map(Number)
  const isBreaking = messages.some(
    (message) => /^\w+(?:\([^)]*\))?!:/u.test(message) || /^BREAKING CHANGE:/mu.test(message),
  )
  const isFeature = messages.some((message) => /^feat(?:\([^)]*\))?:/u.test(message))
  // 1.0 之前不兼容的改动也只升次版本，和 @ruleo/* 一致
  if (isBreaking && major > 0) return `${String(major + 1)}.0.0`
  if (isBreaking || isFeature) return `${String(major)}.${String(minor + 1)}.0`
  return `${String(major)}.${String(minor)}.${String(patch + 1)}`
}

function git(...parameters: string[]): string {
  return execFileSync('git', parameters, { encoding: 'utf8' }).trim()
}

function main(): void {
  const tag = git('tag', '--list', 'v*', '--merged', 'HEAD', '--sort=-v:refname').split('\n')[0]
  if (tag === undefined || tag === '') {
    console.log(nextVersion(undefined, []))
    return
  }
  // 只看改到模板内容的提交；用 git diff 再确认一次，改了又撤回的不算
  if (git('diff', '--name-only', tag, 'HEAD', '--', ...CONTENT) === '') return
  const messages = git('log', '--no-merges', '--format=%B%x00', `${tag}..HEAD`, '--', ...CONTENT)
    .split('\0')
    .map((message) => message.trim())
    .filter((message) => message !== '')
  console.log(nextVersion(tag.slice(1), messages))
}

if (import.meta.main) main()
