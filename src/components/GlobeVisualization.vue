<template>
  <v-card class="globe-card rounded-3xl pa-4 mb-4" variant="flat">
    <div class="d-flex pt-2 pr-2 pl-2  align-center justify-space-between mb-2">
      <div>
        <div class="text-body-1 font-semibold">3D Global Emissions Map</div>
        <div class="text-caption opacity-50">Rotate and explore global CO₂ emissions</div>
      </div>
      <v-chip size="small" variant="tonal" color="primary">
        {{ selectedYear }}
      </v-chip>
    </div>

    <!-- Wrapper Container with Relative Positioning -->
    <div style="position: relative;">
      <!-- 3D Canvas Container -->
      <div ref="canvasContainer" class="globe-canvas-container rounded-2xl overflow-hidden mb-3"
        style="height: 320px; background: #0b0f19; cursor: grab;"></div>

      <!-- Floating Legend Overlay -->
      <div class="legend-overlay pa-2 rounded-lg elevation-4 d-flex flex-column gap-1">
        <div class="text-caption font-bold mb-1" style="font-size: 0.65rem; line-height: 1;">CO₂ (Mt)</div>
        <div class="d-flex align-center">
          <span class="legend-dot" style="background-color: rgb(16, 185, 129);"></span>
          <span class="legend-text ml-1">Low (&le;100)</span>
        </div>
        <div class="d-flex align-center">
          <span class="legend-dot" style="background-color: rgb(245, 158, 11);"></span>
          <span class="legend-text ml-1">Med (100-500)</span>
        </div>
        <div class="d-flex align-center">
          <span class="legend-dot" style="background-color: rgb(239, 68, 68);"></span>
          <span class="legend-text ml-1">High (500-2k)</span>
        </div>
        <div class="d-flex align-center">
          <span class="legend-dot" style="background-color: rgb(153, 27, 27);"></span>
          <span class="legend-text ml-1">Extr (&gt;2k)</span>
        </div>
      </div>

      <div v-if="hoveredCountry" class="country-tooltip pa-2 rounded-lg elevation-4">
        <div class="text-caption font-bold">{{ hoveredCountry.name }}</div>
        <div class="text-caption opacity-70">CO₂: {{ hoveredCountry.co2.toFixed(1) }} M tonnes</div>
        <div class="text-caption opacity-50">Per Capita: {{ hoveredCountry.perCap.toFixed(2) }} t</div>
      </div>

      <!-- Loading overlay -->
      <div v-if="loading" class="d-flex align-center justify-center w-100 h-100"
        style="position: absolute; inset: 0; background: rgba(11, 15, 25, 0.8); z-index: 5; border-radius: 16px;">
        <v-progress-circular indeterminate color="primary" />
      </div>
    </div>

    <!-- Controls -->
    <div class="px-2">
      <div class="d-flex align-center justify-space-between text-caption opacity-60 mb-1">
        <span>Year</span>
        <span class="font-bold">{{ selectedYear }}</span>
      </div>
      <v-slider v-model="selectedYear" :min="2000" :max="2022" :step="5" ticks="always" tick-size="4"
        show-ticks="always" density="compact" color="primary" hide-details
        @update:model-value="updateGlobeColorAndAltitude" />

      <!-- Country list selector -->
      <div class="text-caption font-semibold mt-3 mb-2">Top Emitters (Click to rotate globe)</div>
      <div class="d-flex gap-2 overflow-x-auto pb-1" style="scroll-snap-type: x mandatory">
        <v-chip v-for="country in topEmitters" :key="country.iso" size="small" variant="outlined" color="primary"
          class="cursor-pointer flex-shrink-0" @click="focusOnCountry(country.iso)">
          {{ country.name }} ({{ country.co2.toFixed(0) }}Mt)
        </v-chip>
      </div>
    </div>
  </v-card>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import Globe from 'globe.gl'
import * as THREE from 'three'

interface EmissionRecord {
  country: string
  year: number
  iso: string
  co2: number
  co2_per_capita: number
  population: number
}

