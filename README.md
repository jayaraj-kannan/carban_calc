# 🌱 carbon Calc — Know Your CO₂ Footprint

A modern, mobile-first web application to track your daily carbon footprint, understand CO₂ emissions, and take actionable steps to reduce your environmental impact. Built with Vue 3, Vuetify, and deployed on Google Cloud Run.

🔗 **Live Demo**: [carbon-calc-209413946616.asia-south1.run.app](https://carbon-calc-209413946616.asia-south1.run.app)

---

## ✨ Features

### 🔐 Authentication
- **Sign Up / Sign In** — Create an account with name, email, and password
- **Demo Login** — Quick one-click demo login via social buttons (Google, Apple, GitHub)
- **Route Guards** — Protected pages redirect unauthenticated users to login
- **Session Persistence** — Auth state persisted via `localStorage`

### 🏠 Dashboard (Home Page)
- **Monthly CO₂ Gauge** — Animated SVG gauge showing your current month's total footprint
- **Quick Stats** — Today's emissions, weekly average, and best (lowest) day
- **Weekly Bar Chart** — Color-coded bar chart (green/amber/red based on emission levels) for the last 7 days
- **Category Doughnut Chart** — Breakdown of emissions by category (Transport, Energy, Food, Shopping, Waste)
- **Rotating Eco Tips** — Auto-cycling carousel of actionable eco-friendly tips
- **Quick Add CTA** — One-tap shortcut to the activity tracker

### 📊 Activity Tracker
- **Date Selector** — Scrollable 7-day date strip with per-day totals
- **Daily Summary** — Total CO₂ for the selected day with a progress bar and status message
- **Activity Logger** — Add activities by selecting a category, choosing a specific activity, and entering a quantity
- **CO₂ Preview** — Real-time estimated CO₂ calculation before logging
- **Activity List** — View and delete logged activities for any day
- **5 Activity Categories** with 32+ activities:
  | Category | Activities |
  |---|---|
  | 🚗 Transport | Car (Petrol/Diesel/Electric), Bus, Train, Flights, Motorcycle, Bicycle, Walking |
  | ⚡ Energy | Electricity, Natural Gas, A/C, Heating, Washing Machine, Dryer |
  | 🍎 Food | Beef, Chicken, Fish, Vegetarian, Vegan meals, Dairy, Coffee |
  | 🛒 Shopping | Clothing (New/Second-hand), Electronics, Furniture, Groceries |
  | 🗑️ Waste | General Waste, Recycling, Composting, Plastic Waste |

### 🌍 Carbon Awareness
- **Interactive 3D Globe** — WebGL-powered globe visualization using Three.js / Globe.gl with animated arcs showing global CO₂ emission hotspots
- **Carbon Footprint Quiz** — 4-question lifestyle quiz covering Commute, Diet, Energy, and Waste habits with real CO₂ estimates per option
- **Personalized Results** — Score classification (High / Moderate / Eco-Friendly) with tailored reduction advice
- **Save Quiz Activity** — Log quiz results directly into your tracking data
- **Educational Content** — Sections covering What is CO₂, Daily Routine Impact, Reduction Tips, and Global Climate Agreements

### 🤖 CarbonAI Chat Assistant
- **AI-Powered Chat** — Floating chat FAB accessible from any page
- **Personalized Insights** — Analyzes your tracked data and provides emission summaries
- **Quick Suggestions** — Pre-built prompts like "Show my emissions", "Give me tips", "Tell me a fact"
- **Contextual Responses** — Category-specific advice for transport, food, energy, and more
- **CO₂ Facts & Tips** — Curated database of climate facts and actionable reduction tips
- **Chat Persistence** — Conversation history saved via `localStorage`

### 👤 Profile & Settings
- **User Profile Card** — Avatar, name, email, and membership date
- **Impact Stats** — Total tracked days, total CO₂, and daily average
- **Achievement Badges** — Gamified badges (First Track, Week Streak, Eco Warrior, Power Saver, Green Rider, Champion)
- **Theme Toggle** — Switch between light and dark themes
- **Edit Name** — Update your display name
- **Clear Data** — Wipe all tracked activities with confirmation dialog
- **Sign Out** — Log out and redirect to auth page

### 🎨 Design & UX
- **Dark / Light Themes** — Custom `carbonDark` and `carbonLight` themes with smooth transitions
- **Glassmorphism UI** — Frosted glass cards with backdrop blur effects
- **Animated Backgrounds** — Floating gradient orbs on the auth page
- **Micro-Animations** — Hover effects, fade transitions, typing indicators, and pulse glows
- **Mobile-First Layout** — Bottom navigation bar for mobile, responsive container widths
- **Smooth Transitions** — Page and component transitions with fade/slide animations

---

## 🧱 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Vue 3](https://vuejs.org/) (Composition API + `<script setup>`) |
| **Build Tool** | [Vite 8](https://vitejs.dev/) |
| **UI Library** | [Vuetify 4](https://vuetifyjs.com/) (Material Design) |
| **Styling** | [Tailwind CSS 4](https://tailwindcss.com/) + Scoped CSS + SCSS |
| **State Management** | [Pinia 3](https://pinia.vuejs.org/) |
| **Routing** | [Vue Router 4](https://router.vuejs.org/) |
| **Charts** | [Chart.js](https://www.chartjs.org/) + [vue-chartjs](https://vue-chartjs.org/) |
| **3D Visualization** | [Three.js](https://threejs.org/) + [Globe.gl](https://globe.gl/) |
| **Utilities** | [VueUse](https://vueuse.org/) (localStorage composables) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **Fonts** | Inter (Google Fonts), Roboto, Roboto Mono (Fontsource) |
| **Icons** | [Material Design Icons](https://pictogrammers.com/library/mdi/) (@mdi/font) |
| **Linting** | [ESLint 9](https://eslint.org/) with Vuetify config |
| **Testing** | [Vitest](https://vitest.dev/) with V8 coverage |
| **Web Server** | [Caddy 2](https://caddyserver.com/) (SPA file serving) |
| **Containerization** | [Docker](https://www.docker.com/) (multi-stage build) |
| **Deployment** | [Google Cloud Run](https://cloud.google.com/run) (Asia South 1) |

---

## 📁 Project Structure

```
carbon_calc/
├── index.html                  # HTML entry point with SEO meta tags
├── Dockerfile                  # Multi-stage Docker build (Node → Caddy)
├── Caddyfile                   # Caddy config for SPA routing
├── vite.config.mts             # Vite + Vuetify + Tailwind + Fonts config
├── package.json                # Dependencies & scripts
├── src/
│   ├── main.ts                 # App bootstrap (Vue, Vuetify, Pinia, Router)
│   ├── App.vue                 # Root component with bottom nav & chat FAB
│   ├── pages/
│   │   ├── AuthPage.vue        # Sign in / Sign up with animated background
│   │   ├── HomePage.vue        # Dashboard with gauge, charts, stats, eco tips
│   │   ├── TrackerPage.vue     # Activity tracker with date selector & logger
│   │   ├── AwarenessPage.vue   # 3D globe, quiz, educational content
│   │   └── ProfilePage.vue     # Profile, badges, settings, theme toggle
│   ├── components/
│   │   ├── AiChatFab.vue       # Floating chat button
│   │   ├── AiChatWindow.vue    # Full-screen AI chat dialog
│   │   ├── AppBottomNav.vue    # Bottom navigation bar
│   │   ├── CarbonGauge.vue     # Animated SVG circular gauge
│   │   ├── GlobeVisualization.vue  # Interactive 3D globe (Three.js)
│   │   └── StatCard.vue        # Reusable stat display card
│   ├── stores/
│   │   ├── activities.ts       # Activity tracking store (Pinia)
│   │   ├── activities.spec.ts  # Activity store unit tests
│   │   ├── auth.ts             # Authentication store (Pinia)
│   │   ├── auth.spec.ts        # Auth store unit tests
│   │   ├── chat.ts             # AI chat store with response engine
│   │   └── chat.spec.ts        # Chat store unit tests
│   ├── router/
│   │   └── index.ts            # Route definitions with auth guards
│   ├── plugins/                # Vuetify & plugin setup
│   ├── styles/                 # Global styles, theme settings (SCSS)
│   └── assets/                 # Static assets
└── public/                     # Public static files (favicon, etc.)
```

---

## 💿 Installation

```bash
# Clone the repository
git clone https://github.com/your-username/carbon-calc.git
cd carbon-calc

# Install dependencies
npm install
```

## 🚀 Development

```bash
# Start the dev server (http://localhost:3000)
npm run dev
```

## 🏗️ Build

```bash
# Type check + production build
npm run build

# Preview the production build
npm run preview
```

## 🧪 Testing

```bash
# Run unit tests
npm run test

# Run tests with coverage report
npm run test:coverage
```

## 🐳 Docker

```bash
# Build the Docker image
docker build -t carbon-calc .

# Run locally on port 8080
docker run -p 8080:8080 carbon-calc
```

## ☁️ Deploy to Google Cloud Run

```bash
# Ensure you are authenticated
gcloud auth login

# Deploy from source (builds in the cloud)
gcloud run deploy carbon-calc \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080
```

---

## 🧾 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server on port 3000 |
| `npm run build` | Type-check and build for production |
| `npm run build-only` | Build without type checking |
| `npm run preview` | Preview the production build |
| `npm run type-check` | Run TypeScript type checking |
| `npm run lint` | Lint the codebase with ESLint |
| `npm run lint:fix` | Auto-fix lint issues |
| `npm run test` | Run unit tests with Vitest |
| `npm run test:coverage` | Run tests with V8 coverage report |

---

## 📝 License

Made with 💚 for the planet.
