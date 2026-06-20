/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import '../styles/layers.css'
import 'vuetify/styles'

export default createVuetify({
  theme: {
    defaultTheme: 'carbonDark',
    utilities: false,
    themes: {
      carbonDark: {
        dark: true,
        colors: {
          background: '#0F172A',
          surface: '#1E293B',
          'surface-bright': '#273548',
          'surface-light': '#334155',
          'surface-variant': '#475569',
          'on-surface-variant': '#CBD5E1',
          primary: '#10B981',
          'primary-darken-1': '#059669',
          secondary: '#14B8A6',
          'secondary-darken-1': '#0D9488',
          error: '#EF4444',
          info: '#3B82F6',
          success: '#22C55E',
          warning: '#F59E0B',
          'on-background': '#F1F5F9',
          'on-surface': '#E2E8F0',
          'on-primary': '#FFFFFF',
          'on-secondary': '#FFFFFF',
        },
      },
      carbonLight: {
        dark: false,
        colors: {
          background: '#F0FDF4',
          surface: '#FFFFFF',
          'surface-bright': '#F8FAFC',
          'surface-light': '#F1F5F9',
          'surface-variant': '#E2E8F0',
          'on-surface-variant': '#475569',
          primary: '#059669',
          'primary-darken-1': '#047857',
          secondary: '#0D9488',
          'secondary-darken-1': '#0F766E',
          error: '#DC2626',
          info: '#2563EB',
          success: '#16A34A',
          warning: '#D97706',
          'on-background': '#0F172A',
          'on-surface': '#1E293B',
          'on-primary': '#FFFFFF',
          'on-secondary': '#FFFFFF',
        },
      },
    },
  },
  display: {
    mobileBreakpoint: 'md',
    thresholds: {
      xs: 0,
      sm: 600,
      md: 840,
      lg: 1145,
      xl: 1545,
      xxl: 2138,
    },
  },
})
