<template>
  <div class="carbon-gauge" :style="{ width: `${size}px`, height: `${size}px` }">
    <svg :viewBox="`0 0 ${size} ${size}`" class="gauge-svg">
      <!-- Background circle -->
      <circle
        :cx="center"
        :cy="center"
        :r="radius"
        fill="none"
        :stroke="isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'"
        :stroke-width="strokeWidth"
      />
      <!-- Progress arc -->
      <circle
        :cx="center"
        :cy="center"
        :r="radius"
        fill="none"
        :stroke="gaugeColor"
        :stroke-width="strokeWidth"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        stroke-linecap="round"
        class="progress-ring"
        :style="{ transform: 'rotate(-90deg)', transformOrigin: 'center' }"
      />
      <!-- Glow filter -->
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
    <div class="gauge-center">
      <div class="gauge-value font-heading font-bold" :style="{ fontSize: `${size * 0.18}px` }">
        {{ displayValue }}
      </div>
      <div class="gauge-label opacity-60" :style="{ fontSize: `${size * 0.09}px` }">
        kg CO₂
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useTheme } from 'vuetify'

const props = withDefaults(defineProps<{
  value: number
  maxValue?: number
  size?: number
  strokeWidth?: number
}>(), {
  maxValue: 50,
  size: 180,
  strokeWidth: 12,
})

const theme = useTheme()
const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

const center = computed(() => props.size / 2)
const radius = computed(() => (props.size - props.strokeWidth) / 2 - 4)
const circumference = computed(() => 2 * Math.PI * radius.value)
const percentage = computed(() => Math.min(props.value / props.maxValue, 1))
const dashOffset = computed(() => circumference.value * (1 - percentage.value))

const displayValue = computed(() => {
  if (props.value >= 1000) return `${(props.value / 1000).toFixed(1)}k`
  return props.value.toFixed(1)
})

const gaugeColor = computed(() => {
  const p = percentage.value
  if (p < 0.33) return '#22C55E'
  if (p < 0.66) return '#F59E0B'
  return '#EF4444'
})
</script>

<style scoped>
.carbon-gauge {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gauge-svg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.progress-ring {
  transition: stroke-dashoffset 1s ease-in-out, stroke 0.5s ease;
  filter: url(#glow);
}

.gauge-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1;
}
</style>
