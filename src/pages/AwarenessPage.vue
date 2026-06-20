<template>
  <div class="awareness-page pb-20">
    <!-- App Bar -->
    <v-app-bar flat class="app-bar px-2" :color="isDark ? '#0F172A' : '#F0FDF4'">
      <v-btn icon variant="text" @click="router.push('/home')">
        <v-icon>mdi-arrow-left</v-icon>
      </v-btn>
      <v-toolbar-title class="text-body-1 font-semibold">Carbon Awareness</v-toolbar-title>
    </v-app-bar>

    <v-container class="pt-16 px-4" max-width="700">
      <v-banner class="rounded-2xl mb-4">
        <v-banner-text>
          Take our quick lifestyle quiz to estimate your daily carbon footprint and receive personalized tips to reduce
          your impact.
        </v-banner-text>
        <template v-slot:actions>
          <v-btn style="background-color: #10B981 !important; color: white !important;" variant="elevated" rounded="xl"
            size="large" class="px-6 font-semibold" @click="startQuiz">
            Know About Carbon Footprint
          </v-btn>
        </template>

      </v-banner>

      <!-- Globe 3D Visualization -->
      <GlobeVisualization />

      <!-- Expandable Info Cards -->
      <!-- <v-expansion-panels variant="accordion" class="mb-4">
        <v-expansion-panel v-for="(section, i) in sections" :key="i" class="info-panel mb-2 rounded-2xl" elevation="0">
          <v-expansion-panel-title class="py-4">
            <div class="d-flex align-center gap-3">
              <v-avatar :color="section.color" size="40" variant="tonal">
                <v-icon :color="section.color" size="22">{{ section.icon }}</v-icon>
              </v-avatar>
              <div>
                <div class="text-body-1 font-semibold">{{ section.title }}</div>
                <div class="text-caption opacity-50">{{ section.subtitle }}</div>
              </div>
            </div>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <div class="pa-2">
              <p class="text-body-2 mb-3 leading-6" v-html="section.content" />
              <div v-if="section.facts" class="mt-3">
                <v-card v-for="(fact, j) in section.facts" :key="j" class="fact-card rounded-xl pa-3 mb-2"
                  variant="flat">
                  <div class="d-flex align-center gap-2">
                    <span class="text-h6">{{ fact.emoji }}</span>
                    <div class="text-caption">{{ fact.text }}</div>
                  </div>
                </v-card>
              </div>
            </div>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels> -->

      <!-- Daily Routine Infographic -->
      <!-- <v-card class="routine-card rounded-3xl pa-5 mb-4" variant="flat">
        <div class="text-body-1 font-bold mb-4">🕐 Your Daily Routine & CO₂</div>
        <div class="timeline">
          <div v-for="(item, i) in dailyRoutine" :key="i" class="timeline-item d-flex gap-3 mb-4">
            <div class="timeline-dot flex-shrink-0">
              <v-avatar :color="item.color" size="36" variant="tonal">
                <v-icon size="18" :color="item.color">{{ item.icon }}</v-icon>
              </v-avatar>
              <div v-if="i < dailyRoutine.length - 1" class="timeline-line" />
            </div>
            <div class="flex-grow-1">
              <div class="d-flex align-center justify-space-between">
                <div class="text-body-2 font-semibold">{{ item.time }}</div>
                <v-chip size="x-small" :color="item.co2 > 3 ? 'error' : item.co2 > 1 ? 'warning' : 'success'"
                  variant="tonal">
                  {{ item.co2 }} kg CO₂
                </v-chip>
              </div>
              <div class="text-body-2">{{ item.activity }}</div>
              <div class="text-caption opacity-50">{{ item.tip }}</div>
            </div>
          </div>
        </div>
      </v-card> -->

      <!-- Carbon Equivalents -->
      <!-- <v-card class="equiv-card rounded-3xl pa-5 mb-4" variant="flat">
        <div class="text-body-1 font-bold mb-4">🌳 Did You Know?</div>
        <div class="grid grid-cols-2 gap-3">
          <v-card v-for="(equiv, i) in equivalents" :key="i" class="equiv-item rounded-2xl pa-3 text-center"
            variant="flat">
            <div class="text-h5 mb-1">{{ equiv.emoji }}</div>
            <div class="text-h6 font-bold gradient-text">{{ equiv.value }}</div>
            <div class="text-caption opacity-50">{{ equiv.label }}</div>
          </v-card>
        </div>
      </v-card> -->

      <!-- Weekly Challenges -->
      <!-- <div class="mb-4">
        <div class="text-body-1 font-bold mb-3">🏆 Eco Challenges</div>
        <v-card v-for="(challenge, i) in challenges" :key="i" class="challenge-card rounded-2xl pa-4 mb-2"
          variant="flat">
          <div class="d-flex align-center gap-3">
            <v-avatar :color="challenge.completed ? 'success' : 'primary'" size="40" variant="tonal">
              <v-icon size="20" :color="challenge.completed ? 'success' : 'primary'">
                {{ challenge.completed ? 'mdi-check-circle' : challenge.icon }}
              </v-icon>
            </v-avatar>
            <div class="flex-grow-1">
              <div class="text-body-2 font-semibold">{{ challenge.title }}</div>
              <div class="text-caption opacity-50">{{ challenge.desc }}</div>
            </div>
            <v-btn v-if="!challenge.completed" size="small" variant="tonal" color="primary" rounded="xl"
              @click="challenge.completed = true">
              Join
            </v-btn>
            <v-chip v-else size="small" variant="tonal" color="success">Done!</v-chip>
          </div>
        </v-card>
      </div> -->
    </v-container>

    <!-- Quiz Dialog -->
    <v-dialog v-model="quizDialogOpen" max-width="500" persistent>
      <v-card class="rounded-3xl pa-6">
        <div class="d-flex align-center justify-space-between mb-4">
          <div class="text-h6 font-bold">Carbon Footprint Quiz</div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="quizDialogOpen = false"></v-btn>
        </div>

        <div v-if="currentQuestionIndex < quizQuestions.length">
          <!-- Progress Bar -->
          <v-progress-linear :model-value="((currentQuestionIndex) / quizQuestions.length) * 100" color="primary"
            height="6" rounded class="mb-4"></v-progress-linear>

          <div class="text-caption opacity-60 mb-1">
            Question {{ currentQuestionIndex + 1 }} of {{ quizQuestions.length }}
          </div>
          <div class="text-subtitle-1 font-bold mb-4">
            {{ quizQuestions[currentQuestionIndex].question }}
          </div>

          <div class="d-flex flex-column gap-2 mb-6">
            <v-card v-for="(option, idx) in quizQuestions[currentQuestionIndex].options" :key="idx" variant="outlined"
              class="pa-3 rounded-xl cursor-pointer option-card transition-all"
              :class="{ 'selected-option': selectedAnswers[currentQuestionIndex] === idx }" @click="selectOption(idx)">
              <div class="d-flex align-center justify-space-between">
                <div>
                  <div class="text-body-2 font-semibold">{{ option.text }}</div>
                  <div class="text-caption opacity-50">{{ option.desc }}</div>
                </div>
                <div class="text-caption font-bold text-primary ml-2">{{ option.co2 }} kg</div>
              </div>
            </v-card>
          </div>

          <div class="d-flex align-center justify-space-between">
            <v-btn variant="text" rounded="xl" :disabled="currentQuestionIndex === 0" @click="prevQuestion">
              Back
            </v-btn>
            <v-btn color="primary" rounded="xl" :disabled="selectedAnswers[currentQuestionIndex] === undefined"
              @click="nextQuestion">
              {{ currentQuestionIndex === quizQuestions.length - 1 ? 'Finish' : 'Next' }}
            </v-btn>
          </div>
        </div>

        <!-- Quiz Result Screen -->
        <div v-else class="text-center">
          <div class="text-h2 font-extrabold text-primary mb-2">
            {{ calculatedCO2.toFixed(1) }}
            <span class="text-h6 font-medium opacity-60">kg CO₂/day</span>
          </div>

          <v-chip :color="calculatedCO2 > 18 ? 'error' : calculatedCO2 > 10 ? 'warning' : 'success'" variant="tonal"
            class="mb-4 font-bold">
            {{ calculatedCO2 > 18 ? 'High Footprint' : calculatedCO2 > 10 ? 'Moderate Footprint' :
              'EcoFriendyFootprint' }}
          </v-chip>

          <v-card class="pa-4 rounded-2xl mb-6 text-left" variant="flat" style="background: rgba(16, 185, 129, 0.08);">
            <div class="text-subtitle-2 font-bold mb-2">Summary & Eco Advice</div>
            <div class="text-caption leading-5 opacity-90">{{ resultSummary }}</div>
          </v-card>

          <div class="d-flex gap-2">
            <v-btn variant="outlined" color="primary" rounded="xl" block @click="startQuiz" class="flex-grow-1">
              Retake Quiz
            </v-btn>
            <v-btn color="primary" rounded="xl" block @click="saveQuizActivity" class="flex-grow-1">
              Save Activity
            </v-btn>
          </div>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTheme } from 'vuetify'
