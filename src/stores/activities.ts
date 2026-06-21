import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { activitiesApi, type ApiActivity } from '@/api/client'

export interface Activity {
  id: string
  date: string // YYYY-MM-DD
  category: ActivityCategory
  name: string
  quantity: number
  unit: string
  co2Kg: number
  timestamp: number
}

export type ActivityCategory = 'transport' | 'energy' | 'food' | 'shopping' | 'waste'

export interface CategoryInfo {
  key: ActivityCategory
  label: string
  icon: string
  color: string
  activities: { name: string; unit: string; factor: number }[]
}

export const CATEGORIES: CategoryInfo[] = [
  {
    key: 'transport',
    label: 'Transport',
    icon: 'mdi-car',
    color: '#3B82F6',
    activities: [
      { name: 'Car (Petrol)', unit: 'km', factor: 0.192 },
      { name: 'Car (Diesel)', unit: 'km', factor: 0.171 },
      { name: 'Car (Electric)', unit: 'km', factor: 0.053 },
      { name: 'Bus', unit: 'km', factor: 0.089 },
      { name: 'Train', unit: 'km', factor: 0.041 },
      { name: 'Flight (Domestic)', unit: 'km', factor: 0.255 },
      { name: 'Flight (International)', unit: 'km', factor: 0.195 },
      { name: 'Motorcycle', unit: 'km', factor: 0.113 },
      { name: 'Bicycle', unit: 'km', factor: 0.0 },
      { name: 'Walking', unit: 'km', factor: 0.0 },
    ],
  },
  {
    key: 'energy',
    label: 'Energy',
    icon: 'mdi-lightning-bolt',
    color: '#F59E0B',
    activities: [
      { name: 'Electricity', unit: 'kWh', factor: 0.433 },
      { name: 'Natural Gas', unit: 'kWh', factor: 0.184 },
      { name: 'Air Conditioning', unit: 'hours', factor: 0.9 },
      { name: 'Heating', unit: 'hours', factor: 1.2 },
      { name: 'Washing Machine', unit: 'loads', factor: 0.6 },
      { name: 'Dryer', unit: 'loads', factor: 2.4 },
    ],
  },
  {
    key: 'food',
    label: 'Food',
    icon: 'mdi-food-apple',
    color: '#22C55E',
    activities: [
      { name: 'Beef Meal', unit: 'meals', factor: 6.61 },
      { name: 'Chicken Meal', unit: 'meals', factor: 1.82 },
      { name: 'Fish Meal', unit: 'meals', factor: 1.34 },
      { name: 'Vegetarian Meal', unit: 'meals', factor: 0.51 },
      { name: 'Vegan Meal', unit: 'meals', factor: 0.39 },
      { name: 'Dairy Products', unit: 'servings', factor: 0.84 },
      { name: 'Coffee', unit: 'cups', factor: 0.21 },
    ],
  },
  {
    key: 'shopping',
    label: 'Shopping',
    icon: 'mdi-cart',
    color: '#A855F7',
    activities: [
      { name: 'Clothing (New)', unit: 'items', factor: 10.0 },
      { name: 'Clothing (Second-hand)', unit: 'items', factor: 0.5 },
      { name: 'Electronics', unit: 'items', factor: 50.0 },
      { name: 'Furniture', unit: 'items', factor: 40.0 },
      { name: 'Groceries', unit: 'bags', factor: 3.5 },
    ],
  },
  {
    key: 'waste',
    label: 'Waste',
    icon: 'mdi-delete',
    color: '#EF4444',
    activities: [
      { name: 'General Waste', unit: 'kg', factor: 0.58 },
      { name: 'Recycling', unit: 'kg', factor: 0.02 },
      { name: 'Composting', unit: 'kg', factor: 0.01 },
      { name: 'Plastic Waste', unit: 'kg', factor: 2.53 },
    ],
  },
]

// ─── Helper: convert API shape → internal Activity shape ─────────────────────
function fromApi(a: ApiActivity): Activity {
  return {
    id: a.id,
    date: a.date,
    category: a.category as ActivityCategory,
    name: a.name,
    quantity: a.quantity,
    unit: a.unit,
    co2Kg: a.co2_kg,
    timestamp: a.timestamp,
  }
}

