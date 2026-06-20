import { setActivePinia, createPinia } from 'pinia'
import { describe, beforeEach, it, expect } from 'vitest'
import { useAuthStore } from './auth'

// polyfill crypto.randomUUID for testing environment
if (typeof crypto === 'undefined') {
  (globalThis as any).crypto = {
    randomUUID: () => 'test-uuid-1234'
  } as any
} else if (!crypto.randomUUID) {
  (crypto as any).randomUUID = () => 'test-uuid-1234'
}

// polyfill localStorage for Node testing environment
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = String(value) },
    clear: () => { store = {} },
    removeItem: (key: string) => { delete store[key] },
  }
})()
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('starts with null user and not authenticated', () => {
    const store = useAuthStore()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
    expect(store.initials).toBe('?')
  })

  it('can sign up a new user successfully', () => {
    const store = useAuthStore()
    const result = store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    expect(result.success).toBe(true)
    expect(result.message).toContain('created successfully')
    expect(store.user).not.toBeNull()
    expect(store.user?.name).toBe('Eco Champion')
    expect(store.user?.email).toBe('eco@test.com')
    expect(store.isAuthenticated).toBe(true)
    expect(store.initials).toBe('EC')
  })

  it('returns "?" or single letter initials correctly', () => {
    const store = useAuthStore()
    
    // Default null
    expect(store.initials).toBe('?')

    // Empty name
    store.signUp('', 'eco@test.com', 'eco123')
    expect(store.initials).toBe('?')

    // Single name
    store.updateProfile('Eco')
    expect(store.initials).toBe('E')

    // Multiple names
    store.updateProfile('Eco Champion Test')
    expect(store.initials).toBe('EC')
  })

  it('fails to sign up if account already exists', () => {
    const store = useAuthStore()
    store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    const result = store.signUp('Eco Champion 2', 'eco@test.com', 'eco456')
    expect(result.success).toBe(false)
    expect(result.message).toContain('already exists')
  })

  it('can sign in successfully with correct credentials', () => {
    const store = useAuthStore()
    store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    // Sign out first
    store.signOut()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)

    // Sign in
    const result = store.signIn('eco@test.com', 'eco123')
    expect(result.success).toBe(true)
    expect(result.message).toContain('Signed in successfully')
    expect(store.user?.name).toBe('Eco Champion')
    expect(store.isAuthenticated).toBe(true)
  })

  it('fails to sign in with incorrect password or unregistered email', () => {
    const store = useAuthStore()
    store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    // Incorrect password
    let result = store.signIn('eco@test.com', 'wrong')
    expect(result.success).toBe(false)
    expect(result.message).toContain('Invalid email or password')

    // Unregistered email
    result = store.signIn('random@test.com', 'eco123')
    expect(result.success).toBe(false)
    expect(result.message).toContain('Invalid email or password')
  })

  it('can sign out successfully', () => {
    const store = useAuthStore()
    store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    store.signOut()
    expect(store.user).toBeNull()
    expect(store.isAuthenticated).toBe(false)
  })

  it('can update profile name successfully', () => {
    const store = useAuthStore()
    store.signUp('Eco Champion', 'eco@test.com', 'eco123')
    
    store.updateProfile('New Name')
    expect(store.user?.name).toBe('New Name')
  })

  it('does not update profile if user is not logged in', () => {
    const store = useAuthStore()
    store.updateProfile('New Name')
    expect(store.user).toBeNull()
  })
})
