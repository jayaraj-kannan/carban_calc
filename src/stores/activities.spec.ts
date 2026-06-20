import { setActivePinia, createPinia } from 'pinia'
import { describe, beforeEach, it, expect } from 'vitest'
import { useLocalStorage } from '@vueuse/core'
import { useActivitiesStore } from './activities'

if (typeof crypto === 'undefined') {
  (globalThis as any).crypto = {
    randomUUID: () => 'test-activity-uuid'
  } as any
} else if (!crypto.randomUUID) {
  (crypto as any).randomUUID = () => 'test-activity-uuid'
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

describe('Activities Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('starts with empty activities', () => {
    const store = useActivitiesStore()
    expect(store.activities).toEqual([])
    expect(store.totalTrackedDays).toBe(0)
    expect(store.totalCO2).toBe(0)
  })

  it('can add and remove activities', () => {
    const store = useActivitiesStore()
    store.addActivity('2026-06-20', 'transport', 'Car (Petrol)', 10, 'km', 1.92)
    
    expect(store.activities.length).toBe(1)
    expect(store.activities[0].name).toBe('Car (Petrol)')
    expect(store.activities[0].co2Kg).toBe(1.92)
    expect(store.totalCO2).toBe(1.92)
    expect(store.totalTrackedDays).toBe(1)

    // Remove
    const id = store.activities[0].id
    store.removeActivity(id)
    expect(store.activities.length).toBe(0)
    expect(store.totalCO2).toBe(0)
  })

  it('filters activities by date correctly', () => {
    const store = useActivitiesStore()
    store.addActivity('2026-06-20', 'transport', 'Car (Petrol)', 10, 'km', 1.92)
    store.addActivity('2026-06-21', 'energy', 'Electricity', 20, 'kWh', 8.66)

    const list = store.getByDate('2026-06-20')
    expect(list.length).toBe(1)
    expect(list[0].name).toBe('Car (Petrol)')
  })

  it('calculates today total correctly', () => {
    const store = useActivitiesStore()
    const today = new Date().toISOString().split('T')[0]
    
    store.addActivity(today, 'food', 'Beef Meal', 1, 'meals', 6.61)
    store.addActivity(today, 'food', 'Coffee', 2, 'cups', 0.42)
    store.addActivity('1999-12-31', 'transport', 'Bus', 10, 'km', 0.89)

    expect(store.getTodayTotal()).toBe(7.03)
  })

  it('calculates weekly data and weekly total correctly', () => {
    const store = useActivitiesStore()
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const yesterdayStr = yesterday.toISOString().split('T')[0]

    store.addActivity(yesterdayStr, 'energy', 'Dryer', 1, 'loads', 2.4)
    
    const weeklyData = store.getWeeklyData()
    expect(weeklyData.length).toBe(7)
    
    const yesterdayData = weeklyData.find(d => d.date === yesterdayStr)
    expect(yesterdayData?.total).toBe(2.4)
    expect(store.getWeeklyTotal()).toBe(2.4)
  })

  it('calculates monthly total and category breakdown correctly', () => {
    const store = useActivitiesStore()
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    
    // Add activity in current month
    store.addActivity(todayStr, 'transport', 'Bus', 10, 'km', 0.89)
    store.addActivity(todayStr, 'energy', 'Electricity', 10, 'kWh', 4.33)

    // Add activity in a different month/year
    store.addActivity('2020-01-01', 'food', 'Beef Meal', 1, 'meals', 6.61)

    expect(store.getMonthlyTotal()).toBe(5.22)

    const breakdown = store.getCategoryBreakdown()
    expect(breakdown.length).toBe(2)
    
    const transportBreakdown = breakdown.find(b => b.category === 'Transport')
    expect(transportBreakdown?.total).toBe(0.89)
  })

  it('calculates daily average correctly', () => {
    const store = useActivitiesStore()
    expect(store.getDailyAverage()).toBe(0)

    store.addActivity('2026-06-20', 'transport', 'Bus', 10, 'km', 0.89)
    store.addActivity('2026-06-20', 'energy', 'Electricity', 10, 'kWh', 4.11)
    store.addActivity('2026-06-21', 'food', 'Beef Meal', 1, 'meals', 6.61)

    // total CO2 = 0.89 + 4.11 + 6.61 = 11.61
    // unique days = 2
    // average = 5.805 -> rounded to 5.81
    expect(store.getDailyAverage()).toBe(5.81)
  })

  it('calculates best day correctly', () => {
    const store = useActivitiesStore()
    expect(store.getBestDay()).toBeNull()

    store.addActivity('2026-06-20', 'transport', 'Bus', 10, 'km', 2.5)
    store.addActivity('2026-06-21', 'food', 'Vegetarian Meal', 1, 'meals', 0.51)
    store.addActivity('2026-06-22', 'shopping', 'Electronics', 1, 'items', 50)

    const best = store.getBestDay()
    expect(best).not.toBeNull()
    expect(best?.date).toBe('2026-06-21')
    expect(best?.total).toBe(0.51)
  })
})
