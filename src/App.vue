<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import HistoryDialog from './HistoryDialog.vue'
import RacePlayers from './RacePlayers.vue'
import RaceSetup from './RaceSetup.vue'
import RoundStats from './RoundStats.vue'
import SettingsDialog from './SettingsDialog.vue'
import { useRace } from './useRace'
import { FONTS, SIZES, TEXTS, useSettings } from './useSettings'
import { useSound } from './useSound'
import ViewOptions from './ViewOptions.vue'
import WpmChart from './WpmChart.vue'

const RACE_MODE = 'words-25' // what the race server deals out
const BESTS_KEY = 'typing-game-bests'
const OLD_BEST_KEY = 'typing-game-best-wpm' // from before there were modes
const HISTORY_KEY = 'typing-game-history'
const HISTORY_LENGTH = 50 // rounds kept per mode

const { settings, makeText } = useSettings()
const words = ref(makeText())
const entries = ref([]) // what was typed for each finished word
const typed = ref('')
const startedAt = ref(null)
const now = ref(0)
const round = ref(0)
const speeds = ref([]) // WPM after each finished word
const historyOpen = ref(false)
const settingsOpen = ref(false)
const keys = ref({ total: 0, correct: 0 }) // every keystroke, including ones later fixed
const bests = ref(
  JSON.parse(localStorage.getItem(BESTS_KEY)) ?? { [RACE_MODE]: Number(localStorage.getItem(OLD_BEST_KEY)) || 0 },
)
const isNewBest = ref(false)
const history = ref(JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? []) // newest first
const focused = ref(false)
const offset = ref(0) // how far the line has moved, in px
const marker = ref({ left: 0, width: 0 }) // underline beneath the current word
const field = useTemplateRef('field')
const stage = useTemplateRef('stage')
const line = useTemplateRef('line')
let timer
let resizeObserver

const sound = useSound()
const race = useRace()
const { room, me } = race
const canRace = import.meta.env.VITE_MULTIPLAYER !== 'off' // off where there's no race server
const invitedTo = (canRace && new URLSearchParams(location.search).get('room')) || ''
const multiplayer = ref(Boolean(invitedTo))
const copied = ref(false)
const canCopy = Boolean(navigator.clipboard) // only available on https and localhost

// solo, setup (choosing a room), lobby (waiting in one), countdown, racing or done
const view = computed(() => {
  if (!multiplayer.value) return 'solo'
  if (!room.value) return 'setup'
  return me.value.racing ? room.value.phase : 'lobby'
})
const locked = computed(() => !['solo', 'racing'].includes(view.value))
const showWords = computed(() => !['setup', 'lobby'].includes(view.value))

// Speeds are only comparable between rounds with the same kind and amount of text,
// so bests and past results are kept separately for each mode.
const mode = computed(() => (multiplayer.value ? RACE_MODE : `${settings.text}-${settings.length}`))
const modeName = computed(() => {
  const [text, length] = mode.value.split('-')
  return `${TEXTS[text]}, ${length} words`
})
const best = computed(() => bests.value[mode.value] ?? 0)
const inMode = (result) => (result.mode ?? RACE_MODE) === mode.value
const modeHistory = computed(() => history.value.filter(inMode))
const mustFix = computed(() => view.value === 'solo' && settings.fixMistakes)

const finished = computed(() => entries.value.length === words.value.length)
const isCorrect = (i) => entries.value[i] === words.value[i]
const correctWords = computed(() => entries.value.filter((_, i) => isCorrect(i)).length)

// Standard WPM: correct characters (including spaces) / 5, per minute.
const wpm = computed(() => {
  const elapsed = now.value - startedAt.value
  if (startedAt.value === null || elapsed <= 0) return 0

  let chars = 0
  entries.value.forEach((_, i) => {
    if (isCorrect(i)) chars += words.value[i].length + (i < words.value.length - 1 ? 1 : 0)
  })
  if (!finished.value) {
    const current = words.value[entries.value.length]
    chars += [...typed.value].filter((c, i) => c === current[i]).length
  }
  return Math.round(chars / 5 / (elapsed / 60000))
})

const seconds = computed(() => (now.value - startedAt.value) / 1000)
const accuracy = computed(() => Math.floor((keys.value.correct / keys.value.total) * 100))

// Stats for the round that just ended.
const result = computed(() => finished.value && showWords.value
  ? {
      wpm: wpm.value,
      accuracy: accuracy.value,
      correct: correctWords.value,
      total: words.value.length,
      seconds: seconds.value,
      isNewBest: isNewBest.value,
      points: speeds.value.map((value, i) => ({ value, detail: `Word ${i + 1}: ${words.value[i]}` })),
      missed: words.value.filter((_, i) => !isCorrect(i)),
    }
  : null)

