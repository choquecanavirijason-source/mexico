const TOKEN_KEY = 'rnp_access_token'

export function getApiBase(): string {
  const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? 'https://cedulaprofesional.sepgobb.mx/api';
  return base
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export type ApiErrorBody = {
  message?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  status: number
  body: ApiErrorBody | null

  constructor(message: string, status: number, body: ApiErrorBody | null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

async function parseJsonSafe(res: Response): Promise<unknown | null> {
  const text = await res.text()
  if (!text) {
    return null
  }
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = true, headers: initHeaders, ...rest } = init
  const headers = new Headers(initHeaders)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  if (rest.body !== undefined && typeof rest.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  const url = path.startsWith('http') ? path : `${getApiBase()}${path.startsWith('/') ? '' : '/'}${path}`
  const res = await fetch(url, { ...rest, headers })

  const payload = (await parseJsonSafe(res)) as ApiErrorBody | T | null

  if (res.status === 401 && auth) {
    clearStoredToken()
    if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/login')) {
      window.location.assign('/login')
    }
  }

  if (!res.ok) {
    const errBody = payload as ApiErrorBody | null
    const msg =
      errBody?.message ??
      (errBody?.errors && Object.values(errBody.errors).flat().join(' ')) ??
      res.statusText
    throw new ApiError(msg || 'Error de red', res.status, errBody)
  }

  return payload as T
}
