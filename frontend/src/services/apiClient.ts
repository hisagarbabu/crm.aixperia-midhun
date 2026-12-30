export const API_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const messageFrom = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Could not reach the server. Try again.'

interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  /** Renew an expired access token and try once more. Turn off for sign-in and sign-out. */
  retryOnUnauthorized?: boolean
}

const send = (path: string, method: string, body: unknown): Promise<Response> =>
  fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    ...(body !== undefined && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  })

let pendingRefresh: Promise<boolean> | null = null

/** Requests that fail at the same time share one refresh call. */
const refreshAccessToken = (): Promise<boolean> => {
  pendingRefresh ??= send('/auth/refresh', 'POST', undefined)
    .then((response) => response.ok)
    .finally(() => {
      pendingRefresh = null
    })
  return pendingRefresh
}

export const apiRequest = async <T>(
  path: string,
  { method = 'GET', body, retryOnUnauthorized = true }: RequestOptions = {},
): Promise<T> => {
  let response = await send(path, method, body)
  if (response.status === 401 && retryOnUnauthorized && (await refreshAccessToken())) {
    response = await send(path, method, body)
  }

  const result = (await response.json().catch(() => null)) as ApiResponse<T> | null
  if (!response.ok || !result?.success) {
    throw new ApiError(response.status, result?.message ?? 'Something went wrong')
  }
  return result.data as T
}
