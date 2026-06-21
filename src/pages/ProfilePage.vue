<template>
  <div class="profile-page pb-20">
    <!-- App Bar -->
    <v-app-bar flat class="app-bar px-2" :color="isDark ? '#0F172A' : '#F0FDF4'">
      <v-btn icon variant="text" @click="router.push('/home')">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <v-toolbar-title class="text-body-1 font-semibold">Profile</v-toolbar-title>
    </v-app-bar>

    <v-container class="pt-16 px-4" max-width="600">
      <!-- Profile Header -->
      <v-card class="profile-header rounded-3xl pa-6 mb-4 text-center" variant="flat">
        <v-avatar size="80" color="primary" class="mb-3 profile-avatar">
          <span class="text-h5 font-bold text-white">{{ authStore.initials }}</span>
        </v-avatar>
        <h2 class="text-h6 font-bold mb-1">{{ authStore.user?.name }}</h2>
        <p class="text-body-2 opacity-50 mb-1">{{ authStore.user?.email }}</p>
        <v-chip size="small" variant="tonal" color="primary" class="mt-1">
          <v-icon start size="14">mdi-calendar</v-icon>
          Member since {{ memberSince }}
        </v-chip>
      </v-card>

      <!-- Stats -->
      <div class="text-body-1 font-semibold mb-3">📊 Your Impact</div>
      <div class="grid grid-cols-3 gap-3 mb-4">
        <StatCard
          icon="mdi-calendar-check"
          label="Days Tracked"
          :value="String(activitiesStore.totalTrackedDays)"
          color="#10B981"
        />
        <StatCard
          icon="mdi-molecule-co2"
          label="Total CO₂"
          :value="activitiesStore.totalCO2"
          suffix="kg"
          color="#3B82F6"
        />
        <StatCard
          icon="mdi-trending-down"
          label="Daily Avg"
          :value="activitiesStore.getDailyAverage()"
          suffix="kg"
          color="#F59E0B"
        />
      </div>

      <!-- Achievements -->
      <div class="text-body-1 font-semibold mb-3">🏆 Achievements</div>
      <div class="grid grid-cols-3 gap-3 mb-4">
        <v-card
          v-for="badge in badges"
          :key="badge.title"
          class="badge-card rounded-2xl pa-3 text-center"
          :class="{ 'badge-unlocked': badge.unlocked }"
          variant="flat"
        >
          <div class="text-h5 mb-1" :class="{ 'opacity-30': !badge.unlocked }">
            {{ badge.emoji }}
          </div>
          <div class="text-caption font-semibold" :class="{ 'opacity-30': !badge.unlocked }">
            {{ badge.title }}
          </div>
          <div class="text-caption opacity-40" style="font-size: 10px">{{ badge.desc }}</div>
        </v-card>
      </div>

      <!-- Settings -->
      <div class="text-body-1 font-semibold mb-3">⚙️ Settings</div>
      <v-card class="settings-card rounded-3xl mb-4" variant="flat">
        <!-- Theme Toggle -->
        <v-list-item class="rounded-t-3xl" @click="toggleTheme">
          <template #prepend>
            <v-avatar size="36" color="primary" variant="tonal">
              <v-icon size="20" color="primary">
                {{ isDark ? 'mdi-weather-night' : 'mdi-white-balance-sunny' }}
              </v-icon>
            </v-avatar>
          </template>
          <v-list-item-title class="text-body-2">Theme</v-list-item-title>
          <v-list-item-subtitle class="text-caption">
            {{ isDark ? 'Dark Mode' : 'Light Mode' }}
          </v-list-item-subtitle>
          <template #append>
            <v-switch
              :model-value="isDark"
              hide-details
              density="compact"
              color="primary"
              @update:model-value="toggleTheme"
            />
          </template>
        </v-list-item>

        <v-divider class="opacity-10" />

        <!-- Edit Name -->
        <v-list-item @click="showEditName = true">
          <template #prepend>
            <v-avatar size="36" color="info" variant="tonal">
              <v-icon size="20" color="info">mdi-pencil-outline</v-icon>
            </v-avatar>
          </template>
          <v-list-item-title class="text-body-2">Edit Name</v-list-item-title>
          <v-list-item-subtitle class="text-caption">
            {{ authStore.user?.name }}
          </v-list-item-subtitle>
          <template #append>
            <v-icon size="18" opacity="0.4">mdi-chevron-right</v-icon>
          </template>
        </v-list-item>

        <v-divider class="opacity-10" />

        <!-- Clear Data -->
        <v-list-item @click="showClearConfirm = true">
          <template #prepend>
            <v-avatar size="36" color="warning" variant="tonal">
              <v-icon size="20" color="warning">mdi-delete-outline</v-icon>
            </v-avatar>
          </template>
          <v-list-item-title class="text-body-2">Clear All Data</v-list-item-title>
          <v-list-item-subtitle class="text-caption">
            Remove all tracked activities
          </v-list-item-subtitle>
          <template #append>
            <v-icon size="18" opacity="0.4">mdi-chevron-right</v-icon>
          </template>
        </v-list-item>

        <v-divider class="opacity-10" />

        <!-- Sign Out -->
        <v-list-item class="rounded-b-3xl" @click="handleSignOut">
          <template #prepend>
            <v-avatar size="36" color="error" variant="tonal">
              <v-icon size="20" color="error">mdi-logout</v-icon>
            </v-avatar>
          </template>
          <v-list-item-title class="text-body-2 text-error">Sign Out</v-list-item-title>
          <v-list-item-subtitle class="text-caption">
            You'll need to sign in again
          </v-list-item-subtitle>
        </v-list-item>
      </v-card>

      <!-- App Info -->
      <div class="text-center mb-4">
        <div class="text-caption opacity-30">carbon Calc v1.0</div>
        <div class="text-caption opacity-20">Made with 💚 for the planet</div>
      </div>
    </v-container>

    <!-- Edit Name Dialog -->
    <v-dialog v-model="showEditName" max-width="360">
      <v-card class="rounded-3xl pa-5" variant="flat">
        <div class="text-h6 font-semibold mb-4">Edit Name</div>
        <v-text-field
          v-model="editedName"
          label="Your Name"
          variant="outlined"
          rounded="xl"
          density="compact"
          hide-details
          class="mb-4"
        />
        <div class="d-flex gap-2">
          <v-btn variant="text" rounded="xl" @click="showEditName = false">Cancel</v-btn>
          <v-spacer />
          <v-btn
            color="primary"
            variant="flat"
            rounded="xl"
            @click="saveName"
          >
            Save
          </v-btn>
        </div>
      </v-card>
    </v-dialog>

    <!-- Clear Data Confirm -->
    <v-dialog v-model="showClearConfirm" max-width="360">
      <v-card class="rounded-3xl pa-5" variant="flat">
        <div class="text-h6 font-semibold mb-2">Clear All Data?</div>
        <p class="text-body-2 opacity-60 mb-4">
          This will permanently remove all your tracked activities. This action cannot be undone.
        </p>
        <div class="d-flex gap-2">
          <v-btn variant="text" rounded="xl" @click="showClearConfirm = false">Cancel</v-btn>
          <v-spacer />
          <v-btn
            color="error"
            variant="flat"
            rounded="xl"
            @click="clearData"
          >
            Clear Data
          </v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useActivitiesStore } from '@/stores/activities'
