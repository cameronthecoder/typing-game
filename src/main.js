import { createApp } from 'vue'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi-svg'
import 'vuetify/styles'
import '@fontsource-variable/atkinson-hyperlegible-next'
// The other typing fonts only download when they're picked or previewed in settings.
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/literata'
import '@fontsource/opendyslexic'
import App from './App.vue'
import { themes } from './palettes'
import { useAppearance } from './useAppearance'

const vuetify = createVuetify({
  icons: { defaultSet: 'mdi', aliases, sets: { mdi } },
  theme: { defaultTheme: useAppearance().themeName.value, themes },
})

createApp(App).use(vuetify).mount('#app')
