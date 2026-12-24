// 请求层：基于 ky 的轻量封装，只放机制（超时、错误分类、token、401、解包、上报的注入点、重试判断、带进度的发送）。
// 接口地址、后端响应格式、token 从哪来、401 之后做什么都由应用在 src/api/http.ts 里传进来

export type { HttpOptions } from './create-http'
export type { Upload, UploadOptions, UploadProgress } from './create-upload'
export type { RequestErrorKind, RequestErrorDetails } from './request-error'
export { createUpload } from './create-upload'
export { MAX_RETRIES, shouldRetry } from './retry'
export { createHttp, DEFAULT_TIMEOUT } from './create-http'
export { RequestError, isRequestError, toRequestError } from './request-error'
