<template>
  <div class="home-page pb-20">
    <!-- App Bar -->
    <v-app-bar flat class="app-bar px-2" :color="isDark ? '#0F172A' : '#F0FDF4'">
      <v-avatar size="36" color="primary" class="ml-2" variant="tonal">
        <v-icon size="20" color="primary">mdi-leaf</v-icon>
      </v-avatar>
      <div class="ml-3">
        <div class="text-body-2 opacity-60">Welcome back,</div>
        <div class="text-body-1 font-semibold">{{ authStore.user?.name || 'Explorer' }} 🌱</div>
      </div>
      <v-spacer />
      <v-btn icon variant="text" size="small">
        <v-icon>mdi-bell-outline</v-icon>
      </v-btn>
      <v-btn icon variant="text" size="small" @click="router.push('/profile')">
        <v-avatar size="34" color="primary">
          <span class="text-body-2 font-bold text-white">{{ authStore.initials }}</span>
        </v-avatar>
      </v-btn>
    </v-app-bar>

    <v-container class="pt-6 px-4" max-width="700">
       <!-- Awareness Tips -->
      <div>
        <div class="text-body-1 font-semibold mb-3">💡 Eco Tips</div>
        <div class="tip-carousel-container" style="min-height: 110px; position: relative;">
          <transition name="fade" mode="out-in">
            <v-card
              :key="currentTipIndex"
              class="tip-card rounded-2xl pa-4"
              variant="flat"
            >
              <div class="text-h6 mb-2 text-center">{{ ecoTips[currentTipIndex].emoji }}</div>
              <div class="text-body-2 font-semibold mb-1 text-center">{{ ecoTips[currentTipIndex].title }}</div>
              <div class="text-caption opacity-60 text-center">{{ ecoTips[currentTipIndex].text }}</div>
            </v-card>
          </transition>
        </div>
      </div>
      <!-- Hero CO2 Card -->
      <v-card class="hero-card rounded-3xl pa-4 mb-4 text-center" variant="flat">
        <div class="text-caption opacity-70 mb-2 pt-2">This Month's Carbon Footprint</div>
        <div class="d-flex justify-center mb-3">
          <CarbonGauge :value="monthlyTotal" :max-value="200" :size="160" />
        </div>
        <div class="text-caption opacity-50">
          {{ monthlyTotal > 0 ? `${(monthlyTotal / 30).toFixed(1)} kg avg/day` : 'Start tracking to see your impact' }}
        </div>
      </v-card>

      <!-- Quick Stats -->
      <div class="grid grid-cols-3 gap-3 mb-4">
        <StatCard
          icon="mdi-calendar-today"
          label="Today"
          :value="todayTotal"
          suffix="kg"
          color="#10B981"
        />
        <StatCard
          icon="mdi-chart-line"
          label="Weekly Avg"
          :value="weeklyAvg"
          suffix="kg"
          color="#3B82F6"
        />
        <StatCard
          icon="mdi-trophy-outline"
          label="Best Day"
          :value="bestDayValue"
          suffix="kg"
          color="#F59E0B"
        />
      </div>


      <!-- Weekly Chart -->
      <v-card class="chart-card rounded-3xl pa-4 mb-4" variant="flat">
        <div class="d-flex align-center justify-space-between mb-3">
          <div>
            <div class="text-body-1 font-semibold">Weekly Overview</div>
            <div class="text-caption opacity-50">Last 7 days</div>
          </div>
          <v-chip size="small" variant="tonal" color="primary">
            {{ weeklyTotal.toFixed(1) }} kg
          </v-chip>
        </div>
        <div style="height: 180px">
          <Bar v-if="weeklyChartData" :data="weeklyChartData" :options="barChartOptions" />
        </div>
      </v-card>

      <!-- Category Breakdown -->
      <v-card class="chart-card rounded-3xl pa-4 mb-4" variant="flat">
        <div class="text-body-1 font-semibold mb-4 text-center">Category Breakdown</div>
        <div v-if="categoryBreakdown.length > 0" class="d-flex flex-column align-center justify-center gap-4">
          <div style="width: 150px; height: 150px; flex-shrink: 0" class="mb-2">
            <Doughnut :data="doughnutChartData" :options="doughnutChartOptions" />
          </div>
          <div class="w-100 px-2">
            <div
              v-for="cat in categoryBreakdown"
              :key="cat.category"
              class="d-flex align-center justify-space-between mb-2 pb-2"
              style="border-bottom: 1px dashed rgba(16, 185, 129, 0.1);"
            >
              <div class="d-flex align-center gap-2">
                <div
                  class="rounded-circle"
                  :style="{ width: '10px', height: '10px', background: cat.color }"
                />
                <span class="text-caption">{{ cat.category }}</span>
              </div>
              <span class="text-caption font-semibold">{{ cat.total.toFixed(1) }} kg</span>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-6 opacity-40">
          <v-icon size="48" class="mb-2">mdi-chart-donut</v-icon>
          <div class="text-body-2">No data yet. Start tracking!</div>
        </div>
      </v-card>

     

      <!-- Quick Add CTA -->
      <v-card
        class="cta-card rounded-3xl pa-4 mb-4 cursor-pointer"
        variant="flat"
        @click="router.push('/tracker')"
      >
        <div class="d-flex align-center gap-3">
          <v-avatar size="48" class="cta-avatar">
            <v-icon color="white" size="24">mdi-plus</v-icon>
          </v-avatar>
          <div>
            <div class="text-body-1 font-semibold">Track Today's Activity</div>
            <div class="text-caption opacity-50">Log your transport, food, and energy use</div>
          </div>
          <v-spacer />
          <v-icon opacity="0.4">mdi-chevron-right</v-icon>
        </div>
      </v-card>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useActivitiesStore } from '@/stores/activities'
