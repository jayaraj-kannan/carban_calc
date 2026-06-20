<template>
  <v-dialog
    v-model="chatStore.isOpen"
    fullscreen
    transition="dialog-bottom-transition"
    scrim="black"
  >
    <v-card class="chat-window d-flex flex-column" rounded="0">
      <!-- Header -->
      <v-toolbar color="transparent" density="compact" class="chat-header flex-grow-0">
        <v-avatar size="36" class="ml-2 mr-3" color="primary">
          <v-icon size="22" color="white">mdi-robot-happy-outline</v-icon>
        </v-avatar>
        <v-toolbar-title>
          <div class="text-body-1 font-semibold">CarbonAI</div>
          <div class="text-caption opacity-60">Your eco-assistant</div>
        </v-toolbar-title>
        <v-spacer />
        <v-btn icon variant="text" size="small" @click="chatStore.closeChat()">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>

      <v-divider class="opacity-20" />

      <!-- Messages -->
      <div ref="messagesContainer" class="messages-container flex-grow-1 overflow-y-auto pa-4">
        <div
          v-for="message in chatStore.messages"
          :key="message.id"
          :class="['message-row', message.role === 'user' ? 'justify-end' : 'justify-start']"
          class="d-flex mb-3"
        >
          <v-avatar
            v-if="message.role === 'ai'"
            size="28"
            color="primary"
            class="mr-2 mt-1 flex-shrink-0"
          >
            <v-icon size="16" color="white">mdi-robot-happy-outline</v-icon>
          </v-avatar>
          <div
            :class="[
              'message-bubble pa-3 rounded-xl',
              message.role === 'user' ? 'user-bubble' : 'ai-bubble'
            ]"
          >
            <div class="text-body-2 whitespace-pre-line" v-html="formatMessage(message.text)" />
          </div>
        </div>

        <!-- Typing indicator -->
        <div v-if="chatStore.isTyping" class="d-flex mb-3 justify-start">
          <v-avatar size="28" color="primary" class="mr-2 mt-1 flex-shrink-0">
            <v-icon size="16" color="white">mdi-robot-happy-outline</v-icon>
          </v-avatar>
          <div class="ai-bubble pa-3 rounded-xl">
            <div class="typing-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick suggestions -->
      <div v-if="chatStore.messages.length <= 1" class="px-4 pb-2">
        <div class="d-flex flex-wrap gap-2">
          <v-chip
            v-for="suggestion in quickSuggestions"
            :key="suggestion"
            size="small"
            variant="outlined"
            color="primary"
            class="cursor-pointer"
            @click="sendQuickMessage(suggestion)"
          >
            {{ suggestion }}
          </v-chip>
        </div>
      </div>

      <!-- Input -->
      <div class="chat-input pa-3 flex-grow-0">
        <v-text-field
          v-model="inputText"
          placeholder="Ask about CO2 emissions..."
          variant="outlined"
          density="compact"
          rounded="pill"
          hide-details
          bg-color="surface-light"
          @keyup.enter="sendMessage"
        >
          <template #append-inner>
            <v-btn
              icon
              size="32"
              color="primary"
              variant="flat"
              :disabled="!inputText.trim()"
              @click="sendMessage"
            >
              <v-icon size="18">mdi-send</v-icon>
            </v-btn>
          </template>
        </v-text-field>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useChatStore } from '@/stores/chat'

const chatStore = useChatStore()
const inputText = ref('')
const messagesContainer = ref<HTMLElement>()

const quickSuggestions = [
  '📊 Show my emissions',
  '💡 Give me tips',
  '🌍 Tell me a fact',
  '🚗 Transport impact',
  '🍽️ Food & CO2',
]

function formatMessage(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return
  inputText.value = ''
  await chatStore.sendMessage(text)
  scrollToBottom()
}

async function sendQuickMessage(text: string) {
  await chatStore.sendMessage(text)
  scrollToBottom()
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

watch(() => chatStore.messages.length, () => {
  scrollToBottom()
})
</script>

<style scoped>
@reference "../styles/tailwind.css";

.chat-window {
  @apply dark:bg-slate-900;
  background: #F0FDF4;
}

.chat-header {
  border-bottom: 1px solid rgba(16, 185, 129, 0.15);
}

.messages-container {
  max-height: calc(100vh - 160px);
}

.message-bubble {
  max-width: 85%;
  word-wrap: break-word;
  line-height: 1.5;
}

.user-bubble {
  background: linear-gradient(135deg, #10B981, #059669) !important;
  color: white;
  border-bottom-right-radius: 4px !important;
}

.ai-bubble {
  @apply dark:bg-slate-800;
  background: #E2E8F0;
  border-bottom-left-radius: 4px !important;
}

.typing-dots {
  display: flex;
  gap: 4px;
  padding: 4px 0;
}

.typing-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10B981;
  animation: typing-bounce 1.4s infinite ease-in-out both;
}

.typing-dots span:nth-child(1) { animation-delay: -0.32s; }
.typing-dots span:nth-child(2) { animation-delay: -0.16s; }
.typing-dots span:nth-child(3) { animation-delay: 0; }

@keyframes typing-bounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.4;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.chat-input {
  border-top: 1px solid rgba(16, 185, 129, 0.15);
}
</style>