import { useActivitiesStore } from '@/stores/activities'
import GlobeVisualization from '@/components/GlobeVisualization.vue'

const router = useRouter()
const theme = useTheme()
const activitiesStore = useActivitiesStore()

const isDark = ref(theme.global.current.value.dark)
watch(() => theme.global.current.value.dark, (v) => { isDark.value = v })

// Quiz State
const quizDialogOpen = ref(false)
const currentQuestionIndex = ref(0)
const selectedAnswers = ref<number[]>([])

const quizQuestions = [
  {
    title: 'Commute & Travel',
    question: 'How do you primary travel/commute daily?',
    options: [
      { text: 'Drive alone in a petrol/diesel car', co2: 8.5, desc: 'High emissions' },
      { text: 'Drive an Electric Vehicle (EV)', co2: 2.2, desc: 'Lower emissions' },
      { text: 'Public transit (bus, subway, train)', co2: 1.5, desc: 'Eco-friendly sharing' },
      { text: 'Walk, cycle, or work from home', co2: 0.0, desc: 'Zero direct emissions' }
    ]
  },
  {
    title: 'Dietary Habits',
    question: 'What does your average daily diet look like?',
    options: [
      { text: 'Frequent meat eater (beef, pork daily)', co2: 6.2, desc: 'High agriculture impact' },
      { text: 'Average meat/poultry & fish consumer', co2: 4.1, desc: 'Moderate impact' },
      { text: 'Vegetarian (eggs/dairy, no meat)', co2: 2.5, desc: 'Low impact' },
      { text: 'Vegan (entirely plant-based)', co2: 1.5, desc: 'Minimal impact' }
    ]
  },
  {
    title: 'Home Energy',
    question: 'What is the primary source of heating/AC/appliances in your home?',
    options: [
      { text: 'Standard coal/gas electricity grid', co2: 5.5, desc: 'Fossil fuel dependent' },
      { text: 'Hybrid grid with some energy-saving appliances', co2: 3.2, desc: 'Improving efficiency' },
      { text: 'Solar panels or 100% green energy supply', co2: 0.8, desc: 'Highly sustainable' }
    ]
  },
  {
    title: 'Consumption & Waste',
    question: 'How would you describe your household recycling & waste habits?',
    options: [
      { text: 'Throw everything in standard trash', co2: 2.8, desc: 'High landfill contribution' },
      { text: 'Sort and recycle basic plastics, paper, and glass', co2: 1.4, desc: 'Responsible recycling' },
      { text: 'Zero-waste lifestyle (composting, reusable bags)', co2: 0.4, desc: 'Circular consumption' }
    ]
  }
]

