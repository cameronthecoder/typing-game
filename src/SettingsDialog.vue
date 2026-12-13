<script setup>
import AppDialog from './AppDialog.vue'
import { FONTS, LENGTHS, SIZES, TEXTS, useSettings } from './useSettings'

defineProps({ canRace: Boolean })
const open = defineModel({ type: Boolean })
const { settings } = useSettings()
</script>

<template>
  <AppDialog v-model="open" title="Settings" :max-width="480">
    <div class="settings">
      <div>
        <h3 id="setting-text">Text</h3>
        <v-btn-toggle
          v-model="settings.text"
          mandatory
          divided
          variant="outlined"
          color="primary"
          role="group"
          aria-labelledby="setting-text"
        >
          <v-btn v-for="(name, id) in TEXTS" :key="id" :value="id" :aria-pressed="settings.text === id">{{ name }}</v-btn>
        </v-btn-toggle>
      </div>

      <div>
        <h3 id="setting-length">Word count</h3>
        <v-btn-toggle
          v-model="settings.length"
          mandatory
          divided
          variant="outlined"
          color="primary"
          role="group"
          aria-labelledby="setting-length"
        >
          <v-btn
            v-for="length in LENGTHS"
            :key="length"
            :value="length"
            :aria-pressed="settings.length === length"
          >{{ length }}</v-btn>
        </v-btn-toggle>
        <p v-if="settings.text === 'sentences'" class="hint">
          The last sentence always finishes, so you may get a few more.
        </p>
      </div>

      <div>
        <v-switch
          v-model="settings.fixMistakes"
          label="Make me fix mistakes"
          aria-describedby="setting-fix-hint"
          hide-details
          inset
          class="switch"
        />
        <p id="setting-fix-hint" class="hint">You can't move to the next word until this one is right.</p>
      </div>

      <p v-if="canRace" class="hint">These three apply when you play solo. Races always use 25 random words.</p>

      <div>
        <h3 id="setting-font">Font</h3>
        <!-- Each button is a preview in its own font -->
        <div class="fonts" role="group" aria-labelledby="setting-font">
          <v-btn
            v-for="(font, id) in FONTS"
            :key="id"
            :active="settings.font === id"
            :aria-pressed="settings.font === id"
            :style="{ fontFamily: font.family }"
            variant="outlined"
            size="large"
            @click="settings.font = id"
          >{{ font.name }}</v-btn>
        </div>
      </div>

      <div>
        <h3 id="setting-size">Text size</h3>
        <v-btn-toggle
          v-model="settings.size"
          mandatory
          divided
          variant="outlined"
          color="primary"
          role="group"
          aria-labelledby="setting-size"
        >
          <v-btn v-for="(size, id) in SIZES" :key="id" :value="id" :aria-pressed="settings.size === id">{{ size.name }}</v-btn>
        </v-btn-toggle>
      </div>
    </div>
  </AppDialog>
</template>

<style scoped>
.settings {
  display: grid;
  gap: 24px;
}

h3 {
  margin-bottom: 8px;
  font-size: 1rem;
  font-weight: 700;
}

.hint {
  margin: 8px 0 0;
  font-size: 0.875rem;
}

.fonts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.settings :deep(.v-btn) {
  letter-spacing: 0;
  text-transform: none;
}

.settings :deep(.v-btn--active) {
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
}

.switch :deep(.v-label) {
  font-weight: 700;
  opacity: 1;
}

.switch :deep(.v-switch__track) {
  background: rgba(var(--v-theme-primary), 0.25);
  opacity: 1;
}

.switch :deep(.v-switch__thumb) {
  background: rgb(var(--v-theme-primary));
}

.switch :deep(.v-selection-control--dirty .v-switch__track) {
  background: rgb(var(--v-theme-primary));
}

.switch :deep(.v-selection-control--dirty .v-switch__thumb) {
  background: rgb(var(--v-theme-on-primary));
}
</style>
