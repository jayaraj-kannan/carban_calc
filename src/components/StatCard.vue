<template>
  <v-card
    class="stat-card rounded-2xl pt-2 pb-2 text-center d-flex flex-column align-center justify-center"
    :class="isDark ? 'glass' : 'glass-light'"
    variant="flat"
  >
    <v-avatar :color="color" size="36" variant="tonal" class="mb-1">
      <v-icon :color="color" size="18">{{ icon }}</v-icon>
    </v-avatar>
    <div class="w-100 overflow-hidden">
      <div class="text-caption opacity-60 text-truncate" style="font-size: 11px !important;">{{ label }}</div>
      <div class="text-body-2 font-bold text-truncate" style="font-size: 13px !important; line-height: 1.2;">{{ formattedValue }}</div>
      <div v-if="subtitle" class="text-caption opacity-40 text-truncate" style="font-size: 9px !important;">{{ subtitle }}</div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useTheme } from 'vuetify'

const props = withDefaults(defineProps<{
  icon: string
  label: string
  value: number | string
  subtitle?: string
  color?: string
  suffix?: string
}>(), {
  color: '#10B981',
  suffix: '',
})

const theme = useTheme()
const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

const formattedValue = computed(() => {
  if (typeof props.value === 'string') return props.value
  if (props.value >= 1000) return `${(props.value / 1000).toFixed(1)}k ${props.suffix}`
  return `${props.value.toFixed(1)} ${props.suffix}`
})
</script>

<style scoped>
@reference "../styles/tailwind.css";

.stat-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}
</style>
