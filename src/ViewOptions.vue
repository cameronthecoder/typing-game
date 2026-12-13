<script setup>
import {
  mdiChartLine, mdiCheck, mdiCogOutline, mdiPaletteOutline, mdiVolumeHigh, mdiVolumeOff, mdiWeatherNight, mdiWhiteBalanceSunny,
} from '@mdi/js'
import { computed, watch } from 'vue'
import { useTheme } from 'vuetify'
import { PALETTES } from './palettes'
import { useAppearance } from './useAppearance'
import { useSound } from './useSound'

const emit = defineEmits(['picked', 'history', 'settings'])

const sound = useSound()
const theme = useTheme()
const { palette, mode, themeName, toggleMode, setPalette } = useAppearance()
const dark = computed(() => mode.value === 'dark')

function pick(id) {
  setPalette(id)
  emit('picked')
}

watch(themeName, (name) => {
  theme.change(name)
  // Match the browser's own toolbar and the area beyond the page edges.
  const { background } = PALETTES[palette.value][mode.value]
  document.documentElement.style.background = background
  document.querySelector('meta[name="theme-color"]').content = background
}, { immediate: true })
</script>

<template>
  <!-- mousedown.prevent keeps the cursor in the typing field when these are clicked -->
  <div class="options" @mousedown.prevent>
    <v-btn
      :icon="mdiChartLine"
      aria-label="Previous results"
      title="See previous results"
      variant="text"
      color="primary"
      @click="emit('history')"
    />
    <v-btn
      :icon="sound.enabled.value ? mdiVolumeHigh : mdiVolumeOff"
      :aria-pressed="sound.enabled.value"
      aria-label="Key sounds"
      :title="sound.enabled.value ? 'Turn key sounds off' : 'Turn key sounds on'"
      variant="text"
      color="primary"
      @click="sound.toggle"
    />
    <v-menu location="bottom end">
      <template #activator="{ props: menu }">
        <v-btn
          v-bind="menu"
          :icon="mdiPaletteOutline"
          aria-label="Colors"
          title="Change colors"
          variant="text"
          color="primary"
        />
      </template>
      <!-- Each row is a preview: it wears its own palette in the current mode -->
      <v-list class="palettes" aria-label="Colors">
        <v-list-item
          v-for="(option, id) in PALETTES"
          :key="id"
          :aria-current="id === palette"
          :style="{ background: option[mode].background, color: option[mode].text }"
          @click="pick(id)"
        >
          <div class="palette">
            <span class="palette-name">{{ option.name }}</span>
            <v-icon v-if="id === palette" :icon="mdiCheck" size="20" />
            <span class="swatches" aria-hidden="true">
              <span v-for="color in option.colors" :key="color" :style="{ background: color }" />
            </span>
          </div>
        </v-list-item>
      </v-list>
    </v-menu>
    <v-btn
      :icon="dark ? mdiWhiteBalanceSunny : mdiWeatherNight"
      :aria-pressed="dark"
      aria-label="Dark mode"
      :title="dark ? 'Switch to light mode' : 'Switch to dark mode'"
      variant="text"
      color="primary"
      @click="toggleMode"
    />
    <v-btn
      :icon="mdiCogOutline"
      aria-label="Settings"
      title="Settings"
      variant="text"
      color="primary"
      @click="emit('settings')"
    />
  </div>
</template>

<style scoped>
.options {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 1;
  display: flex;
}

.palettes {
  width: 264px;
  padding: 0;
  border: 1px solid rgb(var(--v-theme-primary));
}

.palette {
  display: flex;
  align-items: center;
  gap: 8px;
}

.palette-name {
  font-weight: 600;
}

.swatches {
  display: flex;
  margin-left: auto;
  overflow: hidden;
  border: 1px solid currentColor;
  border-radius: 6px;
}

.swatches span {
  width: 22px;
  height: 22px;
}
</style>