const message = computed(() => {
  if (view.value === 'lobby') {
    return room.value.phase === 'lobby' || room.value.phase === 'done'
      ? 'Share the room code, then start when everyone is here.'
      : "A race is under way. You'll be in the next one."
  }
  if (view.value === 'countdown') return 'Get ready to type.'
  if (view.value === 'done') return finished.value ? 'Race over.' : "Time's up."
  if (finished.value) {
    return view.value === 'racing' ? 'Waiting for the others to finish.' : 'Press Enter to go again.'
  }
  if (!focused.value) return 'Click the words to start typing.'
  if (mustFix.value && !words.value[entries.value.length].startsWith(typed.value)) {
    return 'Backspace to fix the mistake.'
  }
  if (startedAt.value === null) return 'The clock starts on your first letter. Press space after each word.'
  return `Word ${entries.value.length + 1} of ${words.value.length}`
})

// Whether character j of what's typed is right for the current word.
// A space is only right if the whole word before it is.
function isRightKey(value, j) {
  const word = words.value[entries.value.length]
  return /\s/.test(value[j]) ? value.trim() === word : value[j] === word[j]
}

// Listens in the capture phase: by the time v-model has run, a finished word is already cleared.
function playKeySound(event) {
  const { value } = event.target
  if (event.inputType?.startsWith('delete')) return sound.play('erase')
  if (!value.trim()) return
  const last = value.length - 1
  if (!isRightKey(value, last)) sound.play('miss')
  else sound.play(/\s/.test(value[last]) ? 'space' : 'key')
}

watch(typed, (value, previous) => {
  if (finished.value || locked.value || !value) return
  const entry = value.trim()
  if (!entry) {
    typed.value = ''
    return
  }

  if (startedAt.value === null) startClock()

  const index = entries.value.length
  for (let j = previous.length; j < value.length; j++) {
    keys.value.total++
    if (isRightKey(value, j)) keys.value.correct++
  }

  if (mustFix.value && /\s$/.test(value) && entry !== words.value[index]) {
    typed.value = entry // ignore the space and stay on this word
    return
  }

  const isLast = index === words.value.length - 1
  if (/\s$/.test(value) || (isLast && entry === words.value[index])) {
    entries.value.push(entry)
    typed.value = ''
    now.value = performance.now()
    speeds.value.push(wpm.value)
    if (finished.value) {
      clearInterval(timer)
      saveBest()
      saveToHistory()
    }
    race.send({ type: 'progress', progress: entries.value.length, wpm: wpm.value })
  }
})

function startClock() {
  startedAt.value = now.value = performance.now()
  timer = setInterval(() => (now.value = performance.now()), 250)
}

// In a race the server decides when to start and stop.
watch(view, async (current) => {
  if (current === 'countdown') {
    historyOpen.value = false
    settingsOpen.value = false
    newRound(room.value.words)
    await nextTick()
    field.value.focus()
  } else if (current === 'racing') {
    startClock()
  } else {
    clearInterval(timer)
  }
})

// Keep the room in the address bar so the link can be shared.
watch(() => room.value?.code, (code) => {
  const url = new URL(location.href)
  if (code) url.searchParams.set('room', code)
  else url.searchParams.delete('room')
  window.history.replaceState(null, '', url)
})

async function playSolo() {
  race.disconnect()
  race.error.value = ''
  multiplayer.value = false
  await nextTick()
  restart()
}

async function copyLink() {
  await navigator.clipboard.writeText(location.href)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

function saveBest() {
  if (wpm.value <= best.value) return
  isNewBest.value = best.value > 0
  bests.value[mode.value] = wpm.value
  localStorage.setItem(BESTS_KEY, JSON.stringify(bests.value))
}

function saveToHistory() {
  const { wpm, accuracy, correct, total, seconds } = result.value
  const entry = { date: Date.now(), mode: mode.value, wpm, accuracy, correct, total, seconds }
  const others = history.value.filter((result) => !inMode(result))
  history.value = [entry, ...modeHistory.value.slice(0, HISTORY_LENGTH - 1), ...others]
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.value))
}

function restart() {
  newRound(makeText())
  field.value.focus()
}

// Changing the text or word count deals a new round straight away.
watch(() => [settings.text, settings.length], () => {
  if (view.value === 'solo') newRound(makeText())
})

// Closing a dialog puts the cursor back in the words.
watch(() => historyOpen.value || settingsOpen.value, async (isOpen) => {
  await nextTick()
  if (!isOpen && showWords.value) field.value.focus()
})

function newRound(newWords) {
  clearInterval(timer)
  words.value = newWords
  entries.value = []
  speeds.value = []
  typed.value = ''
  startedAt.value = null
  now.value = 0
  offset.value = 0
  keys.value = { total: 0, correct: 0 }
  isNewBest.value = false
  round.value++
}

