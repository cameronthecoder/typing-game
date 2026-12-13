<script setup>
import { computed } from 'vue'
import { formatTime } from './format'
import StatList from './StatList.vue'

const props = defineProps({
  round: { type: Object, required: true },
  best: { type: Number, required: true },
})

const stats = computed(() => [
  { label: 'Accuracy', value: `${props.round.accuracy}%` },
  { label: 'Words correct', value: `${props.round.correct}/${props.round.total}` },
  { label: 'Time', value: formatTime(props.round.seconds) },
  { label: props.round.isNewBest ? 'New best WPM' : 'Best WPM', value: props.best },
])
</script>

<template>
  <div class="round">
    <StatList :stats="stats" />
    <p v-if="round.missed.length" class="missed">
      Missed: <strong>{{ round.missed.join(', ') }}</strong>
    </p>
  </div>
</template>

<style scoped>
.missed {
  max-width: 40rem;
  margin: 20px 0 0;
}
</style>