export const useActivitiesStore = defineStore('activities', () => {
  const storedActivities = useLocalStorage<Activity[]>('carbontrack-activities', [])
  const activities = ref<Activity[]>(storedActivities.value)
  const syncing = ref(false)
  const apiAvailable = ref(true)

  // ── Sync from server on first load ──────────────────────────────────────────
  async function syncFromServer() {
    try {
      const remote = await activitiesApi.list()
      const mapped = remote.map(fromApi)
      activities.value = mapped
      storedActivities.value = mapped
    } catch {
      apiAvailable.value = false
      // Keep local data
    }
  }

  // ── Add Activity ─────────────────────────────────────────────────────────────
  async function addActivity(
    date: string,
    category: ActivityCategory,
    name: string,
    quantity: number,
    unit: string,
    co2Kg: number
  ) {
    const co2 = Math.round(co2Kg * 100) / 100

    if (apiAvailable.value) {
      try {
        const remote = await activitiesApi.add({ date, category, name, quantity, unit, co2_kg: co2 })
        const activity = fromApi(remote)
        activities.value.push(activity)
        storedActivities.value = [...activities.value]
        return
      } catch {
        apiAvailable.value = false
      }
    }

    // Offline fallback
    const activity: Activity = {
      id: crypto.randomUUID(),
      date,
      category,
      name,
      quantity,
      unit,
      co2Kg: co2,
      timestamp: Date.now(),
    }
    activities.value.push(activity)
    storedActivities.value = [...activities.value]
  }

  // ── Remove Activity ──────────────────────────────────────────────────────────
  async function removeActivity(id: string) {
    if (apiAvailable.value) {
      try { await activitiesApi.delete(id) } catch { apiAvailable.value = false }
    }
    activities.value = activities.value.filter(a => a.id !== id)
    storedActivities.value = [...activities.value]
  }

  // ── Queries (same API as before – no changes needed in pages) ────────────────
  function getByDate(date: string): Activity[] {
    return activities.value.filter(a => a.date === date)
  }

  function getTodayTotal(): number {
    const today = new Date().toISOString().split('T')[0]
    return getByDate(today).reduce((sum, a) => sum + a.co2Kg, 0)
  }

  function getWeeklyData(): { date: string; total: number }[] {
    const result: { date: string; total: number }[] = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const dayActivities = getByDate(dateStr)
      result.push({
        date: dateStr,
        total: Math.round(dayActivities.reduce((sum, a) => sum + a.co2Kg, 0) * 100) / 100,
      })
    }
    return result
  }

  function getWeeklyTotal(): number {
    return getWeeklyData().reduce((sum, d) => sum + d.total, 0)
  }

  function getMonthlyTotal(): number {
    const today = new Date()
    const year = today.getFullYear()
    const month = today.getMonth()
    return activities.value
      .filter(a => {
        const d = new Date(a.date)
        return d.getFullYear() === year && d.getMonth() === month
      })
      .reduce((sum, a) => sum + a.co2Kg, 0)
  }

  function getCategoryBreakdown(): { category: string; total: number; color: string }[] {
    const today = new Date()
    const year = today.getFullYear()
    const month = today.getMonth()

    return CATEGORIES.map(cat => {
      const total = activities.value
        .filter(a => {
          const d = new Date(a.date)
          return a.category === cat.key && d.getFullYear() === year && d.getMonth() === month
        })
        .reduce((sum, a) => sum + a.co2Kg, 0)
      return { category: cat.label, total: Math.round(total * 100) / 100, color: cat.color }
    }).filter(c => c.total > 0)
  }

  function getDailyAverage(): number {
    if (activities.value.length === 0) return 0
    const dates = [...new Set(activities.value.map(a => a.date))]
    const totalCO2 = activities.value.reduce((sum, a) => sum + a.co2Kg, 0)
    return Math.round((totalCO2 / dates.length) * 100) / 100
  }

  function getBestDay(): { date: string; total: number } | null {
    if (activities.value.length === 0) return null
    const dates = [...new Set(activities.value.map(a => a.date))]
    let best: { date: string; total: number } | null = null
    for (const date of dates) {
      const total = getByDate(date).reduce((sum, a) => sum + a.co2Kg, 0)
      if (!best || total < best.total) {
        best = { date, total: Math.round(total * 100) / 100 }
      }
    }
    return best
  }

  const totalTrackedDays = computed(() => {
    return new Set(activities.value.map(a => a.date)).size
  })

  const totalCO2 = computed(() => {
    return Math.round(activities.value.reduce((sum, a) => sum + a.co2Kg, 0) * 100) / 100
  })

  return {
    activities,
    syncing,
    apiAvailable,
    syncFromServer,
    addActivity,
    removeActivity,
    getByDate,
    getTodayTotal,
    getWeeklyData,
    getWeeklyTotal,
    getMonthlyTotal,
    getCategoryBreakdown,
    getDailyAverage,
    getBestDay,
    totalTrackedDays,
    totalCO2,
  }
})
