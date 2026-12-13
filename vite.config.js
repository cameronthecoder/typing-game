import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { raceServer } from './server/race.js'

export default defineConfig({
  plugins: [vue(), vuetify(), raceServer()],
})
