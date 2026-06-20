<template>
  <v-app>
    <v-main>
      <router-view v-slot="{ Component }">
        <transition name="page" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>

      <!-- Bottom Navigation (only when authenticated) -->
      <AppBottomNav v-if="authStore.isAuthenticated && !isChatOpen" />

      <!-- AI Chat FAB (only when authenticated, not on auth page) -->
      <AiChatFab v-if="authStore.isAuthenticated && !isChatOpen" />

      <!-- AI Chat Window -->
      <AiChatWindow />
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useChatStore } from '@/stores/chat'
import AppBottomNav from '@/components/AppBottomNav.vue'
import AiChatFab from '@/components/AiChatFab.vue'
import AiChatWindow from '@/components/AiChatWindow.vue'

const authStore = useAuthStore()
const chatStore = useChatStore()

const isChatOpen = computed(() => chatStore.isOpen)
</script>
