import { apiFetch, clearStoredToken, setStoredToken } from '../lib/api'
import type { LoginResponse } from '../types/estudiante'

export async function login(email: string, password: string): Promise<LoginResponse> {
  const data = await apiFetch<LoginResponse>(
    '/login',
    {
      method: 'POST',
      auth: false,
      body: JSON.stringify({ email, password }),
    },
  )
  setStoredToken(data.access_token)
  return data
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<{ message: string }>('/logout', { method: 'POST' })
  } finally {
    clearStoredToken()
  }
}
