<template>
  <div class="auth-page">
    <!-- Animated background -->
    <div class="auth-bg">
      <div class="bg-orb orb-1"></div>
      <div class="bg-orb orb-2"></div>
      <div class="bg-orb orb-3"></div>
    </div>

    <v-container class="auth-container d-flex align-center justify-center" style="min-height: 100vh">
      <v-card
        class="auth-card pa-6 pa-md-8 rounded-3xl w-100"
        max-width="420"
        variant="flat"
      >
        <!-- Logo & Title -->
        <div class="text-center mb-6">
          <v-avatar size="72" color="primary" class="mb-4 logo-avatar">
            <v-icon size="40" color="white">mdi-leaf</v-icon>
          </v-avatar>
          <h1 class="text-h5 font-heading font-bold gradient-text mb-1">carbon Calc</h1>
          <p class="text-body-2 opacity-60">Know your CO₂ footprint</p>
        </div>
        <div class="pr-2 pl-2">
          
        <!-- Tab toggle -->
        <v-btn-toggle
          v-model="authMode"
          class="mb-6 w-100"
          mandatory
          rounded="pill"
          density="compact"
          color="primary"
          variant="outlined"
        >
          <v-btn value="signin" class="flex-grow-1" size="small">Sign In</v-btn>
          <v-btn value="signup" class="flex-grow-1" size="small">Sign Up</v-btn>
        </v-btn-toggle>

        <!-- Form -->
        <v-form ref="formRef" @submit.prevent="handleSubmit" lazy-validation>
          <!-- Name (signup only) -->
          <v-text-field
            v-if="authMode === 'signup'"
            v-model="name"
            label="Full Name"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            rounded="xl"
            density="compact"
            class="mb-3"
            :rules="[rules.required]"
          />

          <!-- Email -->
          <v-text-field
            v-model="email"
            label="Email Address"
            type="email"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            rounded="xl"
            density="compact"
            class="mb-3"
            :rules="[rules.required, rules.email]"
          />

          <!-- Password -->
          <v-text-field
            v-model="password"
            label="Password"
            :type="showPassword ? 'text' : 'password'"
            prepend-inner-icon="mdi-lock-outline"
            :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
            variant="outlined"
            rounded="xl"
            density="compact"
            class="mb-4"
            :rules="[rules.required, rules.minLength]"
            @click:append-inner="showPassword = !showPassword"
          />

          <!-- Error message -->
          <v-alert
            v-if="errorMessage"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
            rounded="xl"
          >
            {{ errorMessage }}
          </v-alert>

          <!-- Submit button -->
          <v-btn
            type="submit"
            block
            size="large"
            rounded="xl"
            class="submit-btn mb-4 text-white font-semibold"
            :loading="loading"
          >
            {{ authMode === 'signin' ? 'Sign In' : 'Create Account' }}
          </v-btn>
        </v-form>

        <!-- Divider -->
        <div class="justify-space-between align-center mb-4">
          <v-divider class="opacity-20" />
          <span class="mx-3 text-caption opacity-40">or continue with</span>
          
        </div>

        <!-- Social buttons -->
        <div class="d-flex gap-3 justify-center">
          <v-btn icon variant="outlined" rounded="xl" size="44" @click="handleDemoLogin">
            <v-icon>mdi-google</v-icon>
          </v-btn>
          <v-btn icon variant="outlined" rounded="xl" size="44" @click="handleDemoLogin">
            <v-icon>mdi-apple</v-icon>
          </v-btn>
          <v-btn icon variant="outlined" rounded="xl" size="44" @click="handleDemoLogin">
            <v-icon>mdi-github</v-icon>
          </v-btn>
        </div>

        <p class="text-center text-caption opacity-40 mt-4">
          By continuing, you agree to our Terms of Service
        </p>

        </div>
      </v-card>
    </v-container>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const formRef = ref()
const authMode = ref<'signin' | 'signup'>('signin')
const name = ref('')
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const rules = {
  required: (v: string) => !!v || 'This field is required',
  email: (v: string) => /.+@.+\..+/.test(v) || 'Enter a valid email',
  minLength: (v: string) => v.length >= 4 || 'Minimum 4 characters',
}

async function handleSubmit() {
  const { valid } = await formRef.value.validate()
  if (!valid) return

  loading.value = true
  errorMessage.value = ''

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800))

  let result
  if (authMode.value === 'signup') {
    result = authStore.signUp(name.value, email.value, password.value)
  } else {
    result = authStore.signIn(email.value, password.value)
  }

  loading.value = false

  if (result.success) {
    router.push('/home')
  } else {
    errorMessage.value = result.message
  }
}

function handleDemoLogin() {
  // Quick demo login
  const result = authStore.signUp('Eco Explorer', 'demo@carbontrack.app', 'demo1234')
  if (!result.success) {
    // Already exists, sign in instead
    authStore.signIn('demo@carbontrack.app', 'demo1234')
  }
  router.push('/home')
}
</script>

<style scoped>
@reference "../styles/tailwind.css";

.auth-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background: #F0FDF4 !important;
}

.v-theme--carbonDark .auth-page {
  background: #0F172A !important;
}

.auth-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.orb-1 {
  width: 300px;
  height: 300px;
  background: #10B981;
  top: -100px;
  right: -50px;
  animation: var(--animate-float);
}

.orb-2 {
  width: 250px;
  height: 250px;
  background: #3B82F6;
  bottom: -80px;
  left: -60px;
  animation: var(--animate-float);
  animation-delay: 1s;
}

.orb-3 {
  width: 200px;
  height: 200px;
  background: #14B8A6;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: var(--animate-float);
  animation-delay: 2s;
}

.auth-card {
  background: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid rgba(16, 185, 129, 0.15) !important;
  animation: var(--animate-fade-in-up);
}

.v-theme--carbonDark .auth-card {
  background: rgba(30, 41, 59, 0.8) !important;
  border: 1px solid rgba(255, 255, 255, 0.08) !important;
}

.logo-avatar {
  background: linear-gradient(135deg, #10B981, #14B8A6) !important;
  animation: var(--animate-pulse-glow);
}

.submit-btn {
  background: linear-gradient(135deg, #10B981, #059669) !important;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.submit-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 25px rgba(16, 185, 129, 0.35);
}
</style>
