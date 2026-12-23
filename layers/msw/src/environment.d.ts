// 由 @ruleo/vite-config 根据 .env 文件生成，不要手改：改了 .env 后运行 pnpm dev 或 pnpm build 更新
/* eslint @typescript-eslint/naming-convention: "off", jsdoc/no-multi-asterisks: "off" -- 属性名和注释照 .env 里的原样写 */

// prettier-ignore
interface ImportMetaEnv {
  /** 是否用 MSW 模拟接口（src/mocks/handlers.ts），只在开发环境生效 */
  readonly VITE_ENABLE_MOCK: boolean
}

// 只认上面写出来的变量，名字写错时类型检查报错。不在 .env 里的变量，在自己的 .d.ts 里补进 ImportMetaEnv
// prettier-ignore
interface ViteTypeOptions {
  strictImportMetaEnv: unknown
}
