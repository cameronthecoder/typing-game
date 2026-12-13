import { computed, ref } from 'vue'
import { PALETTES } from './palettes'

const MODE_KEY = 'typing-game-theme'
const PALETTE_KEY = 'typing-game-palette'
const BACKGROUNDS_KEY = 'typing-game-backgrounds' // read by index.html before the app loads

const systemDark = matchMedia('(prefers-color-scheme: dark)')
const prefersDark = ref(systemDark.matches)
systemDark.addEventListener('change', (event) => (prefersDark.value = event.matches))

const savedPalette = localStorage.getItem(PALETTE_KEY)
const palette = ref(Object.hasOwn(PALETTES, savedPalette ?? '') ? savedPalette : 'fern')
const savedMode = ref(localStorage.getItem(MODE_KEY)) // null follows the system

const mode = computed(() => savedMode.value ?? (prefersDark.value ? 'dark' : 'light'))
const themeName = computed(() => `${palette.value}-${mode.value}`)

function toggleMode() {
  savedMode.value = mode.value === 'dark' ? 'light' : 'dark'
  localStorage.setItem(MODE_KEY, savedMode.value)
}

function setPalette(id) {
  const { light, dark } = PALETTES[id]
  palette.value = id
  localStorage.setItem(PALETTE_KEY, id)
  localStorage.setItem(BACKGROUNDS_KEY, JSON.stringify({ light: light.background, dark: dark.background }))
}

export function useAppearance() {
  return { palette, mode, themeName, toggleMode, setPalette }
}
