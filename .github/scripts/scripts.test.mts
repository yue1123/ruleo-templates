/** `node --test .github/scripts/*.test.mts` */

import { test } from 'node:test'
import assert from 'node:assert/strict'

import { nextVersion } from './next-version.mts'
import { isOutdated, packagesIn, upgradeText, commonVersion } from './upgrade-ruleo.mts'

test('范围已经包含最新版本时不升级', () => {
  for (const [range, latest] of [
    ['^0.1.0-beta.0', '0.1.0-beta.0'],
    ['^0.1.0-beta.0', '0.1.0-beta.3'],
    ['^0.1.0-beta.0', '0.1.0'],
    ['^0.1.0-beta.0', '0.1.5'],
    ['^1.0.0', '1.4.0'],
  ] as const) {
    assert.equal(isOutdated(range, latest), false, `${range} ${latest}`)
  }
})

test('范围不包含最新版本时升级', () => {
  for (const [range, latest] of [
    ['^0.1.0-beta.0', '0.2.0'],
    ['^0.1.5', '1.0.0'],
    ['^1.4.0', '2.0.0'],
    ['^0.1.0', '0.1.1-beta.0'],
    ['^0.0.1', '0.0.2'],
  ] as const) {
    assert.equal(isOutdated(range, latest), true, `${range} ${latest}`)
  }
})

test('不往回改，不认识的写法报错', () => {
  assert.equal(isOutdated('^0.2.0', '0.1.9'), false)
  assert.equal(isOutdated('^1.0.0', '0.9.0'), false)
  assert.throws(() => isOutdated('latest', '0.2.0'), /要写成/u)
})

test('只改 @ruleo/* 的版本，别的原样保留', () => {
  const text = '{\n  "a": { "@ruleo/cli": "^0.1.0", "vue": "^0.1.0" },\n  "files": ["x"]\n}\n'
  assert.deepEqual(packagesIn(text), ['@ruleo/cli'])
  assert.equal(
    upgradeText(text, '0.2.0'),
    text.replace('"@ruleo/cli": "^0.1.0"', '"@ruleo/cli": "^0.2.0"'),
  )
})

test('版本不一致时报错', () => {
  assert.equal(
    commonVersion(
      new Map([
        ['a', '0.2.0'],
        ['b', '0.2.0'],
      ]),
    ),
    '0.2.0',
  )
  assert.throws(
    () =>
      commonVersion(
        new Map([
          ['a', '0.2.0'],
          ['b', '0.1.0'],
        ]),
      ),
    /不一致/u,
  )
})

test('模板的下一个版本号', () => {
  assert.equal(nextVersion(undefined, []), '0.1.0')
  assert.equal(nextVersion('0.1.0', ['fix: 改错字']), '0.1.1')
  assert.equal(nextVersion('0.1.3', ['fix: 改错字', 'feat: 升级']), '0.2.0')
  assert.equal(nextVersion('0.1.3', ['feat!: 换掉路由']), '0.2.0')
  assert.equal(nextVersion('1.2.3', ['feat(vue-app): 新页面']), '1.3.0')
  assert.equal(nextVersion('1.2.3', ['fix: 改\n\nBREAKING CHANGE: 要改配置']), '2.0.0')
})