// Country Centroids Latitude & Longitude Map for major countries
const COUNTRY_COORDS: Record<string, { name: string; lat: number; lon: number }> = {
  USA: { name: 'United States', lat: 37.09, lon: -95.71 },
  CHN: { name: 'China', lat: 35.86, lon: 104.19 },
  IND: { name: 'India', lat: 20.59, lon: 78.96 },
  RUS: { name: 'Russia', lat: 61.52, lon: 105.31 },
  JPN: { name: 'Japan', lat: 36.20, lon: 138.25 },
  DEU: { name: 'Germany', lat: 51.16, lon: 10.45 },
  GBR: { name: 'United Kingdom', lat: 55.37, lon: -3.43 },
  FRA: { name: 'France', lat: 46.22, lon: 2.21 },
  BRA: { name: 'Brazil', lat: -14.23, lon: -51.92 },
  CAN: { name: 'Canada', lat: 56.13, lon: -106.34 },
  AUS: { name: 'Australia', lat: -25.27, lon: 133.77 },
  ZAF: { name: 'South Africa', lat: -30.55, lon: 22.93 },
  KOR: { name: 'South Korea', lat: 35.90, lon: 127.76 },
  ITA: { name: 'Italy', lat: 41.87, lon: 12.56 },
  ESP: { name: 'Spain', lat: 40.46, lon: -3.74 },
  MEX: { name: 'Mexico', lat: 23.63, lon: -102.54 },
  IDN: { name: 'Indonesia', lat: -0.78, lon: 113.92 },
  SAU: { name: 'Saudi Arabia', lat: 23.88, lon: 45.07 },
  TUR: { name: 'Turkey', lat: 38.96, lon: 35.24 },
  IRN: { name: 'Iran', lat: 32.42, lon: 53.68 },
  EGY: { name: 'Egypt', lat: 26.82, lon: 30.80 },
  NGA: { name: 'Nigeria', lat: 9.08, lon: 8.67 },
  ARG: { name: 'Argentina', lat: -38.41, lon: -63.61 },
  POL: { name: 'Poland', lat: 51.91, lon: 19.14 },
  THA: { name: 'Thailand', lat: 15.87, lon: 100.99 },
  VNM: { name: 'Vietnam', lat: 14.05, lon: 108.27 },
  PAK: { name: 'Pakistan', lat: 30.37, lon: 69.34 },
  BGD: { name: 'Bangladesh', lat: 23.68, lon: 90.35 },
  PHL: { name: 'Philippines', lat: 12.87, lon: 121.77 },
  MYS: { name: 'Malaysia', lat: 4.21, lon: 101.97 },
  NZL: { name: 'New Zealand', lat: -40.90, lon: 174.88 },
  NOR: { name: 'Norway', lat: 60.47, lon: 8.46 },
  SWE: { name: 'Sweden', lat: 60.12, lon: 18.64 },
  NLD: { name: 'Netherlands', lat: 52.13, lon: 5.29 },
  CHE: { name: 'Switzerland', lat: 46.81, lon: 8.22 },
  SGP: { name: 'Singapore', lat: 1.35, lon: 103.81 },
  IRQ: { name: 'Iraq', lat: 33.22, lon: 43.67 },
  KAZ: { name: 'Kazakhstan', lat: 48.01, lon: 66.92 },
  UKR: { name: 'Ukraine', lat: 48.37, lon: 31.16 },
  KEN: { name: 'Kenya', lat: -0.02, lon: 37.90 },
  MAR: { name: 'Morocco', lat: 31.79, lon: -7.09 },
  DZA: { name: 'Algeria', lat: 28.03, lon: 1.65 },
  PER: { name: 'Peru', lat: -9.19, lon: -75.01 },
  CHL: { name: 'Chile', lat: -35.67, lon: -71.54 },
  COL: { name: 'Colombia', lat: 4.57, lon: -74.29 },
  VEN: { name: 'Venezuela', lat: 6.42, lon: -66.58 },
  GRC: { name: 'Greece', lat: 39.07, lon: 21.82 },
  ROU: { name: 'Romania', lat: 45.94, lon: 24.96 },
  BEL: { name: 'Belgium', lat: 50.50, lon: 4.46 },
  AUT: { name: 'Austria', lat: 47.51, lon: 14.55 },
  DNK: { name: 'Denmark', lat: 56.26, lon: 9.50 },
  FIN: { name: 'Finland', lat: 61.92, lon: 25.74 },
  ISR: { name: 'Israel', lat: 31.04, lon: 34.85 },
}

const canvasContainer = ref<HTMLDivElement | null>(null)
const selectedYear = ref(2020)
const hoveredCountry = ref<{ name: string; co2: number; perCap: number } | null>(null)
const loading = ref(true)

let globeInstance: any = null
const rawData = ref<EmissionRecord[]>([])
let geoJsonFeatures: any[] = []

// Get top emitters for the selected year
const topEmitters = computed(() => {
  return rawData.value
    .filter(r => r.year === selectedYear.value && COUNTRY_COORDS[r.iso])
    .sort((a, b) => b.co2 - a.co2)
    .slice(0, 5)
    .map(r => ({
      iso: r.iso,
      name: COUNTRY_COORDS[r.iso].name,
      co2: r.co2
    }))
})

// Load preprocessed JSON data and GeoJSON boundaries
async function loadData() {
  try {
    const emissionsPromise = fetch('/global_emissions.json').then(res => res.json())
    const geojsonPromise = fetch('/ne_110m_admin_0_countries.geojson').then(res => res.json())

    const [emissionsJson, geojson] = await Promise.all([emissionsPromise, geojsonPromise])

    rawData.value = emissionsJson.map((r: any) => ({
      country: r.country,
      year: r.year,
      iso: r.iso,
      co2: r.co2,
      co2_per_capita: r.co2_per_capita,
      population: r.population
    }))

    geoJsonFeatures = geojson.features
    loading.value = false
  } catch (error) {
    console.error('Error loading emissions or GeoJSON data:', error)
    loading.value = false
  }
}

