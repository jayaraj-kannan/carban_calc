<template>
  <div class="tracker-page pb-20">
    <!-- App Bar -->
    <v-app-bar flat class="app-bar px-2" :color="isDark ? '#0F172A' : '#F0FDF4'">
      <v-btn icon variant="text" @click="router.push('/home')">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <v-toolbar-title class="text-body-1 font-semibold">Activity Tracker</v-toolbar-title>
      <v-spacer />
      <v-chip size="small" variant="tonal" color="primary">
        {{ dailyTotal.toFixed(1) }} kg CO₂
      </v-chip>
    </v-app-bar>

    <v-container class="pt-16 px-4" max-width="600">
      <!-- Date Selector -->
      <div class="date-selector mb-4">
        <div class="d-flex gap-2 overflow-x-auto pb-2" style="scroll-snap-type: x mandatory">
          <v-card
            v-for="d in dateRange"
            :key="d.dateStr"
            :class="[
              'date-chip rounded-2xl pa-3 text-center cursor-pointer flex-shrink-0',
              d.dateStr === selectedDate ? 'date-active' : ''
            ]"
            :variant="d.dateStr === selectedDate ? 'flat' : 'outlined'"
            style="min-width: 60px; scroll-snap-align: center"
            @click="selectedDate = d.dateStr"
          >
            <div class="text-caption opacity-60">{{ d.dayName }}</div>
            <div class="text-h6 font-bold">{{ d.dayNum }}</div>
            <div v-if="d.total > 0" class="text-caption" :style="{ color: '#10B981' }">
              {{ d.total.toFixed(0) }}kg
            </div>
          </v-card>
        </div>
      </div>

      <!-- Daily Summary -->
      <v-card class="summary-card rounded-3xl pa-5 mb-4" variant="flat">
        <div class="d-flex align-center justify-space-between">
          <div>
            <div class="text-caption opacity-50">{{ formattedDate }}</div>
            <div class="text-h5 font-bold">{{ dailyTotal.toFixed(2) }} <span class="text-body-2 opacity-60">kg CO₂</span></div>
          </div>
          <CarbonGauge :value="dailyTotal" :max-value="30" :size="80" :stroke-width="8" />
        </div>
        <div v-if="dailyTotal > 0" class="mt-2">
          <v-progress-linear
            :model-value="(dailyTotal / 30) * 100"
            :color="dailyTotal > 20 ? 'error' : dailyTotal > 10 ? 'warning' : 'success'"
            rounded
            height="6"
            class="opacity-70"
          />
          <div class="text-caption opacity-40 mt-1">
            {{ dailyTotal > 20 ? 'Above average — try to reduce!' : dailyTotal > 10 ? 'Average day' : 'Great! Low emissions 🌿' }}
          </div>
        </div>
      </v-card>

      <!-- Activities List -->
      <div class="mb-4">
        <div class="d-flex align-center justify-space-between mb-3">
          <div class="text-body-1 font-semibold">Activities</div>
          <v-chip size="small" variant="text" color="primary">
            {{ dayActivities.length }} entries
          </v-chip>
        </div>

        <div v-if="dayActivities.length === 0" class="text-center py-10">
          <v-icon size="64" class="mb-3 opacity-20">mdi-clipboard-text-outline</v-icon>
          <div class="text-body-2 opacity-40">No activities logged for this day</div>
          <div class="text-caption opacity-30">Tap + to add your first activity</div>
        </div>

        <v-card
          v-for="activity in dayActivities"
          :key="activity.id"
          class="activity-item rounded-2xl pa-4 mb-2"
          variant="flat"
        >
          <div class="d-flex align-center gap-3">
            <v-avatar
              size="40"
              :color="getCategoryColor(activity.category)"
              variant="tonal"
              class="flex-shrink-0"
            >
              <v-icon size="20" :color="getCategoryColor(activity.category)">
                {{ getCategoryIcon(activity.category) }}
              </v-icon>
            </v-avatar>
            <div class="flex-grow-1 overflow-hidden">
              <div class="text-body-2 font-semibold text-truncate">{{ activity.name }}</div>
              <div class="text-caption opacity-50">
                {{ activity.quantity }} {{ activity.unit }}
              </div>
            </div>
            <div class="text-right flex-shrink-0">
              <div class="text-body-2 font-bold" :style="{ color: getCategoryColor(activity.category) }">
                {{ activity.co2Kg.toFixed(2) }}
              </div>
              <div class="text-caption opacity-40">kg CO₂</div>
            </div>
            <v-btn
              icon
              variant="text"
              size="x-small"
              color="error"
              @click="removeActivity(activity.id)"
            >
              <v-icon size="18">mdi-close</v-icon>
            </v-btn>
          </div>
        </v-card>
      </div>
    </v-container>

    <!-- Add Activity FAB -->
    <v-btn
      class="add-fab"
      icon
      size="56"
      elevation="8"
      @click="showAddDialog = true"
    >
      <v-icon size="28" color="white">mdi-plus</v-icon>
    </v-btn>

    <!-- Add Activity Dialog -->
    <v-dialog v-model="showAddDialog" max-width="420" transition="dialog-bottom-transition">
      <v-card class="add-dialog rounded-t-3xl rounded-b-0 pa-5" variant="flat">
        <div class="d-flex align-center justify-space-between mb-4">
          <div class="text-h6 font-semibold">Add Activity</div>
          <v-btn icon variant="text" size="small" @click="showAddDialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </div>

        <!-- Category Selection -->
        <div class="text-body-2 font-semibold mb-2">Category</div>
        <div class="d-flex gap-2 flex-wrap mb-4">
          <v-chip
            v-for="cat in categories"
            :key="cat.key"
            :variant="selectedCategory === cat.key ? 'flat' : 'outlined'"
            :color="selectedCategory === cat.key ? cat.color : undefined"
            size="small"
            class="cursor-pointer"
            @click="selectCategory(cat.key)"
          >
            <v-icon start size="16">{{ cat.icon }}</v-icon>
            {{ cat.label }}
          </v-chip>
        </div>

        <!-- Activity Selection -->
        <v-select
          v-model="selectedActivityName"
          :items="availableActivities"
          item-title="name"
          item-value="name"
          label="Activity"
          variant="outlined"
          density="compact"
          rounded="xl"
          class="mb-3"
          hide-details
        />

        <!-- Quantity -->
        <v-text-field
          v-model.number="quantity"
          :label="`Quantity (${currentUnit})`"
          type="number"
          variant="outlined"
          density="compact"
          rounded="xl"
          class="mb-3"
          hide-details
          min="0"
          step="0.1"
        />

        <!-- CO2 Preview -->
        <v-card
          v-if="calculatedCO2 > 0"
          class="co2-preview rounded-2xl pa-3 mb-4 text-center"
          variant="flat"
        >
          <div class="text-caption opacity-60">Estimated CO₂</div>
          <div class="text-h5 font-bold gradient-text">{{ calculatedCO2.toFixed(2) }} kg</div>
        </v-card>

        <!-- Submit -->
        <v-btn
          block
          size="large"
          rounded="xl"
          class="submit-btn text-white font-semibold"
          :disabled="!canSubmit"
          @click="addActivity"
        >
          <v-icon start>mdi-plus-circle</v-icon>
          Add Activity
        </v-btn>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useActivitiesStore, CATEGORIES, type ActivityCategory } from '@/stores/activities'
