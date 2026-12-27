/**
 * 把模板里 `@ruleo/*` 的范围升到 npm 上最新的版本：`node .github/scripts/upgrade-ruleo.mts`。
 *
 * 范围已经包含最新版本时不改：`^0.1.0` 自己就会装到 `0.1.5`，不用动模板。
 * 改了文件时在标准输出打印新的版本号，没改时什么都不打印，workflow 靠它判断要不要提 PR。
 */

import path from 'node:path'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'

/** 只认 `^1.2.3`、`^1.2.3-beta.0`：模板里都这样写。别的写法报错，不悄悄跳过 */
const RANGE = /("(@ruleo\/[\w-]+)":\s*")([^"]+)(")/gu
const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/u

interface Version {
  numbers: [number, number, number]
  prerelease: string | undefined
}

function parse(version: string): Version {
  const match = VERSION.exec(version)
  if (match === null) throw new Error(`不认识的版本号 ${version}`)
  return {
    numbers: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4],
  }
}

/** `latest` 比范围能装到的都新，要改范围。规则和 npm 的 `^` 一致：0.x 时次版本变了就不包含 */
export function isOutdated(range: string, latest: string): boolean {
  if (!range.startsWith('^')) throw new Error(`@ruleo/* 的范围要写成 ^x.y.z，现在是 ${range}`)
  const from = parse(range.slice(1))
  const to = parse(latest)
  const firstChanged = to.numbers.findIndex((value, index) => value !== from.numbers[index])
  // 只差预发布的部分（beta.0 → beta.1 → 正式版）：范围包含它
  if (firstChanged === -1) return false
  // 模板已经写了更新的版本，不往回改
  if ((to.numbers[firstChanged] ?? 0) < (from.numbers[firstChanged] ?? 0)) return false
  // `^` 不包含别的版本号的预发布
  if (to.prerelease !== undefined) return true
  const firstNonZero = from.numbers.findIndex((value) => value !== 0)
  return firstChanged <= (firstNonZero === -1 ? 2 : firstNonZero)
}

/** 直接替换文字，不重新序列化，别的行一个字都不变 */
export function upgradeText(text: string, latest: string): string {
  return text.replaceAll(RANGE, (whole, before: string, _name, range: string, after: string) =>
    isOutdated(range, latest) ? `${before}^${latest}${after}` : whole,
  )
}

export function packagesIn(text: string): string[] {
  return [...text.matchAll(RANGE)].map((match) => match[2] ?? '')
}

/** 所有包一次发布、版本相同；不同说明正发到一半，这时升级会装不上 */
export function commonVersion(versions: ReadonlyMap<string, string>): string {
  const [version, ...others] = new Set(versions.values())
  if (version === undefined) throw new Error('模板里没有找到 @ruleo/* 的依赖')
  if (others.length > 0) {
    const list = [...versions].map(([name, value]) => `  ${name}  ${value}`).join('\n')
    throw new Error(`@ruleo/* 在 npm 上的版本不一致，等全部发布完再运行：\n${list}`)
  }
  return version
}

async function latestOf(name: string): Promise<string> {
  const registry = process.env['NPM_REGISTRY'] ?? 'https://registry.npmjs.org'
  const response = await fetch(`${registry}/${name.replace('/', '%2f')}/latest`)
  if (!response.ok) throw new Error(`查 ${name} 的最新版本失败：HTTP ${String(response.status)}`)
  const { version } = (await response.json()) as { version: string }
  return version
}

function manifests(root: string): string[] {
  return ['layers', 'templates'].flatMap((directory) =>
    readdirSync(path.join(root, directory), { recursive: true, encoding: 'utf8' })
      .filter((file) => path.basename(file) === 'package.json' && !file.includes('node_modules'))
      .map((file) => path.join(root, directory, file)),
  )
}

async function main(root: string): Promise<void> {
  const files = manifests(root).map((file) => ({ file, text: readFileSync(file, 'utf8') }))
  const names = [...new Set(files.flatMap(({ text }) => packagesIn(text)))].toSorted()
  const versions = await Promise.all(
    names.map(async (name) => [name, await latestOf(name)] as const),
  )
  const latest = commonVersion(new Map(versions))
  const changed = files.filter(({ text }) => upgradeText(text, latest) !== text)
  for (const { file, text } of changed) writeFileSync(file, upgradeText(text, latest))
  if (changed.length > 0) console.log(latest)
}

if (import.meta.main) await main(process.cwd())