// Map emission intensity to color (Low: Teal/Green, High: Red)
function getEmissionColor(feat: any): string {
  const iso = feat.properties.ISO_A3 || feat.properties.ADM0_A3
  const record = rawData.value.find(r => r.year === selectedYear.value && r.iso === iso)
  if (!record) return 'rgba(16, 185, 129, 0.12)' // Semi-transparent green/teal for low/no data

  const co2 = record.co2
  if (co2 > 2000) return 'rgba(153, 27, 27, 0.9)'    // Extreme (Dark Red)
  if (co2 > 500) return 'rgba(239, 68, 68, 0.85)'    // High (Red)
  if (co2 > 100) return 'rgba(245, 158, 11, 0.75)'    // Medium (Yellow)
  return 'rgba(16, 185, 129, 0.65)'                  // Low (Green)
}


// Map emission intensity to hex altitude
function getEmissionAltitude(feat: any): number {
  const iso = feat.properties.ISO_A3 || feat.properties.ADM0_A3
  const record = rawData.value.find(r => r.year === selectedYear.value && r.iso === iso)
  return !record ? 0.01 : Math.max(0.01, Math.log10(record.co2 + 1) * 0.05)
}

function initGlobe() {
  if (!canvasContainer.value) return

  // Set THREE globally so that Globe.gl and its dependencies can find it
  if (typeof window !== 'undefined') {
    (window as any).THREE = THREE
  }

  const width = canvasContainer.value.clientWidth || 360
  const height = canvasContainer.value.clientHeight || 320

  const GlobeConstructor = (Globe as any).default || Globe

  globeInstance = GlobeConstructor()(canvasContainer.value)

    .width(width)
    .height(height)
    .showGlobe(true)
    .globeMaterial(new THREE.MeshPhongMaterial({ color: '#0b0f19', transparent: true, opacity: 0.9 }))
    .showAtmosphere(true)
    .atmosphereColor('rgba(16, 185, 129, 0.35)')
    .hexPolygonsData(geoJsonFeatures)
    .hexPolygonResolution(3)
    .hexPolygonMargin(0.15)
    .hexPolygonColor(getEmissionColor)
    .hexPolygonAltitude(getEmissionAltitude)
    .onHexPolygonClick((polygon: any) => {
      const iso = polygon.properties.ISO_A3 || polygon.properties.ADM0_A3
      focusOnCountry(iso)
    })
    .onHexPolygonHover((polygon: any) => {
      if (polygon) {
        const iso = polygon.properties.ISO_A3 || polygon.properties.ADM0_A3
        const record = rawData.value.find(r => r.year === selectedYear.value && r.iso === iso)
        if (record) {
          hoveredCountry.value = {
            name: polygon.properties.NAME || record.country,
            co2: record.co2,
            perCap: record.co2_per_capita
          }
        } else {
          hoveredCountry.value = {
            name: polygon.properties.NAME,
            co2: 0,
            perCap: 0
          }
        }
      } else {
        hoveredCountry.value = null
      }
    })

  // Start with a smooth rotation
  globeInstance.controls().autoRotate = true
  globeInstance.controls().autoRotateSpeed = 0.6

  window.addEventListener('resize', onWindowResize)
}

function updateGlobeColorAndAltitude() {
  if (!globeInstance) return
  // Trigger update
  globeInstance
    .hexPolygonColor(getEmissionColor)
    .hexPolygonAltitude(getEmissionAltitude)
}

function focusOnCountry(iso: string) {
  const coords = COUNTRY_COORDS[iso]
  if (!coords || !globeInstance) return

  globeInstance.pointOfView({
    lat: coords.lat,
    lng: coords.lon,
    altitude: 1.8
  }, 1000)

  const record = rawData.value.find(r => r.year === selectedYear.value && r.iso === iso)
  if (record) {
    hoveredCountry.value = {
      name: coords.name,
      co2: record.co2,
      perCap: record.co2_per_capita
    }
  }
}

function onWindowResize() {
  if (!canvasContainer.value || !globeInstance) return
  const width = canvasContainer.value.clientWidth || 360
  const height = canvasContainer.value.clientHeight || 320
  globeInstance.width(width).height(height)
}

onMounted(async () => {
  try {
    await loadData()
    initGlobe()
  } catch (err) {
    console.error('Error during globe mount:', err)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onWindowResize)
  if (globeInstance) {
    // Globe.gl cleans up its inner scene and canvas internally
    globeInstance = null
  }
})
</script>

<style scoped>
.globe-card {
  padding: 2px !important;
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  background: rgba(255, 255, 255, 0.8) !important;
}

.v-theme--carbonDark .globe-card {
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
  background: rgba(30, 41, 59, 0.6) !important;
}

.country-tooltip {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #fff;
  z-index: 10;
  pointer-events: none;
  font-family: inherit;
  transition: opacity 0.2s ease;
}

.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}

.legend-overlay {
  position: absolute;
  right: 12px;
  top: 12px;
  background: rgba(15, 23, 42, 0.85);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #fff;
  z-index: 10;
  pointer-events: none;
  font-family: inherit;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.legend-text {
  font-size: 0.65rem;
  opacity: 0.8;
  white-space: nowrap;
}
</style>