// Each letter of a word with its state, plus any extra letters typed past its end.
function letters(i) {
  const word = words.value[i]
  const done = i < entries.value.length
  const entry = done ? entries.value[i] : i === entries.value.length ? typed.value.trim() : ''
  return Array.from({ length: Math.max(word.length, entry.length) }, (_, j) => ({
    char: word[j] ?? entry[j],
    state: j < entry.length ? (entry[j] === word[j] ? 'hit' : 'miss') : done ? 'miss' : undefined,
  }))
}

// Move the line so the next letter to type sits at the caret.
function follow() {
  if (!line.value) return
  const wordEls = line.value.querySelectorAll('.word')
  const word = wordEls[Math.min(entries.value.length, wordEls.length - 1)]
  const next = finished.value ? undefined : word.children[typed.value.length]
  const origin = line.value.getBoundingClientRect().left
  const box = word.getBoundingClientRect()
  offset.value = (next ? next.getBoundingClientRect().left : box.right) - origin
  marker.value = { left: box.left - origin, width: box.width }
}

// Letters are always added at the end, so keep the hidden input's cursor there.
function cursorToEnd() {
  field.value.setSelectionRange(typed.value.length, typed.value.length)
}

const textStyle = computed(() => ({
  fontFamily: FONTS[settings.font].family,
  '--text-scale': SIZES[settings.size].scale,
}))

watch([words, entries, typed, textStyle], follow, { deep: true, flush: 'post' })

onMounted(async () => {
  if (showWords.value) field.value.focus()
  resizeObserver = new ResizeObserver(follow)
  resizeObserver.observe(stage.value)
  // Letter widths change when a font arrives, so line up with the caret again.
  document.fonts.addEventListener('loadingdone', follow)
  await document.fonts.ready
  await nextTick()
  follow()
})

onBeforeUnmount(() => {
  clearInterval(timer)
  resizeObserver?.disconnect()
  document.fonts.removeEventListener('loadingdone', follow)
})
</script>

<template>
  <v-app>
    <v-main>
      <ViewOptions @picked="showWords && field.focus()" @history="historyOpen = true" @settings="settingsOpen = true" />
      <HistoryDialog v-model="historyOpen" :history="modeHistory" :mode-name="modeName" />
      <SettingsDialog v-model="settingsOpen" :can-race="canRace" />
      <div class="game">
        <h1 class="wpm">
          <template v-if="view === 'setup'"><span class="wpm-number">Race</span></template>
          <template v-else-if="view === 'lobby'"><span class="wpm-number">{{ room.code }}</span> room code</template>
          <template v-else-if="view === 'countdown'"><span class="wpm-number">{{ room.count }}</span></template>
          <template v-else><span class="wpm-number">{{ wpm }}</span> WPM</template>
        </h1>

        <div v-show="showWords" ref="stage" class="stage" :class="{ focused, idle: startedAt === null }" :style="textStyle">
          <div :key="round" class="entrance">
            <p ref="line" class="line" :style="{ transform: `translateX(${-offset}px)` }">
              <template v-for="(word, i) in words" :key="i">
                <span class="word"><span
                  v-for="(letter, j) in letters(i)"
                  :key="j"
                  :class="letter.state"
                >{{ letter.char }}</span></span>{{ ' ' }}
              </template>
              <span
                class="marker"
                :style="{ transform: `translateX(${marker.left}px)`, width: `${marker.width}px` }"
              />
            </p>
          </div>
          <span class="caret" />
          <input
            ref="field"
            v-model="typed"
            class="field"
            aria-label="Type the words shown"
            :readonly="finished || locked"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            @input.capture="playKeySound"
            @focus="focused = true"
            @blur="focused = false"
            @click="cursorToEnd"
            @keydown.left.prevent
            @keydown.up.prevent
            @keydown.home.prevent
            @keydown.enter="view === 'solo' && finished && restart()"
          >
        </div>

        <div v-if="view === 'setup'" class="footer">
          <RaceSetup
            :initial-code="invitedTo"
            :error="race.error.value"
            :connecting="race.connecting.value"
            @join="race.join"
            @back="playSolo"
          />
        </div>

        <div v-else class="footer">
          <div role="status" class="finish">
            <RoundStats v-if="result" :round="result" :best="best" />
          </div>
          <p class="message">{{ message }}</p>
          <RacePlayers v-if="room" :room="room" />
          <div class="actions">
            <template v-if="view === 'solo'">
              <v-btn color="primary" variant="flat" size="large" @click="restart">
                {{ settings.text === 'sentences' ? 'New sentences' : 'New words' }}
              </v-btn>
              <v-btn v-if="canRace" color="primary" variant="outlined" size="large" @click="multiplayer = true">Multiplayer</v-btn>
            </template>
            <template v-else>
              <v-btn
                v-if="room.phase === 'lobby' || room.phase === 'done'"
                color="primary"
                variant="flat"
                size="large"
                @click="race.send({ type: 'start' })"
              >
                {{ room.phase === 'done' ? 'Race again' : 'Start race' }}
              </v-btn>
              <v-btn v-if="view === 'lobby' && canCopy" color="primary" variant="outlined" size="large" @click="copyLink">
                {{ copied ? 'Link copied' : 'Copy link' }}
              </v-btn>
              <v-btn color="primary" variant="text" size="large" @click="playSolo">Leave room</v-btn>
            </template>
          </div>
          <WpmChart v-if="result" title="WPM as you typed" :points="result.points" class="round-chart" />
        </div>


        <footer class="contact">
          <a href="mailto:cam@camerondahl.com">cam@camerondahl.com</a>
        </footer>
      </div>
    </v-main>
  </v-app>
