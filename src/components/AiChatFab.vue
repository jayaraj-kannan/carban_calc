<template>
  <v-btn
    id="ai-chat-fab"
    class="ai-fab"
    color="primary"
    icon
    size="56"
    elevation="8"
    @click="chatStore.openChat()"
  >
    <v-icon size="28">mdi-robot-happy-outline</v-icon>
  </v-btn>
</template>

<script setup lang="ts">
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()
</script>

<style scoped>
@reference "../styles/tailwind.css";

.ai-fab {
  position: fixed !important;
  bottom: 80px;
  right: 16px;
  z-index: 200;
  animation: var(--animate-pulse-glow);
  border-radius: 50% !important;
  background: linear-gradient(135deg, #10B981, #14B8A6) !important;
}
</style>