import { useTheme } from 'vuetify'
import { Bar, Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'

import CarbonGauge from '@/components/CarbonGauge.vue'
import StatCard from '@/components/StatCard.vue'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const router = useRouter()
const authStore = useAuthStore()
const activitiesStore = useActivitiesStore()
const theme = useTheme()

const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

// Computed data
const monthlyTotal = computed(() => activitiesStore.getMonthlyTotal())
const todayTotal = computed(() => activitiesStore.getTodayTotal())
const weeklyTotal = computed(() => activitiesStore.getWeeklyTotal())
const weeklyAvg = computed(() => weeklyTotal.value / 7)
const bestDay = computed(() => activitiesStore.getBestDay())
const bestDayValue = computed(() => bestDay.value?.total ?? 0)
const categoryBreakdown = computed(() => activitiesStore.getCategoryBreakdown())

// Weekly chart
const weeklyData = computed(() => activitiesStore.getWeeklyData())
const weeklyChartData = computed(() => ({
  labels: weeklyData.value.map(d => {
    const date = new Date(d.date)
    return date.toLocaleDateString('en', { weekday: 'short' })
  }),
  datasets: [{
    data: weeklyData.value.map(d => d.total),
    backgroundColor: weeklyData.value.map(d =>
      d.total > 15 ? 'rgba(239, 68, 68, 0.7)' :
      d.total > 8 ? 'rgba(245, 158, 11, 0.7)' :
      'rgba(16, 185, 129, 0.7)'
    ),
    borderRadius: 8,
    borderSkipped: false,
    barThickness: 24,
  }],
}))

const barChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx: any) => `${ctx.parsed.y.toFixed(1)} kg CO₂`,
      },
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: isDark.value ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)', font: { size: 11 } },
    },
    y: {
      grid: { color: isDark.value ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' },
      ticks: { color: isDark.value ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)', font: { size: 11 } },
    },
  },
}))

// Doughnut chart
const doughnutChartData = computed(() => ({
  labels: categoryBreakdown.value.map(c => c.category),
  datasets: [{
    data: categoryBreakdown.value.map(c => c.total),
    backgroundColor: categoryBreakdown.value.map(c => c.color),
    borderWidth: 0,
    cutout: '65%',
  }],
}))

const doughnutChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: { display: false },
  },
}

// Eco tips
const ecoTips = [
  { emoji: '🚲', title: 'Cycle Short Trips', text: 'Trips under 5 km by bike save 0.96 kg CO₂ each way.' },
  { emoji: '🥗', title: 'Meatless Monday', text: 'One veggie day per week saves ~300 kg CO₂ per year.' },
  { emoji: '💡', title: 'LED Lighting', text: 'LED bulbs use 75% less energy than incandescent ones.' },
  { emoji: '🌳', title: 'Plant a Tree', text: 'One tree absorbs about 22 kg of CO₂ per year.' },
  { emoji: '♻️', title: 'Recycle More', text: 'Recycling reduces waste emissions by up to 96%.' },
]

const currentTipIndex = ref(0)
let tipInterval: any = null

onMounted(() => {
  tipInterval = setInterval(() => {
    currentTipIndex.value = (currentTipIndex.value + 1) % ecoTips.length
  }, 2000)
})

onUnmounted(() => {
  if (tipInterval) clearInterval(tipInterval)
})
</script>

<style scoped>
@reference "../styles/tailwind.css";

.app-bar {
  border-bottom: 1px solid rgba(16, 185, 129, 0.1) !important;
}

.hero-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(20, 184, 166, 0.1)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
}

.v-theme--carbonDark .hero-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.chart-card {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  padding: 8px !important;
}

.v-theme--carbonDark .chart-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.tip-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(59, 130, 246, 0.08)) !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  padding: 4px !important;
}

.v-theme--carbonDark .tip-card {
  background: rgba(30, 41, 59, 0.4) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.cta-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(20, 184, 166, 0.1)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
  transition: transform 0.2s ease;
}

.v-theme--carbonDark .cta-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.cta-card:hover {
  transform: translateY(-2px);
}

.cta-avatar {
  background: linear-gradient(135deg, #10B981, #059669) !important;
}

/* Tip Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