</template>

<style>
:root {
  --v-font-body: 'Atkinson Hyperlegible Next Variable', sans-serif;
}
</style>

<style scoped>
/* Everything lines up on the caret; the words slide past it. */
.game {
  --caret-x: clamp(24px, 28vw, 30rem);
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding-block: 16vh 24px;
}

.wpm,
.footer {
  padding-inline: var(--caret-x) 24px;
}

.wpm {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1;
}

.wpm-number {
  font-size: clamp(4.5rem, 14vw, 7rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.stage {
  position: relative;
  overflow: hidden;
  padding-left: var(--caret-x);
  font-size: calc(clamp(2.25rem, 6vw, 4rem) * var(--text-scale));
  line-height: 1.8;
  background: rgb(var(--v-theme-background)); /* without this, sharp letters show through the blur */
  mask-image: linear-gradient(to right, transparent, #000 12%, #000 85%, transparent);
}

/* Two layers of blur, so the words go further out of focus towards each edge. */
.stage::before,
.stage::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.stage::before {
  -webkit-backdrop-filter: blur(2px);
  backdrop-filter: blur(2px);
  mask-image: linear-gradient(to right, #000 12%, transparent 24%, transparent 68%, #000 82%);
}

.stage::after {
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  mask-image: linear-gradient(to right, #000 4%, transparent 16%, transparent 78%, #000 94%);
}

.entrance {
  animation: enter 350ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes enter {
  from {
    opacity: 0;
    transform: translateX(80px);
  }
}

.line {
  position: relative;
  margin: 0;
  width: max-content;
  white-space: nowrap;
  word-spacing: 0.15em;
  transition: transform 300ms cubic-bezier(0.2, 0.7, 0.3, 1);
  will-change: transform;
}

.word span {
  border-radius: 4px;
  transition: color 150ms, background-color 150ms;
}

.word .hit {
  color: rgb(var(--v-theme-typed));
}

.word .miss {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.marker {
  position: absolute;
  left: 0;
  bottom: 0.12em;
  height: 0.12em;
  border-radius: 1em;
  background: rgb(var(--v-theme-marker));
  transition: transform 300ms cubic-bezier(0.2, 0.7, 0.3, 1), width 300ms cubic-bezier(0.2, 0.7, 0.3, 1);
}

.caret {
  position: absolute;
  left: calc(var(--caret-x) - 2px);
  top: 8%;
  bottom: 4%;
  width: 3px;
  border-radius: 3px;
  background: rgb(var(--v-theme-primary));
  opacity: 0.25;
}

.focused .caret {
  opacity: 1;
}

.focused.idle .caret {
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

/* The real input is invisible and covers the words, so clicking or tapping them focuses it. */
.field {
  position: absolute;
  inset: 0;
  width: 100%;
  opacity: 0;
  font-size: 16px;
  cursor: text;
}

.footer {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
}

@media (max-width: 600px) {
  .game {
    gap: 24px;
    padding-top: 10vh;
  }
}

/* Takes no space until there are stats, but stays in place so screen readers announce them. */
.finish:not(:has(*)) {
  position: absolute;
}

.round-chart {
  width: 100%;
  max-width: 32rem;
  margin-top: 12px;
}

.contact {
  margin-top: auto; /* sits at the bottom of the window, or below the stats when they're taller */
  padding-inline: var(--caret-x) 24px;
  font-size: 0.875rem;
}

.contact a {
  color: inherit;
  text-underline-offset: 3px;
}

.message {
  margin: 0;
  max-width: 24rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.footer :deep(.v-btn) {
  letter-spacing: 0;
  text-transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .entrance,
  .focused.idle .caret {
    animation: none;
  }

  .line,
  .marker,
  .word span {
    transition: none;
  }
}
</style>
