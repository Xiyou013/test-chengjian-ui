import { createSSRApp } from 'vue'
import App from './App.vue'

import '@chengjian/foundation-uniapp/theme-light.css'

export function createApp() {
  const app = createSSRApp(App)
  return { app }
}