import { useTheme } from 'vuetify'
import CarbonGauge from '@/components/CarbonGauge.vue'

const router = useRouter()
const activitiesStore = useActivitiesStore()
const theme = useTheme()

const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

// Date selection
const today = new Date()
const selectedDate = ref(today.toISOString().split('T')[0])

const dateRange = computed(() => {
  const range = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    const dayActivities = activitiesStore.getByDate(dateStr)
    const total = dayActivities.reduce((sum, a) => sum + a.co2Kg, 0)
    range.push({
      dateStr,
      dayName: d.toLocaleDateString('en', { weekday: 'short' }),
      dayNum: d.getDate(),
      total,
    })
  }
  return range
})

const formattedDate = computed(() => {
  const d = new Date(selectedDate.value)
  return d.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })
})

const dayActivities = computed(() => activitiesStore.getByDate(selectedDate.value).sort((a, b) => b.timestamp - a.timestamp))
const dailyTotal = computed(() => dayActivities.value.reduce((sum, a) => sum + a.co2Kg, 0))

// Add activity dialog
const showAddDialog = ref(false)
const categories = CATEGORIES
const selectedCategory = ref<ActivityCategory>('transport')
const selectedActivityName = ref('')
const quantity = ref<number>(0)

const availableActivities = computed(() => {
  const cat = CATEGORIES.find(c => c.key === selectedCategory.value)
  return cat?.activities || []
})

