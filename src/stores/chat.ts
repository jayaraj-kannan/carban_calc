import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { chatApi, analyticsApi, type ApiChatMessage, type ApiSummary } from '@/api/client'
import { useActivitiesStore } from './activities'

export interface ChatMessage {
  id: string
  role: 'user' | 'ai'
  text: string
  timestamp: number
}

const CO2_FACTS = [
  "The average person produces about 4 tons of CO2 per year globally. In the US, it's about 16 tons!",
  "A single tree absorbs about 22 kg of CO2 per year. We'd need 7.5 billion trees planted every year just to offset current emissions.",
  "The food industry accounts for about 26% of all global greenhouse gas emissions.",
  "Switching from a car to a bicycle for a 10 km commute saves about 1.92 kg of CO2 per trip.",
  "A long-haul return flight from London to New York generates roughly 1.9 tonnes of CO2 per passenger.",
  "Beef production requires 20x more land and emits 20x more greenhouse gases than plant-based proteins.",
  "LED bulbs use 75% less energy than incandescent lighting. Switching all your bulbs can save significant CO2.",
  "The fashion industry is responsible for about 10% of annual global carbon emissions — more than all international flights and maritime shipping combined.",
  "If food waste were a country, it would be the third-largest emitter of greenhouse gases in the world.",
  "Recycling one aluminum can saves enough energy to run a TV for 3 hours.",
]

const REDUCTION_TIPS = [
  "🚲 Try cycling or walking for short trips under 5 km. It's free and emission-free!",
  "🥦 Reduce meat consumption — even one meatless day per week makes a significant impact.",
  "💡 Switch to LED lighting and turn off lights when leaving rooms.",
  "🛒 Bring reusable bags and avoid single-use plastics when shopping.",
  "🌡️ Lower your thermostat by 1°C — it can reduce heating energy by up to 10%.",
  "🧺 Wash clothes in cold water and air-dry when possible.",
  "🔌 Unplug electronics when not in use — 'phantom' energy use accounts for 5-10% of household electricity.",
  "🌳 Support reforestation projects or plant trees in your community.",
  "♻️ Separate your waste: recycle, compost, and minimize what goes to landfill.",
  "✈️ For short trips, consider trains over flights — trains produce up to 90% less CO2 per km.",
]

function getAIResponse(userMessage: string, activitiesStore: ReturnType<typeof useActivitiesStore>): string {
  const msg = userMessage.toLowerCase()

  if (msg.match(/^(hi|hello|hey|good morning|good evening)/)) {
    return "Hello! 🌱 I'm your carban Calc AI assistant. I can help you understand your CO2 emissions, give tips to reduce your footprint, or share interesting facts about climate change. What would you like to know?"
  }

  if (msg.includes('my') && (msg.includes('emission') || msg.includes('data') || msg.includes('co2') || msg.includes('carbon') || msg.includes('footprint'))) {
    const today = activitiesStore.getTodayTotal()
    const weekly = activitiesStore.getWeeklyTotal()
    const monthly = activitiesStore.getMonthlyTotal()
    const avg = activitiesStore.getDailyAverage()
    const breakdown = activitiesStore.getCategoryBreakdown()

    if (monthly === 0) {
      return "You haven't logged any activities yet! Head to the Tracker page to start recording your daily activities. Once you have some data, I can give you personalized insights. 📊"
    }

    let response = `Here's a summary of your carbon footprint:\n\n📊 **Today**: ${today.toFixed(2)} kg CO2\n📅 **This Week**: ${weekly.toFixed(2)} kg CO2\n📆 **This Month**: ${monthly.toFixed(2)} kg CO2\n📉 **Daily Average**: ${avg.toFixed(2)} kg CO2\n\n`

    if (breakdown.length > 0) {
      const highest = breakdown.sort((a, b) => b.total - a.total)[0]
      response += `Your highest emission category is **${highest.category}** at ${highest.total.toFixed(2)} kg CO2 this month. `
      if (highest.category === 'Transport') response += "Consider carpooling, using public transport, or cycling for shorter trips! 🚲"
      else if (highest.category === 'Food') response += "Try incorporating more plant-based meals into your diet. Even one meatless day per week helps! 🥗"
      else if (highest.category === 'Energy') response += "Check for energy-efficient appliances and consider switching to renewable energy sources! ⚡"
    }

    return response
  }

  if (msg.includes('tip') || msg.includes('reduce') || msg.includes('help') || msg.includes('advice') || msg.includes('suggest')) {
    const tip1 = REDUCTION_TIPS[Math.floor(Math.random() * REDUCTION_TIPS.length)]
    let tip2 = REDUCTION_TIPS[Math.floor(Math.random() * REDUCTION_TIPS.length)]
    while (tip2 === tip1) { tip2 = REDUCTION_TIPS[Math.floor(Math.random() * REDUCTION_TIPS.length)] }
    return `Here are some tips to reduce your carbon footprint:\n\n${tip1}\n\n${tip2}\n\nWould you like more specific tips for a particular area?`
  }

  if (msg.includes('fact') || msg.includes('did you know') || msg.includes('interesting') || msg.includes('tell me')) {
    const fact = CO2_FACTS[Math.floor(Math.random() * CO2_FACTS.length)]
    return `🌍 **Did you know?**\n\n${fact}\n\nWant to hear more facts or get tips on reducing your impact?`
  }

  if (msg.includes('transport') || msg.includes('car') || msg.includes('drive') || msg.includes('fly') || msg.includes('flight')) {
    return "🚗 **Transport & CO2**\n\nTransportation is one of the biggest sources of personal carbon emissions.\n\n• A petrol car emits ~192g CO2/km\n• A bus emits ~89g CO2/km per passenger\n• A train emits ~41g CO2/km\n• Cycling & walking: 0g CO2!\n\nConsider switching to lower-emission transport when possible. Electric vehicles produce about 72% less CO2 than petrol cars over their lifetime."
  }

  if (msg.includes('food') || msg.includes('eat') || msg.includes('meat') || msg.includes('diet') || msg.includes('vegan')) {
    return "🍽️ **Food & CO2**\n\nWhat we eat has a significant impact on our carbon footprint:\n\n• Beef: ~6.6 kg CO2 per meal\n• Chicken: ~1.8 kg CO2 per meal\n• Fish: ~1.3 kg CO2 per meal\n• Vegetarian: ~0.5 kg CO2 per meal\n• Vegan: ~0.4 kg CO2 per meal\n\nReducing meat consumption, especially beef, is one of the most effective ways to lower your food-related emissions."
  }

  if (msg.includes('energy') || msg.includes('electric') || msg.includes('power') || msg.includes('solar')) {
    return "⚡ **Energy & CO2**\n\nHome energy use is a major contributor to personal emissions:\n\n• Electricity: ~433g CO2 per kWh (varies by country)\n• Heating: ~1.2 kg CO2 per hour\n• A/C: ~0.9 kg CO2 per hour\n\n**Tips:**\n• Switch to renewable energy providers\n• Use energy-efficient appliances\n• Improve home insulation\n• Use smart thermostats"
  }

  if (msg.includes('what is') && (msg.includes('carbon') || msg.includes('co2') || msg.includes('footprint'))) {
    return "🌱 **What is a Carbon Footprint?**\n\nA carbon footprint is the total amount of greenhouse gases (including CO2 and methane) generated by our actions. It's measured in kg or tons of CO2 equivalent.\n\nEverything we do has a carbon footprint — from the food we eat, to how we travel, to the energy we use at home. The global average is about 4 tons per person per year, but in developed countries it can be 10-16 tons!\n\nBy tracking and understanding your footprint, you can make informed choices to reduce your impact. 🌍"
  }

  const randomFact = CO2_FACTS[Math.floor(Math.random() * CO2_FACTS.length)]
  return `Great question! While I'm focused on CO2 emissions and sustainability, here's something interesting:\n\n🌍 ${randomFact}\n\nYou can ask me about:\n• 📊 Your emission data\n• 💡 Tips to reduce emissions\n• 🌍 CO2 facts\n• 🚗 Transport emissions\n• 🍽️ Food & diet impact\n• ⚡ Energy usage`
}

