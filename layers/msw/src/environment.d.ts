// 由 @ruleo/vite-config 根据 .env 文件生成，不要手改：改了 .env 后运行 pnpm dev 或 pnpm build 更新

// prettier-ignore
interface ImportMetaEnv {
  /** 是否用 MSW 模拟接口（src/mocks/handlers.ts），只在开发环境生效 */
  readonly VITE_ENABLE_MOCK: boolean
}
