/**
 * Wikimedia asks automated clients for a contact in their User-Agent, and answers 429 to
 * generic ones: the repository URL is that contact, without any personal data.
 */
const USER_AGENT = 'defilmenaiguille-pool/0.1 (https://github.com/JulienMattiussi/defilmenaiguille)'

const MAX_ATTEMPTS = 6

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** A response that is neither OK nor worth retrying (404, 401...). */
export class HttpError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/**
 * Fetches a URL and returns its body, retrying on 429 and 5xx with the server's
 * Retry-After (or a growing delay). `isComplete` lets a caller retry a 200 whose body
 * is truncated, which the Wikidata endpoint returns when a query times out mid-stream.
 */
export async function fetchText(
  url: string,
  init: RequestInit = {},
  isComplete: (body: string) => boolean = () => true,
): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      ...init,
      headers: { 'User-Agent': USER_AGENT, ...init.headers },
    })
    const body = await res.text()
    const last = attempt === MAX_ATTEMPTS
    if (res.ok && isComplete(body)) return body
    const retryable = res.ok || res.status === 429 || res.status >= 500
    if (!retryable || last) {
      throw new HttpError(
        res.status,
        `${res.status} from ${new URL(url).host}: ${body.slice(0, 200)}`,
      )
    }
    const retryAfter = Number(res.headers.get('retry-after')) || 5 * attempt
    console.warn(`${res.status} from ${new URL(url).host}, retrying in ${retryAfter}s`)
    await sleep(retryAfter * 1000)
  }
}

export function isJson(body: string): boolean {
  try {
    JSON.parse(body)
    return true
  } catch {
    return false
  }
}
