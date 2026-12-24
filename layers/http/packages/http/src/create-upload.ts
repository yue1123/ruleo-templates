// 带进度的上传。ky 的 onUploadProgress 靠流式请求体计算进度，Chromium 只允许在 HTTP/2 以上这样发，HTTP/1.1 下请求直接失败，
// 所以换成 XMLHttpRequest 发送。只换「怎么发」这一步：地址前缀、token、401、解包、超时、取消、错误类型都沿用传进来的 http。
// 分片、并发、暂停、重试、断点续传每个项目都不一样，不放在这里，由业务代码用它拼出来

import type { Options, KyInstance, ResponsePromise } from 'ky'

export interface UploadProgress {
  /** 已经发出的字节数 */
  loaded: number
  /** 一共要发的字节数：请求体是 FormData 时包括分隔符，比文件略大 */
  total: number
}

/** 除了下面几项都是 ky 的选项（`method`、`headers`、`signal`、`timeout`、`searchParams` 等，写法和 `http` 一样） */
export interface UploadOptions extends Omit<
  Options,
  'body' | 'json' | 'fetch' | 'onUploadProgress'
> {
  /** 请求体：Blob / File、FormData、ArrayBuffer 等，原样发出 */
  body: XMLHttpRequestBodyInit
  onProgress?: ((progress: UploadProgress) => void) | undefined
}

/** 用法和 `http.post()` 一样，返回值也一样：`.json()` 拿到响应体，`await` 拿到 Response（如读响应头里的 ETag） */
export type Upload = <T>(url: string | URL, options: UploadOptions) => ResponsePromise<T>

/** 不能带响应体的状态码：给 Response 传了响应体会报错 */
const EMPTY_BODY_STATUSES = new Set([204, 205, 304])

function toResponse(xhr: XMLHttpRequest): Response {
  const headers = new Headers()
  for (const line of xhr
    .getAllResponseHeaders()
    .trim()
    .split(/[\r\n]+/)) {
    const separator = line.indexOf(':')
    if (separator > 0) headers.append(line.slice(0, separator), line.slice(separator + 1).trim())
  }
  const { status, statusText } = xhr
  const body = EMPTY_BODY_STATUSES.has(status) ? undefined : (xhr.response as ArrayBuffer)
  return new Response(body, { status, statusText, headers })
}

/** 和 fetch 的约定一致：收到响应就成功（不管状态码），连不上抛 TypeError，取消时抛 AbortError */
function send(request: Request, { body, onProgress }: UploadOptions): Promise<Response> {
  return new Promise((resolve, reject) => {
    const { signal } = request
    const xhr = new XMLHttpRequest()
    const abort = () => {
      xhr.abort()
      reject(new DOMException('上传已取消', 'AbortError'))
    }
    if (signal.aborted) {
      abort()
      return
    }
    signal.addEventListener('abort', abort, { once: true })

    xhr.open(request.method, request.url)
    xhr.responseType = 'arraybuffer'
    xhr.withCredentials = request.credentials === 'include'
    for (const [name, value] of request.headers) xhr.setRequestHeader(name, value)
    if (onProgress) {
      xhr.upload.addEventListener('progress', ({ loaded, total }) => {
        onProgress({ loaded, total })
      })
    }
    xhr.addEventListener('load', () => {
      resolve(toResponse(xhr))
    })
    xhr.addEventListener('error', () => {
      // ky 按这句文字认出网络错误
      reject(new TypeError('Failed to fetch'))
    })
    xhr.addEventListener('loadend', () => {
      signal.removeEventListener('abort', abort)
    })
    xhr.send(body)
  })
}

/** 给一个请求实例配上带进度的上传。默认用 POST、不限时长（大文件传几分钟很正常） */
export function createUpload(http: KyInstance): Upload {
  return (url, options) => {
    // 请求体不交给 ky：由 XMLHttpRequest 直接发，浏览器按它的类型写 Content-Type（FormData 的分隔符也在里面）
    const { body: _body, onProgress: _onProgress, ...kyOptions } = options
    return http(url, {
      method: 'post',
      timeout: false,
      ...kyOptions,
      // ky 传进来的一定是 Request
      fetch: (request) => send(request as Request, options),
    })
  }
}
