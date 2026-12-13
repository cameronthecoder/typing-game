<script setup>
import { mdiClose } from '@mdi/js'
import { useId } from 'vue'

defineProps({
  title: { type: String, required: true },
  maxWidth: { type: Number, default: 680 },
})
const open = defineModel({ type: Boolean })
const id = useId()
</script>

<template>
  <v-dialog v-model="open" :max-width="maxWidth" scrollable :aria-labelledby="id">
    <v-card rounded="lg">
      <header class="header">
        <h2 :id="id">{{ title }}</h2>
        <v-btn :icon="mdiClose" variant="text" :aria-label="`Close ${title.toLowerCase()}`" @click="open = false" />
      </header>
      <v-card-text class="content">
        <slot />
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 0 24px;
}

.header h2 {
  font-size: 1.5rem;
  font-weight: 700;
}

.content {
  padding: 12px 24px 24px;
  font-size: 1rem;
  letter-spacing: normal;
}
</style>