export const useChatStore = defineStore('chat', () => {
  const storedMessages = useLocalStorage<ChatMessage[]>('carbontrack-chat', [])
  const messages = ref<ChatMessage[]>(storedMessages.value)
  const isOpen = ref(false)
  const isTyping = ref(false)
  const apiAvailable = ref(true)

  function toggleChat() { isOpen.value = !isOpen.value }

  async function openChat() {
    isOpen.value = true
    if (messages.value.length === 0) {
      // Try loading history from API
      if (apiAvailable.value) {
        try {
          const history = await chatApi.getHistory()
          const mapped = history.map(m => ({ id: m.id, role: m.role, text: m.text, timestamp: m.timestamp }))
          messages.value = mapped
          storedMessages.value = mapped
          return
        } catch { apiAvailable.value = false }
      }

      // Fallback: local welcome message
      const welcome: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'ai',
        text: "Hello! 🌱 I'm your carban Calc AI assistant. I can help you understand CO2 emissions, analyze your tracking data, and suggest ways to reduce your carbon footprint. What would you like to know?",
        timestamp: Date.now(),
      }
      messages.value.push(welcome)
      storedMessages.value = [...messages.value]
    }
  }

  function closeChat() { isOpen.value = false }

  async function sendMessage(text: string) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      timestamp: Date.now(),
    }
    messages.value.push(userMsg)
    storedMessages.value = [...messages.value]
    isTyping.value = true

    // ── Try API ──────────────────────────────────────────────────────────────
    if (apiAvailable.value) {
      try {
        // Build context snapshot from analytics API
        let context: ApiSummary | undefined
        try { context = await analyticsApi.getSummary() } catch {}

        const res = await chatApi.send(text, context)
        const aiMsg: ChatMessage = { id: res.ai_message.id, role: 'ai', text: res.ai_message.text, timestamp: res.ai_message.timestamp }
        messages.value.push(aiMsg)
        storedMessages.value = [...messages.value]
        isTyping.value = false
        return
      } catch { apiAvailable.value = false }
    }

    // ── Offline fallback ─────────────────────────────────────────────────────
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1200))
    const activitiesStore = useActivitiesStore()
    const response = getAIResponse(text, activitiesStore)

    const aiMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'ai',
      text: response,
      timestamp: Date.now(),
    }
    messages.value.push(aiMsg)
    storedMessages.value = [...messages.value]
    isTyping.value = false
  }

  async function clearChat() {
    try { await chatApi.clear() } catch {}
    messages.value = []
    storedMessages.value = []
  }

  return { messages, isOpen, isTyping, apiAvailable, toggleChat, openChat, closeChat, sendMessage, clearChat }
})
