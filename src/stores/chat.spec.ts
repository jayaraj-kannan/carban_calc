import { setActivePinia, createPinia } from 'pinia'
import { describe, beforeEach, it, expect, vi } from 'vitest'
import { useChatStore } from './chat'
import { useActivitiesStore } from './activities'

if (typeof crypto === 'undefined') {
  (globalThis as any).crypto = {
    randomUUID: () => 'test-chat-uuid'
  } as any
} else if (!crypto.randomUUID) {
  (crypto as any).randomUUID = () => 'test-chat-uuid'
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

describe('Chat Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
    vi.useFakeTimers()
    useChatStore().clearChat()
  })

  it('starts with closed chat and empty/default message states', () => {
    const store = useChatStore()
    expect(store.isOpen).toBe(false)
    expect(store.isTyping).toBe(false)
    expect(store.messages).toEqual([])
  })

  it('can open, close, and toggle chat', () => {
    const store = useChatStore()
    
    // Toggle to open
    store.toggleChat()
    expect(store.isOpen).toBe(true)

    // Toggle to close
    store.toggleChat()
    expect(store.isOpen).toBe(false)

    // Open chat adds a welcome message
    store.openChat()
    expect(store.isOpen).toBe(true)
    expect(store.messages.length).toBe(1)
    expect(store.messages[0].role).toBe('ai')
    expect(store.messages[0].text).toContain('carban Calc')

    // Close chat
    store.closeChat()
    expect(store.isOpen).toBe(false)
  })

  it('can clear chat', () => {
    const store = useChatStore()
    store.openChat()
    expect(store.messages.length).toBe(1)
    
    store.clearChat()
    expect(store.messages.length).toBe(0)
  })

  // Test the response logic for different user inputs
  const testResponse = async (input: string, assertions: (text: string) => void) => {
    const store = useChatStore()
    const promise = store.sendMessage(input)
    
    // fast-forward the thinking timer
    await vi.runAllTimersAsync()
    await promise

    const responseText = store.messages[store.messages.length - 1].text
    assertions(responseText)
  }

  it('responds to greetings', async () => {
    await testResponse('Hello there!', (text) => {
      expect(text).toContain('Hello!')
    })
  })

  it('responds with prompt to track if user asks about data but has no logged activities', async () => {
    await testResponse('Show my emissions data', (text) => {
      expect(text).toContain("haven't logged any activities")
    })
  })

  it('responds with statistics summary if user has data (Transport highest)', async () => {
    const activitiesStore = useActivitiesStore()
    activitiesStore.addActivity('2026-06-20', 'transport', 'Car (Petrol)', 10, 'km', 1.92)

    await testResponse('What is my carbon footprint?', (text) => {
      expect(text).toContain('Here\'s a summary')
      expect(text).toContain('Today')
      expect(text).toContain('Transport')
    })
  })

  it('responds with statistics summary if user has data (Food highest)', async () => {
    const activitiesStore = useActivitiesStore()
    const today = new Date().toISOString().split('T')[0]
    activitiesStore.addActivity(today, 'food', 'Beef Meal', 2, 'meals', 13.22)

    await testResponse('What is my carbon footprint?', (text) => {
      expect(text).toContain('Here\'s a summary')
      expect(text).toContain('Food')
      expect(text).toContain('plant-based meals')
    })
  })

  it('responds with statistics summary if user has data (Energy highest)', async () => {
    const activitiesStore = useActivitiesStore()
    const today = new Date().toISOString().split('T')[0]
    activitiesStore.addActivity(today, 'energy', 'Electricity', 50, 'kWh', 21.65)

    await testResponse('What is my carbon footprint?', (text) => {
      expect(text).toContain('Here\'s a summary')
      expect(text).toContain('Energy')
      expect(text).toContain('energy-efficient appliances')
    })
  })

  it('provides tips when asked', async () => {
    const originalRandom = Math.random
    let calls = 0
    // Mock random to account for:
    // 1st call: setTimeout delay in sendMessage
    // 2nd call: tip1 selection
    // 3rd call: tip2 selection (collision)
    // 4th call: tip2 selection (resolved)
    Math.random = () => {
      calls++
      if (calls === 1) return 0.5
      if (calls === 2 || calls === 3) return 0.2
      return 0.3
    }

    try {
      await testResponse('give me a tip to reduce emissions', (text) => {
        expect(text).toContain('Here are some tips')
      })
    } finally {
      Math.random = originalRandom
    }
  })

  it('shares interesting facts when asked', async () => {
    await testResponse('fact please', (text) => {
      expect(text).toContain('Did you know?')
    })
  })

  it('provides specific advice on transport category', async () => {
    await testResponse('car emissions', (text) => {
      expect(text).toContain('Transport & CO2')
    })
  })

  it('provides specific advice on food category', async () => {
    await testResponse('food and vegan diet', (text) => {
      expect(text).toContain('Food & CO2')
    })
  })

  it('provides specific advice on energy category', async () => {
    await testResponse('how is solar energy better for power?', (text) => {
      expect(text).toContain('Energy & CO2')
    })
  })

  it('explains what a carbon footprint is with different sub-expressions', async () => {
    // cover co2 branch
    await testResponse('what is co2', (text) => {
      expect(text).toContain('What is a Carbon Footprint?')
    })
    // cover footprint branch
    await testResponse('what is footprint', (text) => {
      expect(text).toContain('What is a Carbon Footprint?')
    })
  })

  it('returns default catch-all response with a random fact for general queries', async () => {
    await testResponse('general response query', (text) => {
      expect(text).toContain('Great question!')
      expect(text).toContain('You can ask me about:')
    })
  })

  it('covers all sub-expressions for my data query', async () => {
    // msg.includes('emission')
    await testResponse('my emission', (text) => {
      expect(text).toContain("haven't logged")
    })
    // msg.includes('data')
    await testResponse('my data', (text) => {
      expect(text).toContain("haven't logged")
    })
    // msg.includes('co2')
    await testResponse('my co2', (text) => {
      expect(text).toContain("haven't logged")
    })
    // msg.includes('carbon')
    await testResponse('my carbon', (text) => {
      expect(text).toContain("haven't logged")
    })
    // msg.includes('footprint')
    await testResponse('my footprint', (text) => {
      expect(text).toContain("haven't logged")
    })
  })

  it('covers statistics summary with empty breakdown list', async () => {
    const activitiesStore = useActivitiesStore()
    activitiesStore.addActivity('2026-06-20', 'transport', 'Car (Petrol)', 10, 'km', 1.92)
    
    const originalBreakdown = activitiesStore.getCategoryBreakdown
    activitiesStore.getCategoryBreakdown = () => []

    try {
      await testResponse('What is my carbon footprint?', (text) => {
        expect(text).toContain('Here\'s a summary')
        expect(text).not.toContain('highest emission category')
      })
    } finally {
      activitiesStore.getCategoryBreakdown = originalBreakdown
    }
  })

  it('covers statistics summary with Shopping as highest category', async () => {
    const activitiesStore = useActivitiesStore()
    const today = new Date().toISOString().split('T')[0]
    activitiesStore.addActivity(today, 'shopping', 'Electronics', 1, 'items', 50.0)

    await testResponse('What is my carbon footprint?', (text) => {
      expect(text).toContain('Here\'s a summary')
      expect(text).toContain('Shopping')
    })
  })

  it('covers openChat when messages are not empty', () => {
    const store = useChatStore()
    store.openChat()
    expect(store.messages.length).toBe(1)
    
    // open again should not add a second welcome message
    store.openChat()
    expect(store.messages.length).toBe(1)
  })
})
