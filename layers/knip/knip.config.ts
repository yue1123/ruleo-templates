// Knip：找出没人用的文件、导出和依赖（pnpm knip）。
// Vite、Vitest、Vue、ESLint、dependency-cruiser 等由 Knip 的插件按依赖自动识别，约定式路由的页面、src/mocks/ 也能从入口找到，
// 这里只写它识别不到的。每条忽略都要写原因：不要为了让检查通过而忽略，先确认是不是真的没人用，没人用就删掉。

import type { KnipConfig } from 'knip'

import { existsSync } from 'node:fs'

const config: KnipConfig = {
  workspaces: {
    // 根目录的应用；packages/ 下的本地包按默认规则检查（package.json 的入口、测试文件），不用另外配置
    '.': {
      entry: [
        // @ruleo/vite-config 的 conventions()（testing 选项）默认把它加进 Vitest 的 setupFiles，Knip 读不到插件运行时补的配置
        'src/test-setup.ts',
        // ruleo 的配置文件，由 ruleo 自己加载。用到时才有，没有时不写：Knip 会提示这个入口找不到
        ...(existsSync('ruleo.config.ts') ? ['ruleo.config.ts'] : []),
      ],
      // @ruleo/stylelint-config 把预设和插件解析成它自己 node_modules 里的路径，Knip 执行配置后会当成本项目引用了这些包；
      // 只把 stylelint.config.ts 当普通入口，分析它的 import
      stylelint: {
        config: [],
        entry: ['stylelint.config.ts'],
      },
      ignoreDependencies: [
        // 命令行 pnpm ruleo（按生成器新建代码等），由人和 agent 直接运行，不写在脚本里
        '@ruleo/cli',
        // lefthook.yml 用 extends 引用 node_modules/@ruleo/lefthook-config/ 下的文件，Knip 不跟踪 extends
        '@ruleo/lefthook-config',
        // 共享 hooks 里的密钥检查（@ruleo/lefthook-config 的 src/scripts/secrets.sh）调用它
        'secretlint',
        // 模板预装的库，写业务代码时直接用，不要另装同类的库（见 AGENTS.md）。用上之后也留着：knip 脚本带了 --no-config-hints，不提示删掉多余的忽略
        '@ruleo/frame',
        'es-toolkit',
      ],
    },
  },
}

export default config
