import { reactive, watch } from 'vue'
import { randomSentences } from './sentences'
import { randomWords } from './words'

const SETTINGS_KEY = 'typing-game-settings'

export const TEXTS = { words: 'Random words', sentences: 'Sentences' }
export const LENGTHS = [10, 25, 50, 100]
export const FONTS = {
  standard: { name: 'Standard', family: "'Atkinson Hyperlegible Next Variable', sans-serif" },
  mono: { name: 'Monospace', family: "'JetBrains Mono Variable', monospace" },
  serif: { name: 'Serif', family: "'Literata Variable', serif" },
  dyslexic: { name: 'Dyslexia', family: "'OpenDyslexic', sans-serif" },
}
export const SIZES = {
  small: { name: 'Small', scale: 0.7 },
  medium: { name: 'Medium', scale: 1 },
  large: { name: 'Large', scale: 1.35 },
}

const settings = reactive({ text: 'words', length: 25, fixMistakes: false, font: 'standard', size: 'medium' })

const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {}
if (Object.hasOwn(TEXTS, saved.text)) settings.text = saved.text
if (LENGTHS.includes(saved.length)) settings.length = saved.length
if (Object.hasOwn(FONTS, saved.font)) settings.font = saved.font
if (Object.hasOwn(SIZES, saved.size)) settings.size = saved.size
settings.fixMistakes = saved.fixMistakes === true

watch(settings, () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)))

function makeText() {
  return settings.text === 'sentences' ? randomSentences(settings.length) : randomWords(settings.length)
}

export function useSettings() {
  return { settings, makeText }
}
