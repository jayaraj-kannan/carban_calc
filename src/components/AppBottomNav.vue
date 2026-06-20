<template>
  <v-bottom-navigation
    v-model="activeTab"
    class="bottom-nav"
    grow
    :bg-color="isDark ? '#0F172A' : '#FFFFFF'"
    :border="isDark ? 'none' : 'thin'"
  >
    <v-btn
      v-for="tab in tabs"
      :key="tab.route"
      :value="tab.route"
      @click="router.push(tab.route)"
    >
      <v-icon :color="activeTab === tab.route ? '#10B981' : undefined">{{ tab.icon }}</v-icon>
      <span :class="activeTab === tab.route ? 'text-eco-500 font-semibold' : 'opacity-60'">
        {{ tab.label }}
      </span>
    </v-btn>
  </v-bottom-navigation>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTheme } from 'vuetify'

const router = useRouter()
const route = useRoute()
const theme = useTheme()
const isDark = ref(theme.global.current.value.dark)

watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

const tabs = [
  { route: '/home', icon: 'mdi-home-variant', label: 'Home' },
  { route: '/tracker', icon: 'mdi-chart-timeline-variant', label: 'Tracker' },
  { route: '/awareness', icon: 'mdi-leaf', label: 'Awareness' },
  { route: '/profile', icon: 'mdi-account-circle', label: 'Profile' },
]

const activeTab = ref(route.path)

watch(() => route.path, (path) => {
  activeTab.value = path
})
</script>

<style scoped>
@reference "../styles/tailwind.css";

.bottom-nav {
  border-top: 1px solid rgba(16, 185, 129, 0.15) !important;
  position: fixed !important;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
}
</style>