const currentUnit = computed(() => {
  const activity = availableActivities.value.find(a => a.name === selectedActivityName.value)
  return activity?.unit || 'units'
})

const currentFactor = computed(() => {
  const activity = availableActivities.value.find(a => a.name === selectedActivityName.value)
  return activity?.factor || 0
})

const calculatedCO2 = computed(() => quantity.value * currentFactor.value)

const canSubmit = computed(() => selectedActivityName.value && quantity.value > 0)

function selectCategory(cat: ActivityCategory) {
  selectedCategory.value = cat
  selectedActivityName.value = ''
  quantity.value = 0
}

function addActivity() {
  if (!canSubmit.value) return
  activitiesStore.addActivity(
    selectedDate.value,
    selectedCategory.value,
    selectedActivityName.value,
    quantity.value,
    currentUnit.value,
    calculatedCO2.value
  )
  showAddDialog.value = false
  selectedActivityName.value = ''
  quantity.value = 0
}

function removeActivity(id: string) {
  activitiesStore.removeActivity(id)
}

function getCategoryIcon(cat: string): string {
  return CATEGORIES.find(c => c.key === cat)?.icon || 'mdi-help'
}

function getCategoryColor(cat: string): string {
  return CATEGORIES.find(c => c.key === cat)?.color || '#10B981'
}

// Set default activity when category changes
watch(selectedCategory, () => {
  if (availableActivities.value.length > 0) {
    selectedActivityName.value = availableActivities.value[0].name
  }
})
</script>

<style scoped>
@reference "../styles/tailwind.css";

.app-bar {
  border-bottom: 1px solid rgba(16, 185, 129, 0.1) !important;
}

.date-chip {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  transition: all 0.2s ease;
}

.v-theme--carbonDark .date-chip {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.date-active {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(20, 184, 166, 0.15)) !important;
  border: 2px solid #10B981 !important;
}

.summary-card {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(20, 184, 166, 0.08)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
}

.v-theme--carbonDark .summary-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.activity-item {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 1px solid rgba(16, 185, 129, 0.1) !important;
  transition: transform 0.15s ease;
}

.v-theme--carbonDark .activity-item {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.activity-item:hover {
  transform: translateX(4px);
}

.add-fab {
  position: fixed !important;
  bottom: 150px;
  right: 16px;
  z-index: 150;
  background: linear-gradient(135deg, #10B981, #059669) !important;
  border-radius: 50% !important;
}

.add-dialog {
  background: #FFFFFF !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
}

.v-theme--carbonDark .add-dialog {
  background: #0F172A !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.co2-preview {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(20, 184, 166, 0.08)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
}

.v-theme--carbonDark .co2-preview {
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.submit-btn {
  background: linear-gradient(135deg, #10B981, #059669) !important;
}
</style>
