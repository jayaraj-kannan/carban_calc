import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { authApi, setToken, clearToken, type ApiUser } from '@/api/client'

export interface User {
  id: string
  name: string
  email: string
  joinDate: string
}

function toUser(api: ApiUser): User {
  return { id: api.id, name: api.name, email: api.email, joinDate: api.join_date }
}

export const useAuthStore = defineStore('auth', () => {
  const storedUser = useLocalStorage<User | null>('carbontrack-user', null)

  const user = ref<User | null>(storedUser.value)
  const isAuthenticated = computed(() => user.value !== null)
  const apiAvailable = ref(true) // flips to false if server is unreachable

  const initials = computed(() => {
    if (!user.value?.name) return '?'
    const parts = user.value.name.split(' ')
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2)
  })

  // ── Sign Up ──────────────────────────────────────────────────────────────────
  async function signUp(name: string, email: string, password: string): Promise<{ success: boolean; message: string }> {
    // ① Try the API
    if (apiAvailable.value) {
      try {
        const res = await authApi.signUp(name, email, password)
        if (res.user && res.token) {
          setToken(res.token)
          const u = toUser(res.user)
          user.value = u
          storedUser.value = u
        }
        return { success: res.success, message: res.message }
      } catch (err: any) {
        if (err?.status === 409) {
          return { success: false, message: 'An account with this email already exists.' }
        }
        // Server unreachable — fall through to local store
        apiAvailable.value = false
      }
    }

    // ② Offline fallback (original localStorage implementation)
    const storedUsers = JSON.parse(localStorage.getItem('carbontrack-users-db') ?? '[]') as { email: string; password: string; name: string }[]
    if (storedUsers.find(u => u.email === email)) {
      return { success: false, message: 'An account with this email already exists.' }
    }
    storedUsers.push({ email, password, name })
    localStorage.setItem('carbontrack-users-db', JSON.stringify(storedUsers))

    const newUser: User = { id: crypto.randomUUID(), name, email, joinDate: new Date().toISOString() }
    user.value = newUser
    storedUser.value = newUser
    return { success: true, message: 'Account created successfully!' }
  }

  // ── Sign In ──────────────────────────────────────────────────────────────────
  async function signIn(email: string, password: string): Promise<{ success: boolean; message: string }> {
    if (apiAvailable.value) {
      try {
        const res = await authApi.signIn(email, password)
        if (res.success && res.user && res.token) {
          setToken(res.token)
          const u = toUser(res.user)
          user.value = u
          storedUser.value = u
        }
        return { success: res.success, message: res.message }
      } catch {
        apiAvailable.value = false
      }
    }

    // Offline fallback
    const storedUsers = JSON.parse(localStorage.getItem('carbontrack-users-db') ?? '[]') as { email: string; password: string; name: string }[]
    const found = storedUsers.find(u => u.email === email && u.password === password)
    if (!found) return { success: false, message: 'Invalid email or password.' }
    const loggedInUser: User = { id: crypto.randomUUID(), name: found.name, email: found.email, joinDate: new Date().toISOString() }
    user.value = loggedInUser
    storedUser.value = loggedInUser
    return { success: true, message: 'Signed in successfully!' }
  }

  // ── Sign Out ─────────────────────────────────────────────────────────────────
  async function signOut() {
    try { await authApi.signOut() } catch {}
    clearToken()
    user.value = null
    storedUser.value = null
  }

  // ── Update Profile ───────────────────────────────────────────────────────────
  async function updateProfile(name: string) {
    if (user.value) {
      try { await authApi.updateMe(name) } catch {}
      user.value.name = name
      storedUser.value = { ...user.value }
    }
  }

  return { user, isAuthenticated, initials, apiAvailable, signUp, signIn, signOut, updateProfile }
})
