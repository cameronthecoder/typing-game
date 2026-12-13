<script setup>
import { ref } from 'vue'

const NAME_KEY = 'typing-game-name'

const props = defineProps({
  initialCode: { type: String, default: '' },
  error: { type: String, default: '' },
  connecting: Boolean,
})
const emit = defineEmits(['join', 'back'])

const name = ref(localStorage.getItem(NAME_KEY) ?? '')
const code = ref(props.initialCode)

function submit() {
  localStorage.setItem(NAME_KEY, name.value.trim())
  emit('join', name.value.trim(), code.value.trim())
}
</script>

<template>
  <form class="setup" @submit.prevent="submit">
    <v-text-field
      v-model="name"
      label="Your name"
      variant="outlined"
      color="primary"
      base-color="primary"
      maxlength="20"
      autocomplete="nickname"
      autofocus
      hide-details
    />
    <v-text-field
      v-model="code"
      label="Room code"
      hint="Leave empty to start a new room"
      persistent-hint
      variant="outlined"
      color="primary"
      base-color="primary"
      maxlength="4"
      autocomplete="off"
      autocapitalize="characters"
      spellcheck="false"
      class="code"
    />
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="actions">
      <v-btn type="submit" color="primary" variant="flat" size="large" :loading="connecting">
        {{ code.trim() ? 'Join room' : 'Create room' }}
      </v-btn>
      <v-btn color="primary" variant="text" size="large" @click="emit('back')">Play solo</v-btn>
    </div>
  </form>
</template>

<style scoped>
.setup {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 22rem;
}

.code :deep(input) {
  text-transform: uppercase;
}

.error {
  margin: 0;
  font-weight: 700;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
