/**
 * Carban Calc – API Client
 *
 * A thin fetch-based wrapper around the FastAPI backend.
 * Token is read from / written to localStorage so it survives page reloads.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

// ─── Token helpers ────────────────────────────────────────────────────────────

const TOKEN_KEY = 'carbontrack-api-token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

interface FetchOptions {
  method?: string
  body?: unknown
  auth?: boolean
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public detail: string,
  ) {
    super(detail)
    this.name = 'ApiError'
  }
}

async function apiFetch<T>(path: string, opts: FetchOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = opts

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let detail = `HTTP ${response.status}`
    try {
      const json = await response.json()
      detail = json.detail ?? json.message ?? detail
    } catch {}
    throw new ApiError(response.status, detail)
  }

  // 204 No Content
  if (response.status === 204) return undefined as T

  return response.json() as Promise<T>
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface ApiUser {
  id: string
  name: string
  email: string
  join_date: string
}

export interface AuthResponse {
  success: boolean
  message: string
  user?: ApiUser
  token?: string
}

export const authApi = {
  signUp: (name: string, email: string, password: string) =>
    apiFetch<AuthResponse>('/api/auth/signup', { method: 'POST', body: { name, email, password }, auth: false }),

  signIn: (email: string, password: string) =>
    apiFetch<AuthResponse>('/api/auth/signin', { method: 'POST', body: { email, password }, auth: false }),

  signOut: () => apiFetch<{ success: boolean }>('/api/auth/signout', { method: 'POST' }),

  getMe: () => apiFetch<ApiUser>('/api/auth/me'),

  updateMe: (name: string) =>
    apiFetch<ApiUser>('/api/auth/me', { method: 'PUT', body: { name } }),
}

// ─── Activities ───────────────────────────────────────────────────────────────

export interface ApiActivity {
  id: string
  date: string
  category: string
  name: string
  quantity: number
  unit: string
  co2_kg: number
  timestamp: number
}

export interface ActivityCreatePayload {
  date: string
  category: string
  name: string
  quantity: number
  unit: string
  co2_kg: number
}

export const activitiesApi = {
  list: () => apiFetch<ApiActivity[]>('/api/activities'),

  add: (payload: ActivityCreatePayload) =>
    apiFetch<ApiActivity>('/api/activities', { method: 'POST', body: payload }),

  delete: (id: string) =>
    apiFetch<{ success: boolean; message: string }>(`/api/activities/${id}`, { method: 'DELETE' }),

  clearAll: () =>
    apiFetch<{ success: boolean; message: string }>('/api/activities', { method: 'DELETE' }),

  getCategories: () => apiFetch<unknown[]>('/api/activities/categories', { auth: false }),
}

// ─── Analytics ────────────────────────────────────────────────────────────────

export interface ApiSummary {
  today_total: number
  weekly_total: number
  monthly_total: number
  daily_average: number
  total_tracked_days: number
  total_co2: number
  best_day: { date: string; total: number } | null
  weekly_data: { date: string; total: number }[]
  category_breakdown: { category: string; total: number; color: string }[]
}

export const analyticsApi = {
  getSummary: () => apiFetch<ApiSummary>('/api/analytics/summary'),
  getWeekly: () => apiFetch<{ date: string; total: number }[]>('/api/analytics/weekly'),
  getMonthly: () => apiFetch<{ monthly_total: number }>('/api/analytics/monthly'),
  getCategories: () =>
    apiFetch<{ category: string; total: number; color: string }[]>('/api/analytics/categories'),
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export interface ApiChatMessage {
  id: string
  role: 'user' | 'ai'
  text: string
  timestamp: number
}

export interface ChatSendResponse {
  user_message: ApiChatMessage
  ai_message: ApiChatMessage
}

export const chatApi = {
  getHistory: () => apiFetch<ApiChatMessage[]>('/api/chat'),

  send: (text: string, context?: ApiSummary) =>
    apiFetch<ChatSendResponse>('/api/chat', { method: 'POST', body: { text, context } }),

  clear: () => apiFetch<{ success: boolean }>('/api/chat', { method: 'DELETE' }),
}
