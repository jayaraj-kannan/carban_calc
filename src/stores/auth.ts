import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export interface User {
  id: string
  name: string
  email: string
  joinDate: string
}

export const useAuthStore = defineStore('auth', () => {
  const storedUser = useLocalStorage<User | null>('carbontrack-user', null)
  const storedUsers = useLocalStorage<Array<{ email: string; password: string; name: string }>>('carbontrack-users-db', [])

  const user = ref<User | null>(storedUser.value)
  const isAuthenticated = computed(() => user.value !== null)

  const initials = computed(() => {
    if (!user.value?.name) return '?'
    const parts = user.value.name.split(' ')
    return parts.map(p => p[0]).join('').toUpperCase().slice(0, 2)
  })

  function signUp(name: string, email: string, password: string): { success: boolean; message: string } {
    const existing = storedUsers.value.find(u => u.email === email)
    if (existing) {
      return { success: false, message: 'An account with this email already exists.' }
    }

    storedUsers.value.push({ email, password, name })

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      joinDate: new Date().toISOString(),
    }
    user.value = newUser
    storedUser.value = newUser

    return { success: true, message: 'Account created successfully!' }
  }

  function signIn(email: string, password: string): { success: boolean; message: string } {
    const found = storedUsers.value.find(u => u.email === email && u.password === password)
    if (!found) {
      return { success: false, message: 'Invalid email or password.' }
    }

    const loggedInUser: User = {
      id: crypto.randomUUID(),
      name: found.name,
      email: found.email,
      joinDate: new Date().toISOString(),
    }
    user.value = loggedInUser
    storedUser.value = loggedInUser

    return { success: true, message: 'Signed in successfully!' }
  }

  function signOut() {
    user.value = null
    storedUser.value = null
  }

  function updateProfile(name: string) {
    if (user.value) {
      user.value.name = name
      storedUser.value = { ...user.value }
    }
  }

  return {
    user,
    isAuthenticated,
    initials,
    signUp,
    signIn,
    signOut,
    updateProfile,
  }
})