import { useChatStore } from '@/stores/chat'
import { useTheme } from 'vuetify'
import StatCard from '@/components/StatCard.vue'

const router = useRouter()
const authStore = useAuthStore()
const activitiesStore = useActivitiesStore()
const chatStore = useChatStore()
const theme = useTheme()

const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

const showEditName = ref(false)
const showClearConfirm = ref(false)
const editedName = ref(authStore.user?.name || '')

const memberSince = computed(() => {
  if (!authStore.user?.joinDate) return 'Unknown'
  return new Date(authStore.user.joinDate).toLocaleDateString('en', {
    month: 'short',
    year: 'numeric',
  })
})

const badges = computed(() => {
  const days = activitiesStore.totalTrackedDays
  const total = activitiesStore.totalCO2
  return [
    {
      emoji: '🌱',
      title: 'First Track',
      desc: 'Log your first activity',
      unlocked: total > 0,
    },
    {
      emoji: '📅',
      title: 'Week Streak',
      desc: 'Track for 7 days',
      unlocked: days >= 7,
    },
    {
      emoji: '🌿',
      title: 'Eco Warrior',
      desc: 'Track for 30 days',
      unlocked: days >= 30,
    },
    {
      emoji: '⚡',
      title: 'Power Saver',
      desc: 'Log 10 energy activities',
      unlocked: activitiesStore.activities.filter(a => a.category === 'energy').length >= 10,
    },
    {
      emoji: '🚲',
      title: 'Green Rider',
      desc: 'Log cycling or walking',
      unlocked: activitiesStore.activities.some(a => a.name === 'Bicycle' || a.name === 'Walking'),
    },
    {
      emoji: '🏆',
      title: 'Champion',
      desc: 'Track 100+ activities',
      unlocked: activitiesStore.activities.length >= 100,
    },
  ]
})

function toggleTheme() {
  theme.change(isDark.value ? 'carbonLight' : 'carbonDark')
}

function saveName() {
  if (editedName.value.trim()) {
    authStore.updateProfile(editedName.value.trim())
    showEditName.value = false
  }
}

function clearData() {
  activitiesStore.activities.splice(0)
  localStorage.removeItem('carbontrack-activities')
  chatStore.clearChat()
  showClearConfirm.value = false
}

function handleSignOut() {
  authStore.signOut()
  router.push('/')
}
</script>

<style scoped>
@reference "../styles/tailwind.css";

.app-bar {
  border-bottom: 1px solid rgba(16, 185, 129, 0.1) !important;
}

.profile-header {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(20, 184, 166, 0.1)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
}

.v-theme--carbonDark .profile-header {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.profile-avatar {
  background: linear-gradient(135deg, #10B981, #059669) !important;
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.3);
}

.badge-card {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  transition: transform 0.2s ease;
}

.v-theme--carbonDark .badge-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.badge-unlocked {
  border-color: rgba(16, 185, 129, 0.3) !important;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(20, 184, 166, 0.05)) !important;
}

.badge-unlocked:hover {
  transform: scale(1.05);
}

.settings-card {
  background: rgba(255, 255, 255, 0.8) !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  overflow: hidden;
}

.v-theme--carbonDark .settings-card {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}
</style>