function startQuiz() {
  currentQuestionIndex.value = 0
  selectedAnswers.value = []
  quizDialogOpen.value = true
}

function selectOption(optionIndex: number) {
  selectedAnswers.value[currentQuestionIndex.value] = optionIndex
}

function nextQuestion() {
  if (currentQuestionIndex.value < quizQuestions.length) {
    currentQuestionIndex.value++
  }
}

function prevQuestion() {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

const calculatedCO2 = computed(() => {
  let total = 0
  selectedAnswers.value.forEach((answerIndex, qIndex) => {
    total += quizQuestions[qIndex].options[answerIndex].co2
  })
  return total
})

const resultSummary = computed(() => {
  const score = calculatedCO2.value
  if (score > 18) {
    return "Your carbon footprint is higher than average. Your primary sources of emissions are fossil fuel transportation and consumption. Consider adopting Meatless Mondays, switching to energy-efficient appliances, or using public transit once a week to significantly lower your footprint."
  } else if (score > 10) {
    return "Your carbon footprint is moderate. You are making some green choices, but there is room for improvement. Reducing hot shower duration, improving recycling habits, and replacing single-occupancy car trips with cycling can cut your footprint by up to 20%."
  } else {
    return "Excellent! Your carbon footprint is very low. You are living sustainably and actively minimizing your impact on the environment. Keep sharing your tips with friends and family to inspire broader change!"
  }
})

function saveQuizActivity() {
  const todayStr = new Date().toISOString().split('T')[0]
  activitiesStore.addActivity(
    todayStr,
    'food',
    'Carbon footprint quiz',
    1,
    'quiz',
    calculatedCO2.value
  )
  quizDialogOpen.value = false
}

const sections = [
  {
    icon: 'mdi-molecule-co2',
    color: '#3B82F6',
    title: 'What is CO₂?',
    subtitle: 'Understanding carbon dioxide',
    content: `<strong>Carbon dioxide (CO₂)</strong> is a greenhouse gas naturally present in the atmosphere. While essential for life on Earth, human activities have increased CO₂ levels by over <strong>50% since pre-industrial times</strong>.<br/><br/>This excess CO₂ traps heat in the atmosphere, causing global warming and climate change. The current atmospheric CO₂ level is around <strong>421 ppm</strong> — the highest in at least 800,000 years.`,
    facts: [
      { emoji: '🏭', text: 'Human activities release ~36.8 billion tons of CO₂ annually' },
      { emoji: '🌡️', text: 'Global temperature has risen 1.1°C since pre-industrial era' },
      { emoji: '🧊', text: 'Arctic sea ice is declining at a rate of 13% per decade' },
    ],
  },
  {
    icon: 'mdi-calendar-clock',
    color: '#10B981',
    title: 'Your Daily Routine & CO₂',
    subtitle: 'How everyday actions contribute',
    content: `Every action in your daily routine has a carbon footprint — from your morning shower to your commute, meals, and entertainment.<br/><br/>The <strong>average person</strong> produces about <strong>4 tons of CO₂ per year</strong> globally. In developed countries, this can be <strong>10-16 tons</strong>. Understanding where your emissions come from is the first step to reducing them.`,
    facts: [
      { emoji: '🚿', text: 'A 10-min hot shower produces ~1.7 kg CO₂' },
      { emoji: '📱', text: 'Charging your phone for a year = ~8 kg CO₂' },
      { emoji: '📺', text: 'Streaming 1 hour of video = ~0.036 kg CO₂' },
    ],
  },
  {
    icon: 'mdi-chart-line-variant',
    color: '#F59E0B',
    title: 'How to Reduce Your Footprint',
    subtitle: 'Practical actions you can take',
    content: `Reducing your carbon footprint doesn't mean giving up comfort. Small changes in daily habits can have a <strong>significant cumulative impact</strong>.<br/><br/>Focus on the big three: <strong>transport, food, and energy</strong>. These account for over 80% of personal emissions.`,
    facts: [
      { emoji: '🚲', text: 'Cycling instead of driving saves ~240g CO₂ per km' },
      { emoji: '🥗', text: 'Going vegetarian one day/week saves ~300 kg CO₂/year' },
      { emoji: '💡', text: 'Using LED bulbs saves ~40 kg CO₂/year per bulb' },
      { emoji: '🏠', text: 'Better insulation can cut heating emissions by 30%' },
    ],
  },
  {
    icon: 'mdi-earth',
    color: '#EF4444',
    title: 'Global Climate Agreements',
    subtitle: 'The bigger picture',
    content: `Climate change is the defining challenge of our time. The <strong>Paris Agreement</strong> aims to limit global warming to 1.5°C above pre-industrial levels.<br/><br/>To achieve this, the world needs to reach <strong>net-zero emissions by 2050</strong>. Every individual action counts towards this goal.`,
    facts: [
      { emoji: '🌊', text: 'Sea levels could rise 1 meter by 2100 without action' },
      { emoji: '🔥', text: 'Extreme weather events have increased 5x in 50 years' },
      { emoji: '🌿', text: 'Forests absorb about 2.6 billion tons of CO₂ annually' },
      { emoji: '⚡', text: 'Renewable energy is now cheaper than fossil fuels in most countries' },
    ],
  },
]

const dailyRoutine = [
  { time: '6:30 AM', activity: 'Hot shower (10 min)', icon: 'mdi-shower', color: '#3B82F6', co2: 1.7, tip: 'Try a 5-min shower — saves 0.85 kg CO₂' },
  { time: '7:00 AM', activity: 'Breakfast with coffee', icon: 'mdi-coffee', color: '#F59E0B', co2: 0.5, tip: 'Choose plant-based milk for lower emissions' },
  { time: '8:00 AM', activity: 'Drive to work (15 km)', icon: 'mdi-car', color: '#EF4444', co2: 2.88, tip: 'Carpool or take the bus to cut this by 75%' },
  { time: '12:30 PM', activity: 'Lunch (chicken meal)', icon: 'mdi-food', color: '#22C55E', co2: 1.82, tip: 'A vegetarian meal would save 1.3 kg CO₂' },
  { time: '5:00 PM', activity: 'Drive home (15 km)', icon: 'mdi-car', color: '#EF4444', co2: 2.88, tip: 'Working from home 1 day/week saves ~300 kg CO₂/year' },
  { time: '7:00 PM', activity: 'Cook dinner + electricity', icon: 'mdi-stove', color: '#A855F7', co2: 1.5, tip: 'Use a pressure cooker to reduce cooking energy by 70%' },
  { time: '9:00 PM', activity: 'Stream shows (2 hrs)', icon: 'mdi-television', color: '#14B8A6', co2: 0.07, tip: 'Already low impact — enjoy guilt-free!' },
]

const equivalents = [
  { emoji: '🌳', value: '22 kg', label: '1 tree absorbs per year' },
  { emoji: '🚗', value: '4.6 tons', label: 'Average car per year' },
  { emoji: '✈️', value: '1.9 tons', label: 'London ↔ NYC flight' },
  { emoji: '🍔', value: '6.6 kg', label: 'One beef burger' },
]

const challenges = reactive([
  { icon: 'mdi-bicycle', title: 'Bike Week', desc: 'Cycle for all trips under 5 km this week', completed: false },
  { icon: 'mdi-food-apple', title: 'Meatless Monday', desc: 'Go vegetarian every Monday', completed: false },
  { icon: 'mdi-lightbulb-off-outline', title: 'Energy Saver', desc: 'Turn off all standby devices for a week', completed: false },
  { icon: 'mdi-recycle', title: 'Zero Waste Day', desc: 'Produce zero non-recyclable waste for a day', completed: false },
])
</script>

<style scoped>
@reference "../styles/tailwind.css";

.app-bar {
  border-bottom: 1px solid rgba(16, 185, 129, 0.1) !important;
}

.hero-section {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(59, 130, 246, 0.1)) !important;
  border: 1px solid rgba(16, 185, 129, 0.2) !important;
}

.v-theme--carbonDark .hero-section {
  background: rgba(30, 41, 59, 0.6) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.option-card {
  border-color: rgba(var(--v-border-color), 0.12) !important;
  transition: all 0.2s ease;
}

.option-card:hover {
  border-color: var(--v-theme-primary) !important;
  background: rgba(16, 185, 129, 0.03);
}

.selected-option {
  border-color: #10B981 !important;
  background: rgba(16, 185, 129, 0.08) !important;
  box-shadow: 0 0 0 1px #10B981 !important;
}
</style>
